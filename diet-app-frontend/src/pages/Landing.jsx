import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Camera, Mic, Sparkles, Activity, ShieldCheck, ArrowRight, Code, Briefcase, Brain, Recycle, MessageSquare, Flame, Coffee, Utensils, Apple, Moon as MoonIcon, Sun, Moon } from 'lucide-react';
import { getInitialTheme, applyTheme } from '../ThemeManager';

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
}

const Landing = ({ isAuthenticated }) => {
    const navigate = useNavigate();
    const [theme, setTheme] = useState(getInitialTheme);
    const [previewState, setPreviewState] = useState(0);

    useEffect(() => {
        applyTheme(theme);
        document.documentElement.style.scrollBehavior = 'smooth';
        return () => { document.documentElement.style.scrollBehavior = 'auto'; };
    }, [theme]);

    useEffect(() => {
        const interval = setInterval(() => {
            setPreviewState((prev) => (prev + 1) % 3);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    const fadeInUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
    };

    // Subtle animations requested
    const floatingAnimation = { y: [-10, 10, -10], transition: { duration: 4, repeat: Infinity, ease: "easeInOut" } };
    const swingingAnimation = { rotate: [-5, 5, -5], transition: { duration: 3, repeat: Infinity, ease: "easeInOut" } };

    const handleLoginClick = () => {
        if (isAuthenticated) navigate('/dashboard');
        else navigate('/login');
    };

    const handleGetStartedClick = () => {
        if (isAuthenticated) navigate('/dashboard');
        else navigate('/signup');
    };

    // Feed Data for the infinite scrolling feature
    const feedItems = [
        { title: "Avocado Toast", cals: "320 Kcal", emoji: "🥑" },
        { title: "Grilled Salmon", cals: "450 Kcal", emoji: "🐟" },
        { title: "Berry Smoothie", cals: "210 Kcal", emoji: "🫐" },
        { title: "Quinoa Salad", cals: "380 Kcal", emoji: "🥗" },
        { title: "Protein Pancakes", cals: "410 Kcal", emoji: "🥞" },
        { title: "Mushroom Risotto", cals: "480 Kcal", emoji: "🍄" },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-white transition-colors duration-500 overflow-x-hidden relative">

            <button onClick={toggleTheme} className="fixed bottom-6 left-6 md:top-24 md:bottom-auto md:left-auto md:right-6 p-4 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-900 rounded-full shadow-xl z-[100] hover:scale-110 transition-transform">
                {theme === 'dark' ? <Sun className="text-yellow-400" size={24} /> : <Moon className="text-indigo-600" size={24} />}
            </button>

            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Leaf className="text-emerald-500 w-8 h-8" />
                        <span className="text-2xl font-black bg-gradient-to-r from-emerald-500 to-indigo-500 bg-clip-text text-transparent tracking-tighter uppercase">
                            AI Kitchen
                        </span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 font-bold text-sm uppercase tracking-widest text-slate-500 dark:text-slate-400">
                        <a href="#home" className="hover:text-emerald-500 transition-colors">Home</a>
                        <a href="#about" className="hover:text-emerald-500 transition-colors">About</a>
                        <a href="#features" className="hover:text-emerald-500 transition-colors">Features</a>
                        <a href="#preview" className="hover:text-emerald-500 transition-colors">Preview</a>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={handleLoginClick} className="hidden md:block font-black text-sm uppercase tracking-widest hover:text-emerald-500 transition-colors">
                            {isAuthenticated ? 'Dashboard' : 'Login'}
                        </button>
                        <button onClick={handleGetStartedClick} className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-black text-xs uppercase tracking-widest shadow-lg hover:scale-105 transition-transform">
                            {isAuthenticated ? 'Go to Kitchen' : 'Get Started'}
                        </button>
                    </div>
                </div>
            </nav>

            <section id="home" className="pt-32 pb-12 md:pt-48 md:pb-16 px-6 max-w-7xl mx-auto relative">
                {/* Floating Decorative Elements */}
                <motion.div animate={floatingAnimation} className="absolute top-40 left-10 md:left-20 text-4xl opacity-50 hidden md:block pointer-events-none">🥗</motion.div>
                <motion.div animate={swingingAnimation} className="absolute top-32 right-10 md:right-20 text-4xl opacity-50 hidden md:block pointer-events-none">🍳</motion.div>
                <motion.div animate={floatingAnimation} className="absolute bottom-20 left-1/4 text-3xl opacity-40 hidden md:block pointer-events-none">🥑</motion.div>

                <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center max-w-4xl mx-auto relative z-10">
                    <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-widest mb-6 border border-emerald-200 dark:border-emerald-800/50">
                        <Sparkles size={14} /> Smart Nutrition Meets AI
                    </motion.div>
                    <motion.h1 variants={fadeInUp} className="text-5xl md:text-7xl font-black tracking-tighter leading-tight mb-8">
                        Your Personal <span className="bg-gradient-to-r from-emerald-500 to-indigo-500 bg-clip-text text-transparent">AI Chef</span> & Dietitian.
                    </motion.h1>
                    <motion.p variants={fadeInUp} className="text-lg md:text-xl text-slate-500 dark:text-slate-400 font-bold mb-10 leading-relaxed max-w-2xl mx-auto">
                        Snap a photo of your ingredients, log your daily meals, and let artificial intelligence craft the perfect, sustainable recipes tailored exclusively for your body metrics.
                    </motion.p>
                    <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button onClick={handleGetStartedClick} className="w-full sm:w-auto px-8 py-4 bg-emerald-500 text-white rounded-full font-black text-sm uppercase tracking-widest shadow-[0_10px_40px_rgba(16,185,129,0.3)] hover:bg-emerald-600 hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                            {isAuthenticated ? 'Launch Kitchen' : 'Launch App'} <ArrowRight size={18} />
                        </button>
                        <a href="#preview" className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full font-black text-sm uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-center">
                            See How It Works
                        </a>
                    </motion.div>
                </motion.div>
            </section>

            {/* SCROLLING RECIPE FEED (New Feature as requested) */}
            <div className="w-full overflow-hidden bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-6 mb-20 relative shadow-inner">
                <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-white dark:from-slate-900 to-transparent z-10"></div>
                <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-white dark:from-slate-900 to-transparent z-10"></div>

                <motion.div
                    className="flex gap-6 w-max px-4"
                    animate={{ x: [0, -1000] }}
                    transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
                >
                    {[...feedItems, ...feedItems].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-4 px-6 py-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm min-w-[250px]">
                            <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-2xl border border-slate-100 dark:border-slate-700">
                                {item.emoji}
                            </div>
                            <div>
                                <h4 className="font-black uppercase tracking-tight text-sm">{item.title}</h4>
                                <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">{item.cals}</p>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>

            <section id="preview" className="px-6 pb-24 max-w-7xl mx-auto">
                <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="relative rounded-[2rem] md:rounded-[3rem] p-4 md:p-8 bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-300 dark:bg-slate-950 rounded-b-3xl"></div>

                    <div className="bg-white dark:bg-slate-950 rounded-2xl md:rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-inner p-4 md:p-8 relative min-h-[500px] flex flex-col">

                        <div className="flex justify-between items-center mb-8 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div className="flex items-center gap-2 text-emerald-500 font-black"><Leaf size={20} /> <span className="hidden sm:block">AI KITCHEN</span></div>
                            <div className="flex gap-4">
                                <div className="h-8 w-8 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse"></div>
                                <div className="h-8 w-8 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse"></div>
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {previewState === 0 && (
                                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                                    <h3 className="font-black uppercase tracking-widest text-slate-400 mb-4 text-sm">1. Select Meal</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                        {[
                                            { name: 'Breakfast', icon: <Coffee size={24} />, active: false },
                                            { name: 'Lunch', icon: <Utensils size={24} />, active: true },
                                            { name: 'Snack', icon: <Apple size={24} />, active: false },
                                            { name: 'Dinner', icon: <MoonIcon size={24} />, active: false }
                                        ].map((m, i) => (
                                            <div key={i} className={`p-4 rounded-2xl flex flex-col items-center gap-2 border-2 transition-all ${m.active ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}>
                                                {m.icon} <span className="font-black text-xs uppercase tracking-widest">{m.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="h-32 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-center">
                                        <p className="text-slate-400 font-bold flex items-center gap-2 animate-pulse"><Camera size={20} /> Scanning Fridge Ingredients...</p>
                                    </div>
                                </motion.div>
                            )}

                            {previewState === 1 && (
                                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col items-center justify-center h-full my-12">
                                    <Sparkles size={60} className="text-indigo-500 animate-spin mb-6" />
                                    <h2 className="text-xl md:text-3xl font-black uppercase tracking-widest text-center">AI Chef is Processing...</h2>
                                    <p className="text-slate-400 font-bold mt-2">Analyzing Chicken, Broccoli, and Olive Oil</p>

                                    <div className="w-full max-w-md bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-8 overflow-hidden">
                                        <motion.div initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.8 }} className="h-full bg-gradient-to-r from-emerald-400 to-indigo-500" />
                                    </div>
                                </motion.div>
                            )}

                            {previewState === 2 && (
                                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                                    <h3 className="font-black uppercase tracking-widest text-emerald-500 mb-4 text-sm flex items-center gap-2"><Sparkles size={16} /> Recipe Generated</h3>
                                    <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                                        <h4 className="text-xl font-black uppercase mb-2">Garlic Butter Chicken & Broccoli</h4>
                                        <div className="flex flex-wrap gap-4 mb-6">
                                            <span className="text-xs font-bold bg-white dark:bg-slate-800 px-3 py-1 rounded-full flex items-center gap-1"><Flame size={12} className="text-orange-500" /> 450 Kcal</span>
                                            <span className="text-xs font-bold bg-white dark:bg-slate-800 px-3 py-1 rounded-full flex items-center gap-1"><Activity size={12} className="text-blue-500" /> 45g Protein</span>
                                            <span className="text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-full flex items-center gap-1"><Recycle size={12} /> 92 Eco Score</span>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                                            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                                            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </section>

            <section id="about" className="py-24 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-4">Why AI Kitchen?</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-bold max-w-2xl mx-auto">We bridge the gap between your physical pantry and nutritional science using cutting-edge Generative AI.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { icon: <Brain size={32} className="text-indigo-500" />, title: "Context-Aware AI", desc: "Our AI doesn't just give generic recipes. It asks about your day, your hydration, and energy levels to suggest the perfect meal." },
                            { icon: <Activity size={32} className="text-emerald-500" />, title: "Precision Tracking", desc: "Monitor your exact caloric intake vs active burn, track your weight trends, and maintain perfect hydration logs." },
                            { icon: <Recycle size={32} className="text-orange-500" />, title: "Eco-Sustainability", desc: "Every generated recipe comes with an Eco-Score, ensuring your health choices are also friendly to the planet." }
                        ].map((item, idx) => (
                            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.2 }} className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all hover:-translate-y-2">
                                <motion.div animate={floatingAnimation} className="mb-6 bg-white dark:bg-slate-900 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-800">{item.icon}</motion.div>
                                <h3 className="text-xl font-black uppercase tracking-widest mb-3">{item.title}</h3>
                                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="features" className="py-24 max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-8">
                        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">Powerful Features Built For You.</h2>
                        <ul className="space-y-6">
                            {[
                                { icon: <Camera size={24} />, text: "Computer Vision: Snap a picture of your fridge, and let our AI detect the ingredients automatically." },
                                { icon: <Mic size={24} />, text: "Voice Commands: Speak your ingredients or chat with your AI nutritionist hands-free." },
                                { icon: <ShieldCheck size={24} />, text: "Secure Data: JWT-encrypted sessions and bcrypt hashing keep your health metrics completely private." },
                                { icon: <Sparkles size={24} />, text: "Dynamic Generation: Get 3 unique recipe options with step-by-step instructions and full macro breakdowns." }
                            ].map((li, idx) => (
                                <li key={idx} className="flex gap-4 items-start">
                                    <div className="p-3 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 shrink-0">{li.icon}</div>
                                    <p className="font-bold text-slate-600 dark:text-slate-300 text-sm md:text-base pt-1 leading-relaxed">{li.text}</p>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
                        <div className="space-y-4 mt-8">
                            <motion.div animate={floatingAnimation} className="h-48 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-3xl shadow-lg p-6 flex flex-col justify-end text-white">
                                <span className="font-black text-4xl">100+</span>
                                <span className="font-bold uppercase text-[10px] tracking-widest opacity-80">Ingredients Recognized</span>
                            </motion.div>
                            <div className="h-64 bg-slate-900 dark:bg-white rounded-3xl shadow-lg p-6 flex flex-col justify-center items-center text-white dark:text-slate-900 text-center">
                                <MessageSquare size={40} className="mb-4 text-emerald-400" />
                                <span className="font-black text-lg uppercase tracking-widest">Live Chat</span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="h-64 bg-white dark:bg-slate-900 rounded-3xl shadow-lg p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-center items-center text-center">
                                <Flame size={40} className="mb-4 text-orange-500" />
                                <span className="font-black text-lg uppercase tracking-widest text-slate-800 dark:text-white">Macro Sync</span>
                            </div>
                            <motion.div animate={floatingAnimation} className="h-48 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-3xl shadow-lg p-6 flex flex-col justify-end text-white">
                                <span className="font-black text-4xl">24/7</span>
                                <span className="font-bold uppercase text-[10px] tracking-widest opacity-80">AI Availability</span>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </section>

            <section id="contributors" className="py-24 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">Meet The Team</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-bold mt-4">The minds behind AI Kitchen.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {[
                            { name: "Srimathi B", role: "Backend Developer", desc: "A dedicated and detail-oriented developer focused on building efficient, scalable, and reliable systems.", initials: "SB", color: "from-blue-500 to-indigo-500" },
                            { name: "Shankari R", role: "Frontend Developer", desc: "A creative and user-focused developer designing intuitive interfaces, ensuring a seamless user experience.", initials: "SR", color: "from-emerald-400 to-teal-500" },
                            { name: "Sowmiyasri N R", role: "AI/ML Developer", desc: "An innovative developer passionate about AI, focused on building intelligent systems and multimodal inputs.", initials: "SN", color: "from-purple-500 to-pink-500" },
                            { name: "Vaibavalakshmi M", role: "Integration Developer", desc: "A versatile developer skilled in integrating system components for smooth communication between frontend, backend, and AI.", initials: "VM", color: "from-orange-400 to-rose-500" }
                        ].map((member, idx) => (
                            <motion.div key={idx} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }} className="bg-slate-50 dark:bg-slate-950 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center sm:items-start gap-6 hover:shadow-xl transition-all">
                                <div className={`w-20 h-20 bg-gradient-to-br ${member.color} rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-inner shrink-0`}>
                                    {member.initials}
                                </div>
                                <div className="text-center sm:text-left">
                                    <h3 className="text-xl font-black uppercase tracking-tighter mb-1">{member.name}</h3>
                                    <p className="text-xs font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mb-3">{member.role}</p>
                                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400 leading-relaxed">{member.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="py-8 text-center text-xs font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                <p>&copy; {new Date().getFullYear()} AI Kitchen. Built with passion.</p>
            </footer>
        </div>
    );
};

export default Landing;