import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, Utensils, Flame, History, Sparkles, ChevronDown, ChevronUp, Recycle, Trash2 } from 'lucide-react';
import { getInitialTheme, applyTheme } from '../ThemeManager';

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
}

const HistoryPage = () => {
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [theme] = useState(getInitialTheme);
    const [expandedMeal, setExpandedMeal] = useState(null);

    useEffect(() => { applyTheme(theme); }, [theme]);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`http://${window.location.hostname}:5000/api/logs/all`, { headers: { 'x-auth-token': token } });

                const allMeals = [];
                if (Array.isArray(res.data)) {
                    res.data.forEach(log => {
                        log?.meals?.forEach(m => {
                            allMeals.push({ ...m, logId: log._id, logDate: log.date });
                        });
                    });
                }
                setLogs(allMeals.sort((a, b) => new Date(b.time) - new Date(a.time)));
            } catch (err) { navigate('/dashboard'); }
            finally { setLoading(false); }
        };
        fetchHistory();
    }, [navigate]);

    const deleteMeal = async (logId, mealId) => {
        if (!window.confirm("Are you sure you want to delete this meal?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://${window.location.hostname}:5000/api/logs/meal/${logId}/${mealId}`, { headers: { 'x-auth-token': token } });
            setLogs(logs.filter(m => m._id !== mealId));
            setExpandedMeal(null);
        } catch (err) { alert("Couldn't delete the meal right now."); }
    };

    if (loading) return <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center text-slate-800 dark:text-white"><Sparkles size={80} className="text-indigo-500 animate-spin mb-8" /><h2 className="text-2xl font-black uppercase">Loading your meals...</h2></div>;

    const pageVariants = { initial: { opacity: 0, x: -10 }, in: { opacity: 1, x: 0, transition: { duration: 0.3 } }, out: { opacity: 0, x: 10, transition: { duration: 0.2 } } };

    return (
        <motion.div initial="initial" animate="in" exit="out" variants={pageVariants} className="min-h-screen bg-white dark:bg-slate-950 p-4 md:p-10 font-sans transition-colors duration-500 text-left pb-24 md:pb-10 text-slate-800 dark:text-white">
            <div className="max-w-4xl mx-auto space-y-6 md:space-y-10">
                <button onClick={() => navigate('/dashboard')} className="text-indigo-600 font-black flex items-center gap-2 uppercase tracking-widest text-[10px] md:text-xs hover:scale-105"><ArrowLeft size={16} /> Dashboard</button>
                <div className="flex items-center gap-3 md:gap-5"><div className="p-4 md:p-5 bg-emerald-500 text-white rounded-2xl md:rounded-[2rem] shadow-md"><History size={24} className="md:w-10 md:h-10" /></div><h1 className="text-3xl md:text-5xl font-black uppercase">Your Meal History</h1></div>

                <div className="space-y-4 md:space-y-6">
                    {logs?.length > 0 ? logs.map((m, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900 rounded-3xl md:rounded-[3rem] shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden transition-all">
                            <div className="p-5 md:p-8 flex justify-between items-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50" onClick={() => setExpandedMeal(expandedMeal === i ? null : i)}>
                                <div className="flex items-center gap-4 md:gap-8">
                                    <div className="p-3 md:p-5 bg-white border border-slate-200 dark:border-slate-800 dark:bg-slate-800 rounded-2xl md:rounded-3xl text-indigo-500 shadow-sm"><Utensils size={24} className="md:w-8 md:h-8" /></div>
                                    <div>
                                        <h3 className="font-black text-lg md:text-2xl tracking-tight uppercase leading-tight">{m.title || "Meal"}</h3>
                                        <div className="flex items-center gap-3 mt-1">
                                            <p className="text-[10px] md:text-sm text-slate-400 font-black flex items-center gap-1 uppercase tracking-widest"><Clock size={12} /> {new Date(m.time).toLocaleTimeString()} ({m.logDate})</p>
                                            {m.sustainabilityScore && <p className="text-[10px] md:text-sm text-emerald-500 font-black flex items-center gap-1 uppercase tracking-widest"><Recycle size={12} /> Score: {m.sustainabilityScore}</p>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 text-right">
                                    <div className="flex items-center gap-1 md:gap-2 text-indigo-600 dark:text-indigo-400"><span className="text-2xl md:text-4xl font-black">{m.calories || 0}</span><Flame size={18} className="text-orange-500" /></div>
                                    <div className="text-slate-400">{expandedMeal === i ? <ChevronUp size={24} /> : <ChevronDown size={24} />}</div>
                                </div>
                            </div>
                            <AnimatePresence>
                                {expandedMeal === i && (
                                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-slate-200 dark:border-slate-800">
                                        <div className="p-6 md:p-10 bg-white dark:bg-slate-900/50 grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-200 dark:border-transparent">
                                            <div><h3 className="font-black border-b-2 border-slate-200 dark:border-indigo-900/40 pb-2 mb-4 text-indigo-600 uppercase text-[10px]">What You Need</h3>{m.ingredients?.map((ing, k) => <div key={k} className="flex justify-between py-2 border-b border-slate-200 dark:border-slate-800 text-xs font-bold dark:text-slate-300"><span>{ing.name}</span><span className="text-slate-500">{ing.qty}</span></div>)}</div>
                                            <div>
                                                <h3 className="font-black border-b-2 border-slate-200 dark:border-indigo-900/40 pb-2 mb-4 text-indigo-600 uppercase text-[10px]">How to Make It</h3>{m.steps?.map((s, k) => <div key={k} className="flex gap-3 mb-4"><span className="shrink-0 w-5 h-5 bg-white border border-slate-200 dark:border-transparent dark:bg-indigo-900/40 text-indigo-600 rounded-full flex items-center justify-center font-black text-[9px]">{k + 1}</span><p className="text-xs dark:text-slate-400 font-bold leading-relaxed">{s}</p></div>)}
                                                <div className="mt-8 flex justify-end">
                                                    <button onClick={() => deleteMeal(m.logId, m._id)} className="flex items-center gap-2 bg-rose-50 border border-rose-200 dark:border-transparent dark:bg-rose-900/40 text-rose-600 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-100 transition-colors"><Trash2 size={16} /> Delete Meal</button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )) : <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl text-center border-2 border-dashed border-slate-200 dark:border-slate-800 font-black text-slate-400 uppercase text-sm">No meals logged yet. Let's cook something!</div>}
                </div>
            </div>
        </motion.div>
    );
};
export default HistoryPage;