import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf, ArrowRight, Sun, Moon } from 'lucide-react';
import { getInitialTheme, applyTheme } from '../ThemeManager';

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
}

const Login = ({ setIsAuthenticated }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => { applyTheme(theme); }, [theme]);
    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-4 md:p-8 font-sans transition-colors duration-500 relative">
            <button onClick={toggleTheme} className="absolute top-6 right-6 p-3 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-800 rounded-full shadow-sm z-50">
                {theme === 'dark' ? <Sun className="text-yellow-400" size={20} /> : <Moon className="text-indigo-600" size={20} />}
            </button>
            <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-md">
                <div className="flex justify-center mb-6"><div className="p-4 bg-emerald-500 text-white rounded-3xl shadow-lg"><Leaf size={32} /></div></div>
                <h2 className="text-3xl md:text-4xl font-black text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-teal-500 uppercase tracking-tighter">AI Kitchen</h2>
                <form onSubmit={async (e) => {
                    e.preventDefault();
                  // UPDATED
                    try {
                        const res = await axios.post(`http://${window.location.hostname}:5000/api/auth/login`, { email, password });
                        localStorage.setItem('token', res.data.token);
                        setIsAuthenticated(true);
                        
                        // Show success notification
                        alert('✅ Login successful! Redirecting to dashboard...');
                        
                        // Navigate after a short delay (optional)
                        setTimeout(() => navigate('/dashboard'), 500);
                    } catch (err) {
                        alert(err.response?.data?.error || "Login Failed.");
                    }
                }} className="space-y-6">
                    <input type="email" placeholder="Email Address" className="w-full p-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white transition-all shadow-sm" onChange={(e) => setEmail(e.target.value)} required />
                    <input type="password" placeholder="Password" className="w-full p-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-3xl outline-none font-black text-slate-800 dark:text-white transition-all shadow-sm" onChange={(e) => setPassword(e.target.value)} required />
                    <button type="submit" className="w-full py-5 bg-emerald-500 text-white font-black rounded-3xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-2">Sign In <ArrowRight size={20} /></button>
                </form>
                <p className="mt-8 text-center text-slate-500 font-bold text-sm">Don't have an account? <Link to="/signup" className="text-emerald-500 dark:text-emerald-400 font-black hover:underline uppercase tracking-widest ml-1">Create One</Link></p>
            </div>
        </motion.div>
    );
};
export default Login;