import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Droplets, Target, Scale, Brain, Plus, Minus, RotateCcw, Sparkles, Activity } from 'lucide-react';
import { getInitialTheme, applyTheme } from '../ThemeManager';

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
}

const Stats = () => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [dailyLog, setDailyLog] = useState(null);
    const [weightInput, setWeightInput] = useState('');
    const [aiQuote, setAiQuote] = useState("Your strength grows in the moments you think you can't go on.");
    const [theme] = useState(getInitialTheme);
    const [loading, setLoading] = useState(true);

    useEffect(() => { applyTheme(theme); }, [theme]);
    useEffect(() => { fetchEverything(); }, []);

    const fetchEverything = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return navigate('/login');
            const uRes = await axios.get(`http://${window.location.hostname}:5000/api/auth/me`, { headers: { 'x-auth-token': token } });
            setUserData(uRes.data);
            const lRes = await axios.get(`http://${window.location.hostname}:5000/api/logs/today`, { headers: { 'x-auth-token': token } });
            setDailyLog(lRes.data || { consumed: { calories: 0, protein: 0, carbs: 0, fats: 0 }, waterLiters: 0 });
        } catch (err) { } finally { setLoading(false); }
    };

    const addWeight = async () => {
        if (!weightInput) return;
        await axios.post(`http://${window.location.hostname}:5000/api/logs/weight`, { weight: weightInput }, { headers: { 'x-auth-token': localStorage.getItem('token') } });
        setWeightInput(''); fetchEverything();
    };

    const handleWater = async (action) => {
        try {
            const res = await axios.post(`http://${window.location.hostname}:5000/api/logs/water`, { action }, { headers: { 'x-auth-token': localStorage.getItem('token') } });
            setDailyLog(res.data);
        } catch (err) { }
    };

    const resetDay = async () => {
        if (!window.confirm("Are you sure you want to reset today's data?")) return;
        setLoading(true);
        try {
            await axios.post(`http://${window.location.hostname}:5000/api/logs/reset`, {}, { headers: { 'x-auth-token': localStorage.getItem('token') } });
            fetchEverything();
        } catch (err) { setLoading(false); }
    };

    if (loading || !userData) return <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center text-slate-800 dark:text-white"><Sparkles size={80} className="text-indigo-500 animate-spin mb-8" /><h2 className="text-2xl font-black uppercase">Loading your stats...</h2></div>;

    const targets = { cal: userData.tdee || 2000, pro: Math.round((userData.tdee * 0.3) / 4) || 150, carb: Math.round((userData.tdee * 0.4) / 4) || 200, fat: Math.round((userData.tdee * 0.3) / 9) || 65 };
    const weightHistory = userData.weightHistory?.length > 0 ? userData.weightHistory : [{ date: 'Initial', weight: userData.weight || 0 }];
    const burnedCalories = Math.max(0, (userData.tdee || 0) - (userData.bmr || 0));

    const pageVariants = { initial: { opacity: 0, x: -10 }, in: { opacity: 1, x: 0, transition: { duration: 0.3 } }, out: { opacity: 0, x: 10, transition: { duration: 0.2 } } };

    return (
        <motion.div initial="initial" animate="in" exit="out" variants={pageVariants} className="min-h-screen bg-white dark:bg-slate-950 p-4 md:p-10 font-sans transition-colors duration-500 text-left pb-24 md:pb-10 text-slate-800 dark:text-white">
            <div className="max-w-7xl mx-auto space-y-6 md:space-y-10">
                <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4">
                    <div><button onClick={() => navigate('/dashboard')} className="text-indigo-600 font-black flex items-center gap-2 uppercase tracking-widest text-[10px] md:text-xs mb-2 md:mb-0"><ArrowLeft size={16} /> Dashboard</button><h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter">Your Stats Hub</h1></div>
                    <button onClick={resetDay} className="w-full md:w-auto p-4 bg-orange-600 text-white rounded-[2rem] font-black flex items-center justify-center gap-2 text-xs uppercase tracking-widest shadow-xl"><RotateCcw size={16} /> Reset Today</button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-slate-900 p-6 md:p-12 rounded-3xl md:rounded-[4rem] shadow-xl border border-slate-200 dark:border-slate-800 transition-colors">
                            <h2 className="text-lg md:text-xl font-black mb-6 md:mb-10 uppercase tracking-widest text-indigo-500 flex items-center gap-2"><Target size={20} /> Macro Progress</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 font-bold">
                                {[{ label: 'CALORIES EATEN', now: dailyLog?.consumed?.calories || 0, max: targets.cal, color: 'bg-orange-500', unit: 'kcal' }, { label: 'PROTEIN', now: dailyLog?.consumed?.protein || 0, max: targets.pro, color: 'bg-blue-600', unit: 'g' }, { label: 'CARBS', now: dailyLog?.consumed?.carbs || 0, max: targets.carb, color: 'bg-emerald-500', unit: 'g' }, { label: 'FATS', now: dailyLog?.consumed?.fats || 0, max: targets.fat, color: 'bg-purple-600', unit: 'g' }].map((s) => (
                                    <div key={s.label} className="space-y-3">
                                        <div className="flex justify-between text-[10px] uppercase tracking-widest"><span>{s.label}</span><span className="text-slate-400">{s.now} / {s.max}{s.unit}</span></div>
                                        <div className="h-3 md:h-4 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-800 rounded-full overflow-hidden shadow-inner"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.min((s.now / s.max) * 100, 100)}%` }} className={`h-full ${s.color} shadow-sm`} /></div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-rose-500 to-orange-500 p-6 md:p-12 rounded-3xl md:rounded-[4rem] shadow-xl text-white">
                            <div className="flex items-center justify-between">
                                <div><h2 className="text-lg md:text-xl font-black mb-2 uppercase tracking-widest flex items-center gap-2"><Activity size={20} /> Active Calories Burned</h2><p className="text-xs font-bold opacity-80 uppercase tracking-widest">Based on your level: {userData.activityLevel}</p></div>
                                <span className="text-5xl md:text-6xl font-black">{burnedCalories}</span>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-6 md:p-12 rounded-3xl md:rounded-[4rem] shadow-xl border border-slate-200 dark:border-slate-800 transition-colors">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-10 text-blue-500 gap-4"><h2 className="text-lg md:text-xl font-black uppercase tracking-widest flex items-center gap-2"><Scale size={20} /> Weight Trend</h2><div className="flex gap-2 w-full sm:w-auto"><input value={weightInput} onChange={e => setWeightInput(e.target.value)} type="number" className="w-full sm:w-24 p-3 md:p-4 bg-white border border-slate-200 dark:bg-slate-950 text-slate-800 dark:text-white rounded-xl md:rounded-2xl outline-none font-black text-center text-sm" placeholder="kg" /><button onClick={addWeight} className="p-3 md:p-4 bg-indigo-600 text-white rounded-xl md:rounded-2xl shadow-md"><Plus size={20} /></button></div></div>
                            <div className="h-48 md:h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={weightHistory}><defs><linearGradient id="colorW" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} /><XAxis dataKey="date" hide /><YAxis hide domain={['dataMin - 2', 'dataMax + 2']} /><Tooltip contentStyle={{ borderRadius: '15px', border: 'none', backgroundColor: '#1e293b', color: '#fff', fontSize: '12px' }} /><Area type="monotone" dataKey="weight" stroke="#6366f1" strokeWidth={4} fill="url(#colorW)" /></AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 md:space-y-10">
                        <div className="bg-white dark:bg-slate-900 p-6 md:p-12 rounded-3xl md:rounded-[4rem] shadow-xl border border-slate-200 dark:border-slate-800 text-center transition-colors relative">
                            <button onClick={() => handleWater('remove')} className="absolute top-8 right-8 p-3 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-800 rounded-full text-slate-500 hover:text-rose-500 shadow-sm z-10"><Minus size={16} /></button>
                            <Droplets className="text-blue-500 mx-auto mb-4 md:mb-6 animate-pulse" size={40} />
                            <h2 className="text-lg md:text-xl font-black mb-6 md:mb-8 uppercase tracking-widest">Hydration (1L)</h2>
                            <div className="grid grid-cols-5 gap-2 md:gap-3 mb-6 md:mb-10 relative z-0">
                                {[...Array(Math.max(5, (dailyLog?.waterLiters || 0) + 1))].map((_, i) => (
                                    <motion.button key={i} onClick={() => handleWater('add')} whileTap={{ scale: 0.9 }} className={`h-16 md:h-24 rounded-b-2xl md:rounded-b-3xl border-2 transition-all flex items-end justify-center pb-2 md:pb-3 ${i < (dailyLog?.waterLiters || 0) ? 'bg-blue-500 border-blue-600 shadow-md' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>{i < (dailyLog?.waterLiters || 0) && <div className="text-[8px] md:text-[10px] text-white font-black uppercase">1L</div>}</motion.button>
                                ))}
                            </div>
                            <p className="font-black text-5xl md:text-6xl mb-1 md:mb-2">{dailyLog?.waterLiters || 0}L</p>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">DAILY TOTAL</p>
                        </div>
                        <div className="bg-slate-950 p-8 md:p-12 rounded-3xl md:rounded-[4rem] shadow-xl text-white border-t border-white/10">
                            <Brain className="text-indigo-400 mb-6 md:mb-8" size={40} />
                            <h2 className="text-lg md:text-xl font-black mb-4 md:mb-6 uppercase tracking-widest text-[10px] flex items-center gap-2"><Sparkles size={16} className="text-indigo-400" /> AI Motivation</h2>
                            <motion.p key={aiQuote} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs md:text-sm text-slate-300 leading-relaxed font-black italic border-l-2 border-indigo-500 pl-4 uppercase tracking-tighter">"{aiQuote}"</motion.p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
export default Stats;