import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail, Send, Users, Activity, BarChart2, Plus,
    MoreHorizontal, Filter, PlayCircle, Clock, CheckCircle2,
    LayoutTemplate, ArrowRight, MousePointerClick, Zap
} from 'lucide-react';

export default function EmailMarketing() {
    const [activeTab, setActiveTab] = useState('campaigns');

    const tabs = [
        { id: 'campaigns', name: 'Campaigns', icon: <Send size={18} /> },
        { id: 'automations', name: 'Flows (Automations)', icon: <Zap size={18} /> },
        { id: 'audiences', name: 'Audiences', icon: <Users size={18} /> },
        { id: 'templates', name: 'Templates', icon: <LayoutTemplate size={18} /> },
    ];

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
            {/* Header section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Mail className="text-indigo-600" size={32} />
                        Email OS
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Manage broadcasts, automated flows, and your entire subscriber base.</p>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 overflow-x-auto max-w-full">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap ${activeTab === tab.id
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

                    {/* CAMPAIGNS TAB */}
                    {activeTab === 'campaigns' && (
                        <motion.div
                            key="campaigns"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                            className="space-y-8"
                        >
                            {/* Metrics Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <MetricCard title="Total Subscribers" value="28.4K" change="+840" icon={<Users size={24} className="text-blue-500" />} />
                                <MetricCard title="Avg. Open Rate" value="42.8%" change="+3.2%" icon={<Activity size={24} className="text-indigo-500" />} />
                                <MetricCard title="Avg. Click Rate" value="6.4%" change="+1.1%" icon={<MousePointerClick size={24} className="text-amber-500" />} />
                                <MetricCard title="Email Revenue (30d)" value="$12,450" change="+$1,200" icon={<BarChart2 size={24} className="text-green-500" />} />
                            </div>

                            {/* Campaigns List */}
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                    <h3 className="font-bold text-slate-800 text-lg">Recent Campaigns</h3>
                                    <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm">
                                        <Plus size={16} /> Create Campaign
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 font-bold">
                                                <th className="p-4 pl-6">Campaign Info</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Sent To</th>
                                                <th className="p-4">Performance</th>
                                                <th className="p-4">Revenue</th>
                                                <th className="p-4"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            <CampaignRow
                                                name="Summer Sale Announcement"
                                                subject="🔥 Get 40% off the Summer Collection!"
                                                status="Sent"
                                                date="Yesterday, 10:00 AM"
                                                sent="28,400"
                                                opens="45.2%"
                                                clicks="8.1%"
                                                revenue="$4,250"
                                            />
                                            <CampaignRow
                                                name="Product Update v2.0"
                                                subject="Big updates are here! See what's new."
                                                status="Scheduled"
                                                date="Tomorrow, 09:00 AM"
                                                sent="-"
                                                opens="-"
                                                clicks="-"
                                                revenue="-"
                                            />
                                            <CampaignRow
                                                name="VIP Early Access"
                                                subject="Shh... you're getting in early! 🤫"
                                                status="Draft"
                                                date="Last edited 3 days ago"
                                                sent="-"
                                                opens="-"
                                                clicks="-"
                                                revenue="-"
                                            />
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* AUTOMATIONS (FLOWS) TAB */}
                    {activeTab === 'automations' && (
                        <motion.div
                            key="automations"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Automated Flows</h2>
                                    <p className="text-slate-500">Visual journeys that trigger based on customer behavior.</p>
                                </div>
                                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-colors">
                                    <Plus size={18} /> Build New Flow
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* Flow List / Sidebar */}
                                <div className="lg:col-span-1 space-y-3">
                                    <FlowCard title="Welcome Series" trigger="User Subscribes" status="Active" stats="3 emails • $2,400 gen." active />
                                    <FlowCard title="Abandoned Cart Recovery" trigger="Checkout Abandoned" status="Active" stats="2 emails • $8,120 gen." />
                                    <FlowCard title="Post-Purchase Thank You" trigger="Order Completed" status="Paused" stats="1 email • $0 gen." />
                                    <FlowCard title="Winback Series (30 days)" trigger="No activity 30 days" status="Draft" stats="Not running" />
                                </div>

                                {/* Flow Builder Visualizer Mockup */}
                                <div className="lg:col-span-2 bg-slate-50 rounded-3xl border border-slate-200 p-8 relative overflow-hidden flex flex-col items-center">
                                    {/* Grid background */}
                                    <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)", backgroundSize: "20px 20px" }}></div>

                                    <div className="relative z-10 w-full max-w-sm space-y-6">
                                        <div className="bg-white border-2 border-indigo-200 rounded-xl p-4 shadow-md text-center">
                                            <div className="bg-indigo-100 text-indigo-600 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2"><PlayCircle size={20} /></div>
                                            <h4 className="font-bold text-slate-800">Trigger: Added to List</h4>
                                            <p className="text-xs text-slate-500">List: Master Newsletter</p>
                                        </div>

                                        <div className="w-0.5 h-8 bg-slate-300 mx-auto"></div>

                                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-center flex items-center gap-3">
                                            <div className="bg-slate-100 text-slate-600 p-2 rounded-lg shrink-0"><Clock size={16} /></div>
                                            <div className="text-left">
                                                <h4 className="font-bold text-slate-800 text-sm">Time Delay</h4>
                                                <p className="text-xs text-slate-500">Wait 15 minutes</p>
                                            </div>
                                        </div>

                                        <div className="w-0.5 h-8 bg-slate-300 mx-auto"></div>

                                        <div className="bg-white border border-green-200 rounded-xl p-4 shadow-sm text-center flex items-center gap-3 relative group cursor-pointer hover:border-green-400">
                                            <div className="bg-green-100 text-green-600 p-2 rounded-lg shrink-0"><Send size={16} /></div>
                                            <div className="text-left w-full">
                                                <h4 className="font-bold text-slate-800 text-sm">Send Email #1</h4>
                                                <p className="text-xs text-slate-500 truncate w-40">"Welcome to the club!"</p>
                                            </div>
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">Edit</button>
                                            </div>
                                        </div>

                                        <div className="w-0.5 h-8 bg-slate-300 mx-auto"></div>

                                        <button className="mx-auto block bg-white border border-dashed border-slate-300 hover:border-indigo-400 hover:text-indigo-600 text-slate-500 rounded-full p-2.5 transition-colors shadow-sm text-xs font-bold flex items-center gap-1">
                                            <Plus size={14} /> Add Step
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* AUDIENCES TAB */}
                    {activeTab === 'audiences' && (
                        <motion.div
                            key="audiences"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-2xl font-black text-slate-800">Subscriber Management</h2>
                                <div className="flex gap-2">
                                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-50 flex items-center gap-2">
                                        <Filter size={16} /> View Segments
                                    </button>
                                    <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700">
                                        Import Contacts
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <ListCard name="Master Newsletter" count="28,400" growth="+2.4%" />
                                <ListCard name="VIP Customers" count="1,240" growth="+12%" />
                                <ListCard name="Churned Users" count="850" growth="-1.4%" isBad />
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
                                <Users size={48} className="mx-auto text-slate-300 mb-4" />
                                <h3 className="text-xl font-bold text-slate-800 mb-2">People Directory Ready</h3>
                                <p className="text-slate-500 max-w-md mx-auto">This section will show a detailed CRM table of all your subscribers, their tags, and engagement history.</p>
                            </div>
                        </motion.div>
                    )}

                    {/* TEMPLATES TAB */}
                    {activeTab === 'templates' && (
                        <motion.div
                            key="templates"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Email Templates</h2>
                                    <p className="text-slate-500">Pick a starting point or build your own custom HTML designs.</p>
                                </div>
                                <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md">
                                    <Plus size={18} /> New Template
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="group border border-slate-200 rounded-2xl overflow-hidden bg-white hover:border-indigo-300 hover:shadow-xl transition-all">
                                        <div className="h-48 bg-slate-100 flex items-center justify-center relative">
                                            <LayoutTemplate size={40} className="text-slate-300" />
                                            <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="bg-white text-slate-900 font-bold px-4 py-2 rounded-lg text-sm">Use Template</button>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-bold text-slate-800">Newsletter Theme {i}</h3>
                                            <p className="text-xs text-slate-500 mt-1">Last edited 2 weeks ago</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Sub-components ---

const MetricCard = ({ title, value, change, icon }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
        <div>
            <p className="text-slate-500 text-sm font-semibold mb-1">{title}</p>
            <p className="text-3xl font-black text-slate-800">{value}</p>
            <p className={`text-sm mt-2 font-semibold ${change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                {change} this month
            </p>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl">{icon}</div>
    </div>
);

const CampaignRow = ({ name, subject, status, date, sent, opens, clicks, revenue }) => {
    const isSent = status === 'Sent';
    const isScheduled = status === 'Scheduled';
    return (
        <tr className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
            <td className="p-4 pl-6">
                <p className="font-bold text-slate-800">{name}</p>
                <p className="text-xs text-slate-500 truncate w-64">{subject}</p>
            </td>
            <td className="p-4">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isSent ? 'bg-green-100 text-green-700' :
                        isScheduled ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                    {status}
                </span>
                <p className="text-xs text-slate-400 mt-1.5 font-medium">{date}</p>
            </td>
            <td className="p-4 font-medium text-slate-700">{sent}</td>
            <td className="p-4">
                {isSent ? (
                    <div>
                        <p className="text-sm font-bold text-slate-800">{opens} <span className="font-normal text-xs text-slate-400 font-mono pl-1">Open</span></p>
                        <p className="text-sm font-bold text-slate-800 mt-0.5">{clicks} <span className="font-normal text-xs text-slate-400 font-mono pl-1">Click</span></p>
                    </div>
                ) : <span className="text-slate-400">-</span>}
            </td>
            <td className="p-4 font-bold text-green-600">{revenue}</td>
            <td className="p-4 text-right">
                <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"><MoreHorizontal size={18} /></button>
            </td>
        </tr>
    );
};

const FlowCard = ({ title, trigger, status, stats, active }) => (
    <div className={`p-4 rounded-xl border flex flex-col gap-2 cursor-pointer transition-all ${active ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-white border-slate-200 hover:border-indigo-300'
        }`}>
        <div className="flex justify-between items-start">
            <h4 className={`font-bold ${active ? 'text-indigo-900' : 'text-slate-800'}`}>{title}</h4>
            <span className={`w-2 h-2 rounded-full mt-1.5 ${status === 'Active' ? 'bg-green-400' : status === 'Paused' ? 'bg-amber-400' : 'bg-slate-300'}`}></span>
        </div>
        <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">{trigger}</p>
        <div className="text-xs bg-white/60 p-1.5 rounded-lg border border-slate-100/50 mt-1">{stats}</div>
    </div>
);

const ListCard = ({ name, count, growth, isBad }) => (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800">{name}</h3>
            <Users size={16} className="text-slate-400" />
        </div>
        <div className="flex items-baseline gap-3">
            <p className="text-2xl font-black text-slate-900">{count}</p>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isBad ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                {growth}
            </span>
        </div>
    </div>
);
