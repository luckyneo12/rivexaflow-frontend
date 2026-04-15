import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';
import {
    Users,
    Clock,
    ArrowUpRight,
    ArrowDownRight,
    Play,
    CheckCircle2,
    MonitorPlay,
    Building2,
    Mic,
    Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../lib/axios';

export default function Overview() {
    const { user, setAuth, token } = useStore();
    const [isSettingUp, setIsSettingUp] = useState(false);
    const [setupForm, setSetupForm] = useState({ name: '', industry: 'Real Estate' });
    const [isLoading, setIsLoading] = useState(false);

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };

    const handleSetup = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/workforce/setup', setupForm);
            if (res.data.status === 'success') {
                setAuth(res.data.user, token);
                setIsSettingUp(false);
            }
        } catch (err) {
            console.error('Failed to setup workspace', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10">
            {/* Greeting Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <h2 className="text-slate-500 font-medium mb-1">Portal  ›  Dashboard</h2>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        {getGreeting()}, {user?.name?.split(' ')[0] || 'User'}
                    </h1>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex gap-3">
                    <button className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors shadow-sm bg-white text-sm">
                        + Add Widget
                    </button>
                    <button className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold hover:opacity-90 transition-opacity shadow-md shadow-emerald-500/20 text-sm">
                        Start Quick Action
                    </button>
                </motion.div>
            </div>

            {/* Quick Access Services / Widgets Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Col: Main Stats & User Card */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Hero Setup Widget - Conditional */}
                    {!user?.company_id ? (
                        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 shadow-2xl shadow-indigo-500/20 text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -z-0"></div>

                            <AnimatePresence mode="wait">
                                {!isSettingUp ? (
                                    <motion.div
                                        key="invite"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="relative z-10 space-y-6"
                                    >
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
                                            <Building2 size={12} /> Action Required
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-3xl font-black tracking-tight">Setup Your Workspace</h3>
                                            <p className="text-indigo-100 max-w-md font-medium">
                                                You haven't initialized your business workspace yet. Setup your company name and industry to unlock the AI Workforce and CRM features.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setIsSettingUp(true)}
                                            className="px-8 py-3.5 bg-white text-indigo-600 rounded-2xl font-black text-sm shadow-xl hover:bg-indigo-50 transition-all flex items-center gap-2 group-hover:gap-3"
                                        >
                                            Initialize Workspace <ArrowUpRight size={18} />
                                        </button>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="form"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="relative z-10 w-full"
                                    >
                                        <h3 className="text-2xl font-black mb-6">Initialize Business</h3>
                                        <form onSubmit={handleSetup} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] uppercase font-black tracking-widest text-indigo-200">Company Name</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={setupForm.name}
                                                    onChange={e => setSetupForm({ ...setupForm, name: e.target.value })}
                                                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                                                    placeholder="e.g. Acme Corp"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] uppercase font-black tracking-widest text-indigo-200">Industry</label>
                                                <select
                                                    value={setupForm.industry}
                                                    onChange={e => setSetupForm({ ...setupForm, industry: e.target.value })}
                                                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-white/50 transition-all [&>option]:text-slate-900"
                                                >
                                                    <option value="Real Estate">Real Estate</option>
                                                    <option value="E-commerce">E-commerce</option>
                                                    <option value="SaaS">SaaS</option>
                                                    <option value="Healthcare">Healthcare</option>
                                                    <option value="Education">Education</option>
                                                </select>
                                            </div>
                                            <div className="md:col-span-2 flex gap-3 pt-4">
                                                <button
                                                    type="submit"
                                                    disabled={isLoading}
                                                    className="flex-1 py-3.5 bg-white text-indigo-600 rounded-xl font-black text-sm shadow-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                                                >
                                                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Create Workspace'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsSettingUp(false)}
                                                    className="px-6 py-3.5 bg-indigo-500 text-white rounded-xl font-bold text-sm hover:bg-indigo-400 transition-all"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center justify-between relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary-100 to-transparent rounded-full blur-3xl opacity-50 -z-10 group-hover:opacity-70 transition-opacity"></div>

                            <div className="flex-1 space-y-4">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-bold uppercase tracking-wider">
                                    <MonitorPlay size={14} /> System Setup
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900">Make My Business Live</h3>
                                <p className="text-slate-500 max-w-sm">
                                    Setup your website, configure your AI Voice Agent, and manage your {user?.industry?.replace('_', ' ') || 'business'} model from a single visual builder.
                                </p>
                                <div className="pt-2">
                                    <button className="px-6 py-3 rounded-2xl bg-slate-900 text-white font-bold text-sm shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-colors flex items-center gap-2">
                                        Launch Wizard <ArrowUpRight size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Visual Graphic Placeholder */}
                            <div className="w-full md:w-64 h-48 bg-slate-50 rounded-2xl border border-slate-200 relative overflow-hidden">
                                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-200/50 to-transparent"></div>
                                <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                                    <Building2 size={64} strokeWidth={1} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Stats Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Stat 1 */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                    <Users size={24} />
                                </div>
                                <span className="flex items-center gap-1 text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                    <ArrowUpRight size={16} /> +12%
                                </span>
                            </div>
                            <h4 className="text-slate-500 font-medium mb-1">Total Audience / Leads</h4>
                            <div className="text-3xl font-extrabold text-slate-900">1,248</div>
                        </div>

                        {/* Stat 2 */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                    <Mic size={24} />
                                </div>
                                <span className="flex items-center gap-1 text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                    <ArrowUpRight size={16} /> +5.4%
                                </span>
                            </div>
                            <h4 className="text-slate-500 font-medium mb-1">AI Agent Interactions</h4>
                            <div className="text-3xl font-extrabold text-slate-900">342<span className="text-lg text-slate-400 font-normal ml-1">calls</span></div>
                        </div>
                    </div>
                </div>

                {/* Right Col: Onboarding Tracker & Sidebar widgets */}
                <div className="space-y-6 flex flex-col">
                    {/* Onboarding Checklist */}
                    <div className="bg-[#fff9f0] rounded-3xl p-6 sm:p-8 flex-1 border border-[#f5ead9] shadow-sm relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-100 rounded-full blur-3xl opacity-60"></div>

                        <div className="flex justify-between items-center mb-6 relative">
                            <h3 className="font-bold text-lg text-slate-900">Setup Progress</h3>
                            <span className="text-2xl font-black text-amber-500">40%</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-amber-100/50 rounded-full h-3 mb-8">
                            <div className="bg-amber-400 h-3 rounded-full relative" style={{ width: '40%' }}>
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-4 border-amber-400 rounded-full shadow-sm scale-125"></div>
                            </div>
                        </div>

                        <ul className="space-y-4 relative">
                            <li className="flex items-center gap-4 group cursor-pointer">
                                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-md">
                                    <CheckCircle2 size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-900 line-through opacity-70">Create Account</p>
                                </div>
                            </li>
                            <li className="flex items-center gap-4 group cursor-pointer">
                                <div className="w-8 h-8 rounded-full bg-white border-2 border-amber-400 text-amber-500 flex items-center justify-center shrink-0 shadow-sm relative">
                                    <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                                </div>
                                <div className="flex-1">
                                    <Link to="/dashboard/profile" className="text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors">Complete Profile Details</Link>
                                </div>
                                <span className="text-xs bg-white px-2 py-1 rounded border border-slate-200 font-medium shadow-sm">Required</span>
                            </li>
                            <li className="flex items-center gap-4 group cursor-pointer opacity-50">
                                <div className="w-8 h-8 rounded-full bg-white border-2 border-slate-200 text-slate-200 flex items-center justify-center shrink-0">
                                    <CheckCircle2 size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-900">Connect Domain</p>
                                </div>
                            </li>
                            <li className="flex items-center gap-4 group cursor-pointer opacity-50">
                                <div className="w-8 h-8 rounded-full bg-white border-2 border-slate-200 text-slate-200 flex items-center justify-center shrink-0">
                                    <CheckCircle2 size={16} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-900">Train AI Voice Agent</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>

            </div>
        </div>
    );
}
