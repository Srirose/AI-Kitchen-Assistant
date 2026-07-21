import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, User, Activity, Lock, Sparkles } from 'lucide-react';
import { getInitialTheme, applyTheme } from '../ThemeManager';

const EditProfile = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [theme] = useState(getInitialTheme);

    const [formData, setFormData] = useState({
        username: '', email: '', fullName: '', phone: '', location: '', age: '', height: '', weight: '', sex: 'Male',
        fitnessGoal: '', activityLevel: '', dietPreference: '', healthConditions: [], allergies: []
    });

    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });

    useEffect(() => { applyTheme(theme); }, [theme]);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`http://${window.location.hostname}:5000/api/auth/me`, { headers: { 'x-auth-token': token } });
                if (res.data) setFormData(res.data);
            } catch (err) { navigate('/login'); } finally { setLoading(false); }
        };
        fetchProfile();
    }, [navigate]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handlePasswordChange = (e) => setPasswordData({ ...passwordData, [e.target.name]: e.target.value });

    const handleUpdate = async () => {
        if (passwordData.newPassword && passwordData.newPassword !== passwordData.confirmNewPassword) return alert("Passwords don't match.");
        try {
            const token = localStorage.getItem('token');
            const data = { ...formData };
            if (passwordData.newPassword) {
                data.currentPassword = passwordData.currentPassword;
                data.newPassword = passwordData.newPassword;
            }
            await axios.put(`http://${window.location.hostname}:5000/api/auth/profile`, data, { headers: { 'x-auth-token': token } });
            alert('Profile successfully updated!');
            navigate('/dashboard');
        } catch (error) { alert('Could not update profile. Did you enter the correct current password?'); }
    };

    if (loading) return <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center text-slate-800 dark:text-white"><Sparkles size={80} className="text-indigo-500 animate-spin mb-8" /><h2 className="text-2xl font-black uppercase">Loading Profile...</h2></div>;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-white dark:bg-slate-950 p-4 md:p-8 font-sans pb-24 text-left text-slate-800 dark:text-white">
            <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
                <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 md:p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 sticky top-4 z-50">
                    <button onClick={() => navigate('/dashboard')} className="text-indigo-600 font-black flex items-center gap-2 uppercase tracking-widest text-[10px] md:text-xs bg-white border border-slate-200 dark:border-transparent dark:bg-slate-800 p-3 rounded-2xl"><ArrowLeft size={16} /> Back</button>
                    <h1 className="text-xl md:text-2xl font-black uppercase tracking-tighter hidden md:block">Edit Profile</h1>
                    <button onClick={handleUpdate} className="p-3 md:px-8 bg-emerald-500 text-white rounded-2xl font-black flex items-center gap-2 text-[10px] md:text-xs uppercase tracking-widest shadow-md"><Save size={16} /> <span className="hidden md:inline">Save</span></button>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-xl border border-slate-200 dark:border-slate-800 space-y-10 md:space-y-12">
                    <div>
                        <h3 className="text-sm md:text-lg font-black mb-6 flex items-center gap-2 uppercase tracking-widest text-indigo-500 border-b-2 border-slate-200 dark:border-slate-800 pb-4"><User size={20} /> Your Account</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <input type="text" name="username" value={formData.username || ''} onChange={handleChange} placeholder="Username" className="w-full p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-transparent focus:border-indigo-500 rounded-2xl outline-none font-black text-slate-800 dark:text-white text-sm" />
                            <input type="email" name="email" value={formData.email || ''} onChange={handleChange} placeholder="Email" className="w-full p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-transparent focus:border-indigo-500 rounded-2xl outline-none font-black text-slate-800 dark:text-white text-sm" />
                        </div>
                        <div className="bg-rose-50 dark:bg-rose-900/10 p-6 rounded-3xl border border-rose-100 dark:border-rose-900/30 space-y-4">
                            <h4 className="text-xs font-black text-rose-600 dark:text-rose-400 flex items-center gap-2 uppercase tracking-widest"><Lock size={14} /> Change Password</h4>
                            <input type="password" name="currentPassword" value={passwordData.currentPassword || ''} onChange={handlePasswordChange} placeholder="Current Password" className="w-full p-4 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-950 rounded-2xl outline-none font-black text-slate-800 dark:text-white text-sm" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <input type="password" name="newPassword" value={passwordData.newPassword || ''} onChange={handlePasswordChange} placeholder="New Password" className="w-full p-4 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-950 rounded-2xl outline-none font-black text-slate-800 dark:text-white text-sm" />
                                <input type="password" name="confirmNewPassword" value={passwordData.confirmNewPassword || ''} onChange={handlePasswordChange} placeholder="Confirm New Password" className="w-full p-4 bg-white border border-slate-200 dark:border-transparent dark:bg-slate-950 rounded-2xl outline-none font-black text-slate-800 dark:text-white text-sm" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm md:text-lg font-black mb-6 flex items-center gap-2 uppercase tracking-widest text-emerald-500 border-b-2 border-slate-200 dark:border-slate-800 pb-4"><Activity size={20} /> Your Body Details</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {['age', 'height', 'weight'].map(f => (
                                <input key={f} type="number" name={f} value={formData[f] || ''} onChange={handleChange} placeholder={f.toUpperCase()} className="w-full p-4 bg-white border border-slate-200 dark:bg-slate-950 dark:border-transparent focus:border-emerald-500 rounded-2xl outline-none font-black text-slate-800 dark:text-white text-center text-sm" />
                            ))}
                            <select name="sex" value={formData.sex || 'Male'} onChange={handleChange} className="w-full p-4 bg-white border border-slate-200 dark:bg-slate-950 dark:border-transparent focus:border-emerald-500 rounded-2xl outline-none font-black text-slate-800 dark:text-white text-center text-sm appearance-none">
                                <option value="Male">MALE</option><option value="Female">FEMALE</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
export default EditProfile;