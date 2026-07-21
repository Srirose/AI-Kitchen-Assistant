import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Mic, Search, Sparkles, LogOut, ArrowLeft, ArrowRight, Clock, Leaf, Flame, MessageSquare, Send, X, UploadCloud, Sun, Moon, BarChart3, Coffee, Utensils, Apple, Moon as MoonIcon, History as HistoryIcon, User, Users, Recycle } from 'lucide-react';
import { getInitialTheme, applyTheme } from '../ThemeManager';

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
}

const Dashboard = ({ setIsAuthenticated }) => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [theme, setTheme] = useState(getInitialTheme);
    const [view, setView] = useState('selection');
    const [selectedMeal, setSelectedMeal] = useState(null);
    const [ingredients, setIngredients] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [servings, setServings] = useState(1);
    const [generatedRecipes, setGeneratedRecipes] = useState([]);
    const [activeRecipeIndex, setActiveRecipeIndex] = useState(0);
    const [isListening, setIsListening] = useState(false);
    const [aiAnalysisText, setAiAnalysisText] = useState("");
    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    const [qAnswers, setQAnswers] = useState(['', '', '', '']);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatMessage, setChatMessage] = useState('');
    const [chatHistory, setChatHistory] = useState([{ sender: 'ai', text: 'Hey there! I am your AI Nutritionist. Ready to cook something healthy?' }]);

    useEffect(() => { applyTheme(theme); }, [theme]);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return navigate('/login');
                const res = await axios.get(`http://${window.location.hostname}:5000/api/auth/me`, { headers: { 'x-auth-token': token } });
                setUserData(res.data);

                const savedRecipes = sessionStorage.getItem('savedRecipes');
                const savedAnalysis = sessionStorage.getItem('savedAnalysis');
                if (savedRecipes) {
                    setGeneratedRecipes(JSON.parse(savedRecipes));
                    if (savedAnalysis) setAiAnalysisText(savedAnalysis);
                    setView('results');
                }
            } catch (err) { navigate('/login'); }
        };
        fetchUser();
    }, [navigate]);

    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    const handleAddIngredient = (item) => {
        const val = typeof item === 'string' ? item : inputValue.trim();
        if (!val) return;
        const newItems = val.split(',').map(i => i.trim()).filter(i => i);
        let updatedIngredients = [...ingredients];
        newItems.forEach(newItem => {
            if (updatedIngredients.includes(newItem)) updatedIngredients = updatedIngredients.filter(i => i !== newItem);
            else updatedIngredients.push(newItem);
        });
        setIngredients(updatedIngredients);
        setInputValue('');
    };

    const handleVoiceInput = () => {
        if (!window.isSecureContext) return alert("Oops! Voice input needs a secure connection to work.");
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return alert("Your browser doesn't support voice typing yet.");
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US'; recognition.continuous = false;
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => { setInputValue(event.results[0][0].transcript); setIsListening(false); };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);
        recognition.start();
    };

    // --- NEW: Image Compressor Function to fix the Camera/Size issue ---
    const compressImage = (file) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_SIZE = 800; // Resize to max 800px to send to AI fast
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_SIZE) {
                            height *= MAX_SIZE / width;
                            width = MAX_SIZE;
                        }
                    } else {
                        if (height > MAX_SIZE) {
                            width *= MAX_SIZE / height;
                            height = MAX_SIZE;
                        }
                    }
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    // Compress to 60% quality JPEG
                    canvas.toBlob((blob) => {
                        resolve(new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() }));
                    }, 'image/jpeg', 0.6);
                };
            };
        });
    };

    const handleImageUpload = async (event) => {
        const originalFile = event.target.files[0];
        if (!originalFile) return;

        setInputValue("Compressing image...");

        try {
            // Compress the image before uploading to avoid timeouts
            const file = await compressImage(originalFile);

            if (file.size > 8 * 1024 * 1024) {
                alert("This image is still too heavy! Please try again.");
                event.target.value = '';
                setInputValue("");
                return;
            }

            const formData = new FormData();
            formData.append("file", file);
            setInputValue("Looking at your ingredients...");

            const res = await axios.post(`http://${window.location.hostname}:8000/detect-ingredients`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 30000 // 30 seconds timeout
            });
            const detectedItems = res.data?.ingredients || [];
            if (detectedItems.length > 0) {
                const newItems = detectedItems.filter(item => !ingredients.includes(item));
                if (newItems.length > 0) setIngredients(prev => [...prev, ...newItems]);
                setInputValue("");
            } else { setInputValue(""); alert("Hmm, I couldn't spot any food in that picture."); }
        } catch (error) {
            setInputValue("");
            alert(error.code === 'ECONNABORTED' ? "It took too long to read the image. Try a smaller photo!" : "Oops! The camera scanner is offline.");
        } finally {
            event.target.value = '';
            if (fileInputRef.current) fileInputRef.current.value = '';
            if (cameraInputRef.current) cameraInputRef.current.value = '';
        }
    };

    const startQuestions = () => {
        setQAnswers(['', '', '', '']);
        setView('dynamic_questions');
    };

    const executeAnalysis = async () => {
        setView('loading');
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`http://${window.location.hostname}:5000/api/ai/analyze-meal`, {
                selectedMeal, ingredients, servings, contextAnswers: qAnswers
            }, { headers: { 'x-auth-token': token } });

            if (res.data?.recipes && res.data.recipes.length > 0) {
                setGeneratedRecipes(res.data.recipes);
                setAiAnalysisText(res.data.skipAnalysis || "");
                sessionStorage.setItem('savedRecipes', JSON.stringify(res.data.recipes));
                sessionStorage.setItem('savedAnalysis', res.data.skipAnalysis || "");
                setActiveRecipeIndex(0);
                setView('results');
            } else throw new Error("Oops, the recipe got burnt in the oven.");
        } catch (err) { alert("Couldn't generate recipes right now. Let's try again."); setView('selection'); }
    };

    const handleSendMessage = async () => {
        if (!chatMessage.trim()) return;
        const msg = chatMessage;
        setChatHistory(p => [...p, { sender: 'user', text: msg }]);
        setChatMessage('');
        try {
            const res = await axios.post(`http://${window.location.hostname}:5000/api/ai/chat`, { message: msg, userData }, { headers: { 'x-auth-token': localStorage.getItem('token') } });
            setChatHistory(p => [...p, { sender: 'ai', text: res.data?.text || "..." }]);
        } catch (err) { setChatHistory(p => [...p, { sender: 'ai', text: "Oops, I lost connection to the server." }]); }
    };

    const clearSession = () => {
        sessionStorage.removeItem('savedRecipes'); sessionStorage.removeItem('savedAnalysis');
        setView('selection'); setIngredients([]); setSelectedMeal(null);
    };

    const meals = [
        { id: 'breakfast', name: 'Breakfast', icon: <Coffee size={28} />, color: 'from-orange-400' },
        { id: 'lunch', name: 'Lunch', icon: <Utensils size={28} />, color: 'from-emerald-400' },
        { id: 'snack', name: 'Snack', icon: <Apple size={28} />, color: 'from-pink-400' },
        { id: 'dinner', name: 'Dinner', icon: <MoonIcon size={28} />, color: 'from-indigo-500' }
    ];

    const mealQuestionsMap = {
        breakfast: ["Did you drink water or tea after waking up?", "What time did you wake up today?", "Did you do any morning workout?", "How is your energy level feeling right now?"],
        lunch: ["Did you eat breakfast today?", "What did you have for breakfast?", "Did you eat any snacks before lunch?", "How hungry are you on a scale of 1 to 10?"],
        snack: ["When was your last proper meal?", "Are you craving something sweet or salty?", "Are you feeling tired or sleepy?", "How much water have you drank today?"],
        dinner: ["What did you eat for lunch or snacks?", "Did you workout at all today?", "Is your stomach feeling okay?", "Do you want a light or a heavy dinner?"]
    };

    const commonIngredients = ["Egg", "Milk", "Bread", "Oats", "Banana", "Apple", "Paneer", "Chicken", "Rice", "Dal", "Potato", "Tomato", "Onion", "Garlic", "Ginger", "Spinach", "Cauliflower", "Mushroom", "Capsicum", "Broccoli", "Pasta", "Butter", "Olive Oil", "Cheese", "Salt", "Pepper", "Turmeric", "Cumin", "Coriander", "Mustard", "Yogurt", "Lemon", "Carrot", "Cucumber", "Green Tea", "Honey", "Almonds", "Walnuts", "Dates", "Soya Chunks", "Besan", "Wheat Flour", "Fish", "Mutton", "Prawns", "Peanuts", "Cabbage", "Mint", "Coconut", "Flax Seeds", "Chia Seeds", "Peas", "Corn", "Quinoa", "Tofu", "Radish", "Beetroot", "Sweet Potato", "Pumpkin", "Brinjal", "Okra", "Papaya", "Pomegranate", "Tamarind", "Jaggery", "Methi", "Amla", "Kadi Patta", "Heeng", "Fennel", "Ajwain", "Bajra", "Jowar", "Ragi", "Basil", "Oregano", "Peanut Butter", "Walnut Oil", "Pink Salt", "Soy Sauce", "Vinegar", "Ketchup", "Mayonnaise", "Dark Chocolate", "Brown Rice", "Bitter Gourd", "Bottle Gourd", "Drumstick", "Muesli", "Sourdough", "Noodles", "Pasta Sauce", "Cardamom", "Clove", "Cinnamon"];

    if (!userData) return <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-500 text-slate-800 dark:text-white"><Sparkles size={80} className="text-indigo-500 animate-spin mb-8" /><h2 className="text-2xl font-black uppercase">Loading your kitchen...</h2></div>;

    const pageVariants = { initial: { opacity: 0, y: 10 }, in: { opacity: 1, y: 0, transition: { duration: 0.3 } }, out: { opacity: 0, y: -10, transition: { duration: 0.2 } } };

    // Subtle animations
    const swingingAnimation = { rotate: [-5, 5, -5], transition: { duration: 4, repeat: Infinity, ease: "easeInOut" } };
    const floatingAnimation = { y: [-15, 15, -15], transition: { duration: 6, repeat: Infinity, ease: "easeInOut" } };

    return (
        <motion.div initial="initial" animate="in" exit="out" variants={pageVariants} className="min-h-screen w-full bg-white dark:bg-slate-950 transition-colors duration-500 font-sans p-3 md:p-8 pb-24 md:pb-8 text-slate-800 dark:text-white relative overflow-hidden">

            {/* Subtle floating background icons as requested */}
            <motion.div animate={floatingAnimation} className="absolute top-40 right-10 text-3xl opacity-20 pointer-events-none hidden lg:block">🍅</motion.div>
            <motion.div animate={{ rotate: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-40 left-10 text-4xl opacity-20 pointer-events-none hidden lg:block">🍋</motion.div>

            <div className="max-w-7xl mx-auto space-y-6 md:space-y-8 relative z-10">
                <nav className="hidden md:flex bg-white dark:bg-slate-900 p-5 rounded-[2.5rem] shadow-xl justify-between items-center border border-slate-200 dark:border-slate-800">
                    <h1 className="text-2xl font-black flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent uppercase tracking-tighter"><Leaf className="text-emerald-500" /> AI Kitchen</h1>
                    <div className="flex gap-2 items-center">
                        <button onClick={toggleTheme} className="p-3 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 rounded-2xl shadow-sm">{theme === 'dark' ? <Sun className="text-yellow-400" /> : <Moon className="text-indigo-600" />}</button>
                        <button onClick={() => navigate('/stats')} className="p-3 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 rounded-2xl flex items-center gap-2 font-black px-6 shadow-sm"><BarChart3 size={20} className="text-indigo-600" /> <span className="uppercase text-[10px]">STATS</span></button>
                        <button onClick={() => navigate('/history')} className="p-3 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 rounded-2xl flex items-center gap-2 font-black px-6 shadow-sm"><HistoryIcon size={20} className="text-emerald-600" /> <span className="uppercase text-[10px]">HISTORY</span></button>
                        <button onClick={() => navigate('/edit-profile')} className="p-3 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 rounded-2xl shadow-sm"><User size={20} className="text-blue-600" /></button>
                        <button onClick={() => { sessionStorage.clear(); localStorage.clear(); navigate('/login'); }} className="p-3 bg-white border border-red-200 dark:bg-slate-800 dark:border-slate-800 text-red-600 rounded-2xl"><LogOut size={20} /></button>
                    </div>
                </nav>

                <div className="md:hidden flex justify-between items-center p-2">
                    <h1 className="text-2xl font-black flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent uppercase"><Leaf className="text-emerald-500" /> AI Kitchen</h1>
                    <button onClick={toggleTheme} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-full shadow-sm text-slate-700 dark:text-yellow-400">{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
                </div>

                <div className="flex md:grid md:grid-cols-4 gap-4 overflow-x-auto custom-scrollbar pb-2">
                    {[{ label: 'Weight', val: (userData?.weight || 0) + 'kg', grad: 'from-blue-500 to-blue-700', icon: <BarChart3 size={40} /> }, { label: 'BMI', val: userData?.bmi || 0, grad: 'from-emerald-400 to-emerald-600', icon: <Leaf size={40} /> }, { label: 'BMR', val: userData?.bmr || 0, grad: 'from-purple-500 to-purple-700', icon: <Flame size={40} /> }, { label: 'TDEE', val: userData?.tdee || 0, grad: 'from-orange-400 to-orange-600', icon: <Sparkles size={40} /> }].map((c) => (
                        <motion.div whileTap={{ scale: 0.95 }} key={c.label} className={`min-w-[140px] flex-1 bg-gradient-to-br ${c.grad} p-5 md:p-7 rounded-3xl shadow-xl text-white relative overflow-hidden shrink-0`}><div className="absolute -right-2 -bottom-2 opacity-10">{c.icon}</div><p className="text-[10px] font-black uppercase mb-1 opacity-90">{c.label}</p><p className="text-2xl md:text-3xl font-black">{c.val}</p></motion.div>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {view === 'selection' && (
                        <motion.div key="view-selection" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-white dark:bg-slate-900 p-6 md:p-10 rounded-[2.5rem] shadow-xl border border-slate-200 dark:border-slate-800 text-left">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                <h2 className="text-lg md:text-2xl font-black uppercase tracking-widest text-slate-800 dark:text-white">1. Choose Your Meal</h2>
                                <div className="flex items-center bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-2xl p-2 w-full md:w-auto justify-between"><span className="text-[10px] font-black uppercase px-3 text-slate-500 flex items-center gap-1"><Users size={14} /> Servings:</span><div className="flex items-center bg-white border border-slate-200 dark:border-transparent dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm"><button onClick={() => setServings(Math.max(1, servings - 1))} className="px-4 py-2 font-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">-</button><span className="px-4 py-2 font-black dark:text-white text-indigo-600">{servings}</span><button onClick={() => setServings(Math.min(6, servings + 1))} className="px-4 py-2 font-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">+</button></div></div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
                                {meals?.map(m => (
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} key={m.id} onClick={() => setSelectedMeal(m.id)} className={`p-4 md:p-8 rounded-[1.5rem] font-black text-sm md:text-lg flex flex-col items-center gap-3 transition-all border ${selectedMeal === m.id ? `bg-indigo-600 text-white border-indigo-600 shadow-xl` : 'bg-white border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                                        <motion.div animate={selectedMeal === m.id ? swingingAnimation : {}}>{m.icon}</motion.div>{m.name.toUpperCase()}
                                    </motion.button>
                                ))}
                            </div>

                            <h2 className="text-lg md:text-2xl font-black mb-4 uppercase tracking-widest text-slate-800 dark:text-white">2. What's in your Kitchen?</h2>
                            <div className="flex flex-col md:flex-row bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-3xl p-2 md:p-3 mb-6 shadow-inner gap-2">
                                <div className="flex flex-1 items-center px-3"><Search className="text-slate-400" size={20} /><input value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleAddIngredient()} className="w-full bg-transparent p-3 outline-none dark:text-white font-black text-sm md:text-lg" placeholder="Type items here..." /></div>
                                <div className="flex gap-2 justify-end border-t md:border-t-0 border-slate-200 dark:border-slate-800 pt-2 md:pt-0"><button onClick={handleVoiceInput} className={`p-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-white dark:bg-slate-800 text-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-700'}`}><Mic size={20} /></button><label className="p-3 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 text-emerald-500 rounded-2xl shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"><Camera size={20} /><input type="file" accept="image/*" capture="environment" className="hidden" ref={cameraInputRef} onChange={handleImageUpload} /></label><label className="p-3 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 text-orange-500 rounded-2xl shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"><UploadCloud size={20} /><input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} /></label><button onClick={() => handleAddIngredient()} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl shadow-md font-black text-xs md:text-sm hover:bg-indigo-700 active:scale-95 transition-all">ADD</button></div>
                            </div>

                                {ingredients.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-6 items-center">
                                    <div className="flex flex-wrap gap-2">
                                        {ingredients?.map(ing => <span key={ing} className="px-4 py-2 bg-white border border-slate-200 dark:border-slate-800 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-black text-[10px] rounded-full flex items-center gap-2">{ing.toUpperCase()} <X size={14} className="cursor-pointer hover:text-red-500" onClick={() => handleAddIngredient(ing)} /></span>)}
                                    </div>
                                    <button 
                                        onClick={() => setIngredients([])} 
                                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-black text-[10px] rounded-full active:scale-95 transition-all whitespace-nowrap"
                                    >
                                        CLEAR ALL
                                    </button>
                                </div>
                            )}

                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3 h-48 md:h-64 overflow-y-auto p-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-slate-950 mb-8 custom-scrollbar">
                                {commonIngredients?.map(i => <button key={i} onClick={() => handleAddIngredient(i)} className={`p-2 rounded-xl text-[10px] font-black border-2 transition-all ${ingredients.includes(i) ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 hover:border-indigo-400 active:scale-95'}`}>{i.toUpperCase()}</button>)}
                            </div>

                            <button onClick={startQuestions} disabled={!selectedMeal || ingredients.length === 0} className="w-full py-6 md:py-8 bg-slate-900 dark:bg-indigo-600 text-white rounded-[2rem] font-black text-lg md:text-2xl shadow-xl active:scale-95 transition-transform disabled:opacity-30 uppercase tracking-[0.2em] flex items-center justify-center gap-2"><Sparkles /> GENERATE RECIPE</button>
                        </motion.div>
                    )}

                    {view === 'dynamic_questions' && (
                        <motion.div key="view-questions" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 text-center">
                            <h2 className="text-xl md:text-3xl font-black dark:text-white mb-8 uppercase tracking-widest text-indigo-500">A Few Quick Questions!</h2>
                            <div className="space-y-6 text-left">
                                {mealQuestionsMap[selectedMeal]?.map((q, idx) => (
                                    <div key={idx} className="bg-white dark:bg-slate-800/50 p-4 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                                        <p className="text-xs font-black dark:text-slate-300 uppercase tracking-widest mb-3">{q}</p>
                                        <input type="text" value={qAnswers[idx]} onChange={(e) => { const newAns = [...qAnswers]; newAns[idx] = e.target.value; setQAnswers(newAns); }} className="w-full p-4 bg-white border border-slate-200 dark:border-slate-700 dark:bg-slate-900 rounded-xl outline-none font-bold dark:text-white text-sm" placeholder="Your answer here..." />
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-4 mt-10">
                                <button onClick={() => setView('selection')} className="w-full py-4 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 text-slate-500 dark:text-white font-black rounded-2xl uppercase tracking-widest text-sm hover:bg-slate-50 transition-all">Go Back</button>
                                <button onClick={executeAnalysis} className="w-full py-4 bg-emerald-500 text-white font-black rounded-2xl shadow-lg active:scale-95 uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all">Cook it up! <ArrowRight size={16} /></button>
                            </div>
                        </motion.div>
                    )}

                    {view === 'loading' && (
                        <motion.div key="view-loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-white dark:bg-slate-900 p-12 md:p-24 rounded-[3rem] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center min-h-[400px]"><Sparkles size={80} className="text-indigo-500 animate-spin mb-8" /><h2 className="text-2xl font-black dark:text-white uppercase">Cooking up something special...</h2></motion.div>
                    )}

                    {view === 'results' && (
                        <motion.div key="view-results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 text-left">
                            <div className="flex justify-between items-center">
                                <button onClick={() => { setView('selection'); sessionStorage.removeItem('savedRecipes'); }} className="flex items-center gap-1 text-indigo-600 font-black hover:underline uppercase text-[10px] md:text-xs tracking-widest"><ArrowLeft size={16} /> Back to Kitchen</button>
                                <button onClick={clearSession} className="text-[10px] md:text-xs font-black text-rose-500 uppercase tracking-widest border border-rose-200 dark:border-rose-900/50 px-4 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all">Start Fresh</button>
                            </div>

                            {aiAnalysisText && (
                                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-900/50">
                                    <h4 className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Sparkles size={14} /> AI Health Tip</h4>
                                    <p className="text-sm dark:text-slate-300 font-bold leading-relaxed">{aiAnalysisText}</p>
                                </div>
                            )}

                            <div className="flex gap-3 overflow-x-auto custom-scrollbar pb-2">
                                {generatedRecipes?.map((r, i) => (<button key={i} onClick={() => setActiveRecipeIndex(i)} className={`px-8 py-4 rounded-2xl font-black text-xs whitespace-nowrap border transition-all ${activeRecipeIndex === i ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl' : 'bg-white border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>OPTION {i + 1}</button>))}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-10 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
                                    <div className="flex flex-col md:flex-row justify-between mb-8 gap-4">
                                        <div>
                                            <h2 className="text-2xl md:text-4xl font-black dark:text-white uppercase leading-tight">{generatedRecipes[activeRecipeIndex]?.title || 'AI Meal'}</h2>
                                            <p className="text-xs text-indigo-500 font-black tracking-widest mt-2 uppercase flex items-center gap-4">
                                                <span>Serves: {servings}</span>
                                                <span className="flex items-center gap-1 text-emerald-500"><Recycle size={14} /> {generatedRecipes[activeRecipeIndex]?.sustainabilityScore || 85}/100 Eco Score</span>
                                            </p>
                                        </div>
                                        <button onClick={async () => {
                                            try {
                                                const token = localStorage.getItem('token');
                                                const mealData = generatedRecipes[activeRecipeIndex];
                                                if (!mealData) return;
                                                const payload = {
                                                    title: mealData.title, calories: mealData.macros?.calories || 0, protein: parseInt(mealData.macros?.protein) || 0,
                                                    carbs: parseInt(mealData.macros?.carbs) || 0, fats: parseInt(mealData.macros?.fats) || 0,
                                                    sustainabilityScore: mealData.sustainabilityScore || 0, ingredients: mealData.ingredientList || [], steps: mealData.steps || []
                                                };
                                                await axios.post(`http://${window.location.hostname}:5000/api/logs/log-meal`, payload, { headers: { 'x-auth-token': token } });
                                                alert("Awesome! We've saved this to your History.");
                                                navigate('/history');
                                            } catch (err) { alert("Couldn't save the meal right now."); }
                                        }} className="w-full md:w-auto px-8 py-4 bg-emerald-500 text-white font-black rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all uppercase text-xs tracking-widest">SAVE TO HISTORY</button>
                                    </div>

                                    <div className="flex items-center gap-2 mb-8 bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-2xl border border-emerald-100 dark:border-transparent text-emerald-600 dark:text-emerald-400">
                                        <Recycle size={20} /> <span className="font-black uppercase text-xs tracking-widest">Eco-friendly Score: {generatedRecipes[activeRecipeIndex]?.sustainabilityScore || 85}/100</span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div><h3 className="font-black border-b-2 border-slate-200 dark:border-slate-800 pb-2 mb-4 text-indigo-600 uppercase text-[10px]">What You Need</h3>{generatedRecipes[activeRecipeIndex]?.ingredientList?.map((ing, k) => <div key={k} className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800 text-xs font-bold dark:text-slate-300"><span>{ing.name}</span><span className="text-slate-500">{ing.qty}</span></div>)}</div>
                                        <div><h3 className="font-black border-b-2 border-slate-200 dark:border-slate-800 pb-2 mb-4 text-indigo-600 uppercase text-[10px]">How to Make It</h3>{generatedRecipes[activeRecipeIndex]?.steps?.map((s, k) => <div key={k} className="flex gap-3 mb-4"><span className="shrink-0 w-5 h-5 bg-white border border-slate-200 dark:border-transparent dark:bg-indigo-900/40 text-indigo-600 rounded-full flex items-center justify-center font-black text-[9px]">{k + 1}</span><p className="text-xs dark:text-slate-400 font-bold leading-relaxed">{s}</p></div>)}</div>
                                    </div>
                                </div>
                                <div className="bg-slate-950 p-8 md:p-12 rounded-3xl shadow-xl text-white">
                                    <h3 className="font-black mb-8 text-indigo-400 uppercase text-[10px] tracking-[0.3em] flex items-center gap-2"><Flame size={18} /> Nutrition Facts</h3>
                                    <div className="text-center mb-10"><span className="text-6xl md:text-7xl font-black text-indigo-500 block">{generatedRecipes[activeRecipeIndex]?.macros?.calories || 0}</span><p className="text-slate-400 font-black tracking-widest text-[10px] mt-2 uppercase">Total Calories</p></div>
                                    <div className="space-y-5 font-bold text-xs">
                                        {['protein', 'carbs', 'fats'].map(m => <div key={m} className="space-y-2"><div className="flex justify-between uppercase tracking-widest"><span>{m}</span><span className="text-indigo-400">{generatedRecipes[activeRecipeIndex]?.macros?.[m] || 0}</span></div><div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: '70%' }} className="h-full bg-indigo-500" /></div></div>)}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {!isChatOpen && (
                    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 flex justify-between px-6 py-3 z-50">
                        <button onClick={() => navigate('/dashboard')} className="flex flex-col items-center gap-1 text-indigo-600"><Utensils size={20} /><span className="text-[8px] font-black uppercase">Cook</span></button>
                        <button onClick={() => navigate('/stats')} className="flex flex-col items-center gap-1 text-slate-400 dark:text-slate-500"><BarChart3 size={20} /><span className="text-[8px] font-black uppercase">Stats</span></button>
                        <button onClick={() => setIsChatOpen(true)} className="bg-indigo-600 text-white p-4 rounded-full shadow-lg -mt-8 border-4 border-white dark:border-slate-950 flex items-center justify-center"><MessageSquare size={24} /></button>
                        <button onClick={() => navigate('/history')} className="flex flex-col items-center gap-1 text-slate-400 dark:text-slate-500"><HistoryIcon size={20} /><span className="text-[8px] font-black uppercase">History</span></button>
                        <button onClick={() => navigate('/edit-profile')} className="flex flex-col items-center gap-1 text-slate-400 dark:text-slate-500"><User size={20} /><span className="text-[8px] font-black uppercase">Profile</span></button>
                    </div>
                )}
                <AnimatePresence>
                    {isChatOpen && (
                        <motion.div initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }} transition={{ type: "spring", bounce: 0, duration: 0.4 }} className="fixed inset-0 md:inset-auto md:bottom-24 md:right-8 md:w-96 md:h-[500px] z-[9999] bg-white dark:bg-slate-900 md:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
                            <div className="p-5 md:p-6 bg-indigo-600 text-white flex justify-between items-center shrink-0 font-black pt-safe-top"><span className="flex items-center gap-2 uppercase tracking-widest text-[10px]"><MessageSquare size={16} /> AI Coach</span><X size={20} onClick={() => setIsChatOpen(false)} className="cursor-pointer active:scale-90" /></div>
                            <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4 bg-white dark:bg-slate-950 text-left custom-scrollbar pb-24 md:pb-6">
                                {chatHistory?.map((m, i) => <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`p-4 rounded-2xl md:rounded-[1.5rem] max-w-[85%] text-[11px] md:text-xs font-bold ${m.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-sm shadow-md' : 'bg-white border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-bl-sm'}`}>{m.text}</div></div>)}
                            </div>
                            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2 pb-safe bg-white dark:bg-slate-900 fixed bottom-0 left-0 right-0 md:relative"><input value={chatMessage} onChange={e => setChatMessage(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendMessage()} className="flex-1 p-4 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-800 dark:text-white rounded-xl md:rounded-2xl outline-none text-xs font-black shadow-inner" placeholder="Type a message..." /><button onClick={handleSendMessage} className="p-4 bg-indigo-600 text-white rounded-xl md:rounded-2xl shadow-md active:scale-90"><Send size={18} /></button></div>
                        </motion.div>
                    )}
                </AnimatePresence>
                {!isChatOpen && <button onClick={() => setIsChatOpen(true)} className="hidden md:flex fixed bottom-8 right-8 p-6 bg-indigo-600 text-white rounded-full shadow-[0_20px_50px_rgba(79,70,229,0.4)] z-[9998] hover:scale-110 active:scale-95 transition-all"><MessageSquare size={28} /></button>}
            </div>
        </motion.div>
    );
};
export default Dashboard;