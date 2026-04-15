import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageCircle, Share2, Instagram, Facebook, Linkedin,
    Twitter, Bot, Zap, Plus, Settings2, BarChart2, Users,
    ArrowRight, CheckCircle2, AlertCircle
} from 'lucide-react';

export default function SocialManager() {
    const [activeTab, setActiveTab] = useState('overview');

    const tabs = [
        { id: 'overview', name: 'Overview', icon: <BarChart2 size={18} /> },
        { id: 'automations', name: 'AI Automations', icon: <Bot size={18} /> },
        { id: 'accounts', name: 'Connected Accounts', icon: <Share2 size={18} /> },
    ];

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
            {/* Header section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <MessageCircle className="text-indigo-600" size={32} />
                        Social OS
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Manage all your social presence and AI automations in one place.</p>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${activeTab === tab.id
                                    ? 'bg-white text-indigo-600 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                                }`}
                        >
                            {tab.icon}
                            {tab.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div className="bg-white/60 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/20 rounded-3xl p-6 md:p-8 min-h-[600px]">
                <AnimatePresence mode="wait">

                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <motion.div
                            key="overview"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                            className="space-y-8"
                        >
                            {/* Metrics Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <MetricCard title="Total Audience" value="45.2K" change="+12%" icon={<Users size={24} className="text-blue-500" />} />
                                <MetricCard title="Auto-Replies Sent" value="1,284" change="+34%" icon={<Bot size={24} className="text-indigo-500" />} />
                                <MetricCard title="Engagement Rate" value="8.4%" change="+2.1%" icon={<Zap size={24} className="text-amber-500" />} />
                                <MetricCard title="Active Automations" value="5" change="Running" icon={<CheckCircle2 size={24} className="text-green-500" />} isNeutral />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* Recent Activity */}
                                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                                        <Zap size={20} className="text-indigo-500" /> Recent Automation Activity
                                    </h3>
                                    <div className="space-y-4">
                                        <ActivityRow text="Auto-replied to 45 comments on 'Summer Promo' post" platform="instagram" time="2h ago" />
                                        <ActivityRow text="Sent 12 DMs with calendar link to interested leads" platform="linkedin" time="5h ago" />
                                        <ActivityRow text="AI generated 3 new Facebook posts for tomorrow" platform="facebook" time="1 day ago" />
                                    </div>
                                    <button className="w-full mt-6 py-3 text-sm font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors">
                                        View All Logs
                                    </button>
                                </div>

                                {/* Platform Health */}
                                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg shadow-indigo-500/20">
                                    <h3 className="font-bold mb-6 flex items-center gap-2">
                                        <Share2 size={20} /> Connection Status
                                    </h3>
                                    <div className="space-y-4">
                                        <StatusRow platform="Instagram" status="Connected" isGood />
                                        <StatusRow platform="Facebook Page" status="Connected" isGood />
                                        <StatusRow platform="LinkedIn" status="Token Expiring" isWarn />
                                        <StatusRow platform="Twitter / X" status="Not Connected" />
                                    </div>
                                    <button onClick={() => setActiveTab('accounts')} className="w-full mt-8 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                                        Manage Connections <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* AUTOMATIONS TAB */}
                    {activeTab === 'automations' && (
                        <motion.div
                            key="automations"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Automation Flows</h2>
                                    <p className="text-slate-500">Set up AI to handle comments, DMs, and lead routing automatically.</p>
                                </div>
                                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-colors">
                                    <Plus size={18} /> New Automation
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Automation Card 1 */}
                                <AutomationCard
                                    title="Product Link in Bio / DM"
                                    platform="instagram"
                                    trigger="User comments keyword 'LINK' or 'PRICE'"
                                    action="Auto-reply to comment & send DM with checkout link"
                                    isActive={true}
                                />
                                {/* Automation Card 2 */}
                                <AutomationCard
                                    title="AI Support Bot"
                                    platform="facebook"
                                    trigger="User sends a direct message"
                                    action="AI reads context, answers FAQ, or passes to human agent"
                                    isActive={true}
                                />
                                {/* Automation Card 3 */}
                                <AutomationCard
                                    title="LinkedIn Lead Gen"
                                    platform="linkedin"
                                    trigger="User comments on specific post"
                                    action="Send connection request with personalized AI note"
                                    isActive={false}
                                />
                            </div>
                        </motion.div>
                    )}

                    {/* ACCOUNTS TAB */}
                    {activeTab === 'accounts' && (
                        <motion.div
                            key="accounts"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="mb-8">
                                <h2 className="text-2xl font-black text-slate-800">Connected Platforms</h2>
                                <p className="text-slate-500">Link your social media accounts to enable cross-posting and automation.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                                <AccountCard platform="instagram" name="@yourbrand" status="connected" />
                                <AccountCard platform="facebook" name="Your Brand Page" status="connected" />
                                <AccountCard platform="linkedin" name="Connect LinkedIn" status="disconnected" />
                                <AccountCard platform="twitter" name="Connect Twitter / X" status="disconnected" />
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Sub-components to keep the file clean ---

const MetricCard = ({ title, value, change, icon, isNeutral }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
        <div>
            <p className="text-slate-500 text-sm font-semibold mb-1">{title}</p>
            <p className="text-3xl font-black text-slate-800">{value}</p>
            <p className={`text-sm mt-2 font-semibold ${isNeutral ? 'text-slate-500' : change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                {change} this week
            </p>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl">{icon}</div>
    </div>
);

const PlatformIcon = ({ platform, className = "" }) => {
    switch (platform) {
        case 'instagram': return <Instagram className={className} />;
        case 'facebook': return <Facebook className={className} />;
        case 'linkedin': return <Linkedin className={className} />;
        case 'twitter': return <Twitter className={className} />;
        default: return <Share2 className={className} />;
    }
};

const ActivityRow = ({ text, platform, time }) => (
    <div className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors">
        <div className={`p-2 rounded-lg shrink-0 ${platform === 'instagram' ? 'bg-pink-100 text-pink-600' :
                platform === 'facebook' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'
            }`}>
            <PlatformIcon platform={platform} className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-slate-700 text-sm font-medium">{text}</p>
            <p className="text-slate-400 text-xs mt-0.5">{time}</p>
        </div>
    </div>
);

const StatusRow = ({ platform, status, isGood, isWarn }) => (
    <div className="flex items-center justify-between pb-3 border-b border-white/10 last:border-0 last:pb-0">
        <span className="font-medium">{platform}</span>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${isGood ? 'bg-green-400/20 text-green-300' :
                isWarn ? 'bg-amber-400/20 text-amber-300' : 'bg-white/10 text-white/60'
            }`}>
            {status}
        </span>
    </div>
);

const AutomationCard = ({ title, platform, trigger, action, isActive }) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl hover:border-indigo-200 transition-all group">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl inline-flex ${platform === 'instagram' ? 'bg-gradient-to-br from-pink-500 to-orange-400 text-white' :
                    platform === 'facebook' ? 'bg-blue-600 text-white' : 'bg-blue-700 text-white'
                }`}>
                <PlatformIcon platform={platform} className="w-6 h-6" />
            </div>
            {/* Toggle switch mock */}
            <div className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${isActive ? 'bg-indigo-500' : 'bg-slate-200'}`}>
                <div className={`bg-white w-4 h-4 rounded-full shadow-sm transition-transform ${isActive ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </div>
        </div>
        <h3 className="text-lg font-black text-slate-800 mb-4">{title}</h3>

        <div className="space-y-3">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Trigger</span>
                <p className="text-sm font-medium text-slate-700">{trigger}</p>
            </div>
            <div className="flex justify-center -my-2 relative z-10"><Zap size={16} className="text-amber-400 bg-white" /></div>
            <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100/50">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1 block">AI Action</span>
                <p className="text-sm font-medium text-indigo-900">{action}</p>
            </div>
        </div>

        <button className="w-full mt-5 py-2.5 flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors opacity-0 group-hover:opacity-100">
            <Settings2 size={16} /> Edit Flow
        </button>
    </div>
);

const AccountCard = ({ platform, name, status }) => {
    const isConnected = status === 'connected';
    return (
        <div className={`border rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all ${isConnected ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-dashed border-slate-300 hover:border-indigo-300 hover:bg-indigo-50/50'
            }`}>
            <PlatformIcon platform={platform} className={`w-12 h-12 mb-4 ${platform === 'instagram' ? 'text-pink-600' :
                    platform === 'facebook' ? 'text-blue-600' :
                        platform === 'linkedin' ? 'text-blue-700' : 'text-slate-800'
                }`} />
            <h3 className="font-bold text-slate-800 text-lg mb-1">{name}</h3>

            {isConnected ? (
                <>
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 mb-4">
                        <CheckCircle2 size={12} /> Connected
                    </span>
                    <button className="text-sm font-semibold text-slate-500 hover:text-red-500 transition-colors">Disconnect</button>
                </>
            ) : (
                <>
                    <p className="text-slate-500 text-sm mb-4">Not connected yet.</p>
                    <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-md shadow-indigo-500/20 transition-all">
                        Connect Setup
                    </button>
                </>
            )}
        </div>
    );
};
