import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowRight, ArrowLeft, Leaf, Sun, Moon } from 'lucide-react';
import { getInitialTheme, applyTheme } from '../ThemeManager';

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
}

const Signup = ({ setIsAuthenticated }) => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [theme, setTheme] = useState(getInitialTheme);
    useEffect(() => { applyTheme(theme); }, [theme]);
    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    const [formData, setFormData] = useState({
        username: '', email: '', password: '', confirmPassword: '', fullName: '', phone: '', location: '',
        age: '', height: '', weight: '', sex: 'Male', fitnessGoal: 'Weight Loss', activityLevel: 'Sedentary', dietPreference: 'Vegetarian',
        healthConditions: [], allergies: []
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSingleSelect = (field, value) => setFormData({ ...formData, [field]: value });
    const handleMultiSelect = (field, value) => {
        let currentArray = [...formData[field]];
        if (value === 'None') currentArray = currentArray.includes('None') ? [] : ['None'];
        else {
            currentArray = currentArray.filter(item => item !== 'None');
            if (currentArray.includes(value)) currentArray = currentArray.filter(item => item !== value);
            else currentArray.push(value);
        }
        setFormData({ ...formData, [field]: currentArray });
    };

    const handleNext = () => {
        if (step === 1 && formData.password !== formData.confirmPassword) return alert("Passwords do not match.");
        setStep(step + 1);
    };

    const getHealthMetrics = () => {
        const { age, height, weight, sex } = formData;
        if (!age || !height || !weight) return null;
        const w = parseFloat(weight), h = parseFloat(height), a = parseInt(age);
        const bmi = (w / ((h / 100) * (h / 100))).toFixed(1);
        let condition = '', textColor = '', percent = 0;
        if (bmi < 18.5) { condition = 'Underweight'; textColor = 'text-blue-500'; percent = (bmi / 18.5) * 20; }
        else if (bmi >= 18.5 && bmi < 25) { condition = 'Normal'; textColor = 'text-emerald-500'; percent = 20 + ((bmi - 18.5) / 6.5) * 30; }
        else if (bmi >= 25 && bmi < 30) { condition = 'Overweight'; textColor = 'text-orange-500'; percent = 50 + ((bmi - 25) / 5) * 30; }
        else { condition = 'Obese'; textColor = 'text-rose-500'; percent = 80 + Math.min(((bmi - 30) / 10) * 20, 20); }
        let bmr = (10 * w) + (6.25 * h) - (5 * a);
        bmr = sex === 'Male' ? bmr + 5 : bmr - 161;
        return { bmi, condition, textColor, percent: Math.min(Math.max(percent, 0), 100), bmr: Math.round(bmr), tdee: Math.round(bmr * 1.2) };
    };

    const handleSubmit = async () => {
        try {
            const { confirmPassword, ...dataToSend } = formData;
            const metrics = getHealthMetrics();
            if (metrics) { dataToSend.bmi = metrics.bmi; dataToSend.bmr = metrics.bmr; dataToSend.tdee = metrics.tdee; }
            const response = await axios.post(`http://${window.location.hostname}:5000/api/auth/signup`, dataToSend);
            localStorage.setItem('token', response.data.token);
            setIsAuthenticated(true);
            navigate('/dashboard');
        } catch (error) { alert('Error: ' + (error.response?.data?.error || error.message)); }
    };

    const metrics = getHealthMetrics();
    const goals = ['Weight Loss', 'Muscle Gain', 'Maintenance', 'Endurance', 'Heart Health', 'Diabetes Management'];
    const activities = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Athlete'];
    const diets = ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Eggetarian', 'Keto', 'Paleo', 'Mediterranean'];
    const conditions = ['None', 'Diabetes', 'Hypertension', 'PCOS', 'Thyroid', 'Heart Disease', 'Kidney Disease'];
    const allergiesList = ['None', 'Gluten', 'Dairy', 'Eggs', 'Soy', 'Shellfish', 'Fish', 'Nuts', 'Wheat', 'Sesame'];

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen w-full bg-white dark:bg-slate-950 flex items-center justify-center p-4 md:p-8 font-sans transition-colors duration-500 relative text-slate-800 dark:text-white">
            <button onClick={toggleTheme} className="absolute top-6 right-6 p-3 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-800 rounded-full shadow-sm z-50">
                {theme === 'dark' ? <Sun className="text-yellow-400" size={20} /> : <Moon className="text-indigo-600" size={20} />}
            </button>
            <div className="bg-white dark:bg-slate-900 p-6 md:p-12 rounded-[3rem] shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl overflow-hidden mt-10 md:mt-0">
                <div className="mb-10">
                    <div className="flex justify-center mb-6"><Leaf className="text-emerald-500 w-12 h-12" /></div>
                    <div className="flex justify-between mb-3 px-2">
                        {[1, 2, 3, 4].map(num => (<div key={num} className={`w-10 h-10 flex items-center justify-center rounded-2xl font-black text-sm transition-all duration-500 ${step >= num ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 text-slate-400'}`}>{step > num ? <Check size={16} /> : num}</div>))}
                    </div>
                    <div className="h-3 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${(step / 4) * 100}%` }} /></div>
                </div>
                <h2 className="text-2xl md:text-4xl font-black mb-8 text-center uppercase tracking-tighter">{step === 1 ? 'Create Account' : step === 2 ? 'Body Metrics' : step === 3 ? 'Preferences' : 'Health Status'}</h2>
                <AnimatePresence mode="wait">
                    <motion.div key={step} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                        {step === 1 && (
                            <div className="space-y-4">
                                <input type="text" name="username" value={formData.username} placeholder="Username" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white" />
                                <input type="email" name="email" value={formData.email} placeholder="Email Address" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="password" name="password" value={formData.password} placeholder="Password" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white" />
                                    <input type="password" name="confirmPassword" value={formData.confirmPassword} placeholder="Confirm Password" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white" />
                                </div>
                            </div>
                        )}
                        {step === 2 && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="text" name="fullName" value={formData.fullName} placeholder="Full Name" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white" />
                                    <input type="text" name="phone" value={formData.phone} placeholder="Phone" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white" />
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <input type="number" name="age" value={formData.age} placeholder="Age" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white text-center" />
                                    <input type="number" name="height" value={formData.height} placeholder="cm" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white text-center" />
                                    <input type="number" name="weight" value={formData.weight} placeholder="kg" onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white text-center" />
                                    <select name="sex" value={formData.sex} onChange={handleChange} className="w-full p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white text-center"><option value="Male">Male</option><option value="Female">Female</option></select>
                                </div>
                                {metrics && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 p-8 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-3xl shadow-inner">
                                        <div className="flex flex-wrap justify-around items-center mb-8 text-center gap-4">
                                            <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Your BMI</p><p className={`text-4xl font-black ${metrics.textColor}`}>{metrics.bmi}</p><p className={`text-xs font-bold uppercase tracking-widest mt-1 ${metrics.textColor}`}>{metrics.condition}</p></div>
                                            <div className="hidden md:block w-px h-16 bg-slate-200 dark:bg-slate-700"></div>
                                            <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Base BMR</p><p className="text-2xl font-black text-slate-800 dark:text-slate-200">{metrics.bmr} <span className="text-[10px] text-slate-400">KCAL</span></p></div>
                                            <div className="hidden md:block w-px h-16 bg-slate-200 dark:bg-slate-700"></div>
                                            <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Est. TDEE</p><p className="text-2xl font-black text-slate-800 dark:text-slate-200">{metrics.tdee} <span className="text-[10px] text-slate-400">KCAL</span></p></div>
                                        </div>
                                        <div className="relative pt-4 pb-2"><div className="h-4 w-full rounded-full bg-gradient-to-r from-blue-400 via-emerald-400 via-orange-400 to-rose-500"></div><div className="absolute top-1 w-6 h-6 bg-white border-4 border-slate-800 rounded-full shadow-md transition-all duration-700 ease-out transform -translate-x-1/2" style={{ left: `${metrics.percent}%` }}></div></div>
                                    </motion.div>
                                )}
                            </div>
                        )}
                        {step === 3 && (
                            <div className="space-y-6">
                                <div><p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Fitness Goal</p><div className="flex flex-wrap gap-2">{goals.map(g => <button key={g} onClick={() => handleSingleSelect('fitnessGoal', g)} className={`px-5 py-3 rounded-2xl text-xs font-black uppercase transition-all ${formData.fitnessGoal === g ? 'bg-emerald-500 text-white shadow-md' : 'bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'}`}>{g}</button>)}</div></div>
                                <div><p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Activity Level</p><div className="flex flex-wrap gap-2">{activities.map(a => <button key={a} onClick={() => handleSingleSelect('activityLevel', a)} className={`px-5 py-3 rounded-2xl text-xs font-black uppercase transition-all ${formData.activityLevel === a ? 'bg-emerald-500 text-white shadow-md' : 'bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'}`}>{a}</button>)}</div></div>
                                <div><p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Dietary Preference</p><div className="flex flex-wrap gap-2">{diets.map(d => <button key={d} onClick={() => handleSingleSelect('dietPreference', d)} className={`px-5 py-3 rounded-2xl text-xs font-black uppercase transition-all ${formData.dietPreference === d ? 'bg-emerald-500 text-white shadow-md' : 'bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'}`}>{d}</button>)}</div></div>
                            </div>
                        )}
                        {step === 4 && (
                            <div className="space-y-6">
                                <div><p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Medical Conditions</p><div className="flex flex-wrap gap-2">{conditions.map(c => <button key={c} onClick={() => handleMultiSelect('healthConditions', c)} className={`px-5 py-3 rounded-2xl text-xs font-black uppercase transition-all ${formData.healthConditions.includes(c) ? 'bg-rose-500 text-white shadow-md' : 'bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'}`}>{c}</button>)}</div></div>
                                <div><p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Allergies</p><div className="flex flex-wrap gap-2">{allergiesList.map(a => <button key={a} onClick={() => handleMultiSelect('allergies', a)} className={`px-5 py-3 rounded-2xl text-xs font-black uppercase transition-all ${formData.allergies.includes(a) ? 'bg-orange-500 text-white shadow-md' : 'bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'}`}>{a}</button>)}</div></div>
                            </div>
                        )}
                        <div className="flex justify-between mt-10 pt-6 border-t border-slate-200 dark:border-slate-800">
                            {step > 1 ? <button onClick={() => setStep(step - 1)} className="px-6 py-4 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 dark:text-white rounded-2xl font-black uppercase text-xs flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"><ArrowLeft size={16} /> Back</button> : <div />}
                            {step < 4 ? <button onClick={handleNext} className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase text-xs flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-all">Next <ArrowRight size={16} /></button> : <button onClick={handleSubmit} className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase text-xs flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-all">Finish <Check size={16} /></button>}
                        </div>
                        {step === 1 && <p className="text-center text-slate-500 font-bold text-xs mt-4">Already registered? <Link to="/login" className="text-emerald-600 dark:text-emerald-400 uppercase tracking-widest ml-1">Initiate Login</Link></p>}
                    </motion.div>
                </AnimatePresence>
            </div>
        </motion.div>
    );
};
export default Signup;  