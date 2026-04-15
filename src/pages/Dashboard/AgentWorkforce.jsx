import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Bot, Briefcase, Plus, PlayCircle, Settings2,
    Search, CheckCircle2, Clock, Activity, Zap, Shield,
    MessageSquare, FileText, BarChart, Loader2, AlertCircle, CheckCircle
} from 'lucide-react';
import api from '../../lib/axios';
import WorkspaceLock from '../../components/Dashboard/WorkspaceLock';

export default function AgentWorkforce() {

    const [activeTab, setActiveTab] = useState('team');
    const [agents, setAgents] = useState([]);
    const [persona, setPersona] = useState({
        id: null,
        agent_name: '',
        tone: 'professional',
        language: 'English',
        system_prompt: '',
        knowledge_base: []
    });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const tabs = [
        { id: 'team', name: 'My Team', icon: <Users size={18} /> },
        { id: 'hire', name: 'Hire Agents', icon: <Briefcase size={18} /> },
        { id: 'kanban', name: 'Task Board', icon: <PlayCircle size={18} /> },
        { id: 'studio', name: 'Agent Studio', icon: <Settings2 size={18} /> },
    ];

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/personas');
            if (res.data.data) {
                setAgents(res.data.data);
                // If we have agents, set the first one as default for studio if none selected
                if (res.data.data.length > 0 && !persona.id) {
                    // setPersona(res.data.data[0]);
                }
            }
        } catch (err) {
            console.error('Failed to fetch agents', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSavePersona = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);
        try {
            await api.post('/personas', persona);
            setMessage({ type: 'success', text: 'AI Agent updated successfully!' });
            fetchAgents();
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to save agent.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleHireAgent = async (type) => {
        setIsLoading(true);
        setMessage(null);
        try {
            const res = await api.post('/hire-agent', { agent_type: type });
            setMessage({ type: 'success', text: `${res.data.agent.agent_name} has joined your workforce!` });
            fetchAgents();
            setActiveTab('team');
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to hire agent. Check your quota.' });
        } finally {
            setIsLoading(false);
        }
    };

    const editAgent = (agent) => {
        setPersona(agent);
        setActiveTab('studio');
    };

    return (
        <WorkspaceLock>
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
                {/* Header section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                            <div className="relative">
                                <Bot className="text-indigo-600" size={32} />
                                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                                </span>
                            </div>
                            AI Workforce
                        </h1>
                        <p className="text-slate-500 mt-2 font-medium">Manage your autonomous AI employees, assign tasks, and monitor progress.</p>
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

                        {/* MY TEAM TAB */}
                        {activeTab === 'team' && (
                            <motion.div
                                key="team"
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="space-y-8"
                            >
                                {/* Metrics Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <MetricCard title="Active Agents" value={agents.length} bg="bg-indigo-50" icon={<Bot size={24} className="text-indigo-600" />} />
                                    <MetricCard title="Tasks Completed Today" value="0" bg="bg-green-50" icon={<CheckCircle2 size={24} className="text-green-600" />} />
                                    <MetricCard title="Human Hours Saved" value="0h" bg="bg-amber-50" icon={<Clock size={24} className="text-amber-600" />} />
                                </div>

                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-black text-slate-800">Your AI Employees</h2>
                                    <button onClick={() => setActiveTab('hire')} className="text-sm font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-colors">
                                        + Hire Agent
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {agents.length > 0 ? (
                                        agents.map(agent => (
                                            <AgentCard
                                                key={agent.id}
                                                name={agent.agent_name} title={agent.business_type || 'Specialized Agent'}
                                                status="Active" avatar="🤖"
                                                task={`Handling ${agent.tone} communications`}
                                                color="indigo"
                                                onEdit={() => editAgent(agent)}
                                            />
                                        ))
                                    ) : (
                                        <div className="col-span-full py-12 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                                            <Bot size={48} className="mx-auto text-slate-300 mb-4" />
                                            <h3 className="text-lg font-bold text-slate-400">No agents deployed yet</h3>
                                            <button onClick={() => setActiveTab('studio')} className="mt-4 text-indigo-600 font-black text-sm uppercase tracking-widest">Go to Studio →</button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {/* HIRE AGENT TAB */}
                        {activeTab === 'hire' && (
                            <motion.div
                                key="hire"
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="space-y-6"
                            >
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-800">Agent Marketplace</h2>
                                        <p className="text-slate-500">Add specialized AI personas to your team instantly.</p>
                                    </div>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input type="text" placeholder="Search skills..." className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    <HireCard
                                        name="Alex" role="Outbound Calling Agent" avatar="📞" color="emerald"
                                        description="Makes high-conversion outbound voice calls, handles objections, and schedules meetings."
                                        skills={['Voice AI', 'Calendar Sync', 'CRM Lead Update']}
                                        onHire={() => handleHireAgent('calling')}
                                    />
                                    <HireCard
                                        name="ReplyBot" role="24/7 Auto Reply Agent" avatar="⚡" color="sky"
                                        description="Instantly responds to inbound customer queries across WhatsApp and Web Chat."
                                        skills={['Instant Response', 'Product Knowledge', 'Sentiment Analysis']}
                                        onHire={() => handleHireAgent('auto_reply')}
                                    />
                                    <HireCard
                                        name="EntryPro" role="Lead Entry Manager" avatar="📥" color="indigo"
                                        description="Captures, qualifies, and segments inbound leads into the CRM automatically."
                                        skills={['Lead Scoring', 'Field Mapping', 'Deduplication']}
                                        onHire={() => handleHireAgent('entry_manager')}
                                    />
                                    <HireCard
                                        name="DataWizard" role="CRM Data Manager" avatar="🧹" color="amber"
                                        description="Cleans up your database, enriches lead data, and finds missing contact info."
                                        skills={['Data Enrichment', 'Cleanup', 'Export/Import']}
                                        onHire={() => handleHireAgent('data_manager')}
                                    />
                                    <HireCard
                                        name="SocialGuru" role="Social Media Agent" avatar="📱" color="rose"
                                        description="Manages engagement, replies to comments, and monitors social trends for your brand."
                                        skills={['Trend Analysis', 'Engagement', 'Auto-scheduling']}
                                        onHire={() => handleHireAgent('social_media')}
                                    />
                                    <HireCard
                                        name="Finly" role="Financial Advisor AI" avatar="💰" color="blue"
                                        description="Analyzes revenue reports, provides financial insights, and monitors cashflow patterns."
                                        skills={['Revenue Analysis', 'Cashflow Forecasting', 'Stripe Sync']}
                                        onHire={() => handleHireAgent('financial_advisor')}
                                    />
                                </div>
                            </motion.div>
                        )}

                        {/* TASK BOARD (KANBAN) TAB */}
                        {activeTab === 'kanban' && (
                            <motion.div
                                key="kanban"
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="h-full flex flex-col"
                            >
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-800">Agency Task Board</h2>
                                        <p className="text-slate-500">Drag and drop tasks into your agents' queues.</p>
                                    </div>
                                    <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md hover:bg-slate-800">
                                        <Plus size={18} /> New Task
                                    </button>
                                </div>

                                {/* Kanban Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4 overflow-x-auto min-h-[500px]">
                                    {/* Column 1 */}
                                    <KanbanColumn agent="Sarah (Support)" avatar="👩‍💻" color="pink">
                                        <TaskCard title="Resolve Ticket #8392" priority="High" time="10 mins ago" />
                                        <TaskCard title="Draft Refund Policy update" priority="Low" time="1 hr ago" />
                                    </KanbanColumn>

                                    {/* Column 2 */}
                                    <KanbanColumn agent="Maya (Social Media)" avatar="👩‍🎤" color="purple" isWorking>
                                        <TaskCard title="Write 5 IG Captions" priority="Medium" time="Working..." isActive />
                                        <TaskCard title="Reply to comments on latest post" priority="High" time="Queued" />
                                        <TaskCard title="Search TikTok for trending audio" priority="Low" time="Queued" />
                                    </KanbanColumn>

                                    {/* Column 3 */}
                                    <KanbanColumn agent="System-1 (Code)" avatar="🤖" color="slate">
                                        <TaskCard title="Review user authentication PR" priority="High" time="Completed" isDone />
                                        <TaskCard title="Optimize database queries" priority="Medium" time="Completed" isDone />
                                    </KanbanColumn>
                                </div>
                            </motion.div>
                        )}

                        {/* AGENT STUDIO TAB */}
                        {activeTab === 'studio' && (
                            <motion.div
                                key="studio"
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                            >
                                <div className="mb-8 flex justify-between items-start">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                                            <Settings2 className="text-indigo-600" /> Agent Studio
                                        </h2>
                                        <p className="text-slate-500">Build a custom AI employee from scratch.</p>
                                    </div>
                                    {message && (
                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                                            className={`px-4 py-2 rounded-xl border flex items-center gap-2 font-bold text-sm ${message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'
                                                }`}
                                        >
                                            {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                                            {message.text}
                                        </motion.div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-2">
                                        <form onSubmit={handleSavePersona} className="space-y-6 text-left">
                                            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                <h3 className="font-bold text-slate-800 mb-4">Identity & Role</h3>
                                                <div className="space-y-4">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Agent Name</label>
                                                            <input
                                                                type="text"
                                                                required
                                                                value={persona.agent_name}
                                                                onChange={e => setPersona({ ...persona, agent_name: e.target.value })}
                                                                placeholder="e.g. Jarvis"
                                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 font-bold"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Tone of Voice</label>
                                                            <select
                                                                value={persona.tone}
                                                                onChange={e => setPersona({ ...persona, tone: e.target.value })}
                                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 font-bold appearance-none"
                                                            >
                                                                <option value="professional">Professional</option>
                                                                <option value="friendly">Friendly</option>
                                                                <option value="casual">Casual</option>
                                                                <option value="formal">Formal</option>
                                                                <option value="humorous">Humorous</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">System Prompt (The Brain)</label>
                                                        <textarea
                                                            rows="6"
                                                            required
                                                            value={persona.system_prompt}
                                                            onChange={e => setPersona({ ...persona, system_prompt: e.target.value })}
                                                            placeholder="You are an expert researcher. Your job is to..."
                                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 resize-none font-medium text-sm leading-relaxed"
                                                        ></textarea>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                                    <Zap className="text-amber-500" size={18} /> Tools & Access
                                                </h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <ToolCheckbox icon={<Search size={16} />} title="Web Browsing" description="Agent can search the internet." defaultChecked />
                                                    <ToolCheckbox icon={<MessageSquare size={16} />} title="WhatsApp Write" description="Agent can send messages." defaultChecked />
                                                    <ToolCheckbox icon={<FileText size={16} />} title="Read Documents" description="Agent can read PDF/Docs." />
                                                    <ToolCheckbox icon={<Shield size={16} />} title="CRM Write" description="Agent can modify the database." />
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isLoading}
                                                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-black text-lg shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2"
                                            >
                                                {isLoading ? <Loader2 className="animate-spin" size={24} /> : 'Deploy / Update Agent'}
                                            </button>
                                        </form>
                                    </div>

                                    {/* Preview Pane */}
                                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 h-fit sticky top-6 text-center">
                                        <h3 className="font-bold text-slate-400 text-xs tracking-wider uppercase mb-6">Live Preview</h3>
                                        <div className="w-24 h-24 bg-white text-indigo-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 border-4 border-slate-100 shadow-xl relative">
                                            🤖
                                            <span className="absolute -bottom-1 -right-1 flex h-6 w-6">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-6 w-6 bg-indigo-500 border-2 border-white"></span>
                                            </span>
                                        </div>
                                        <h4 className="text-xl font-black text-slate-800">{persona.agent_name || 'New Agent'}</h4>
                                        <p className="text-sm font-bold text-indigo-600 mt-1 capitalize">{persona.tone} Tone</p>

                                        <div className="mt-8 space-y-3 bg-white p-4 rounded-xl border border-slate-200">
                                            <div className="flex gap-2">
                                                <div className="w-6 h-6 rounded-full bg-slate-100"></div>
                                                <div className="flex-1 space-y-1.5 pt-1">
                                                    <div className="h-2 bg-slate-100 rounded-full w-full"></div>
                                                    <div className="h-2 bg-slate-100 rounded-full w-5/6"></div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 justify-end">
                                                <div className="flex-1 space-y-1.5 pt-1">
                                                    <div className="h-2 bg-indigo-50 rounded-full w-3/4 ml-auto"></div>
                                                </div>
                                                <div className="w-6 h-6 rounded-full bg-indigo-100"></div>
                                            </div>
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-widest">Training Active</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </WorkspaceLock>
    );
}

// --- Sub-components ---

const MetricCard = ({ title, value, bg, icon }) => (
    <div className={`${bg} border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm`}>
        <div className="p-3 bg-white rounded-xl shadow-sm">{icon}</div>
        <div>
            <p className="text-3xl font-black text-slate-800">{value}</p>
            <p className="text-sm font-semibold text-slate-600">{title}</p>
        </div>
    </div>
);

const getColorClasses = (color) => {
    const colors = {
        pink: 'bg-pink-100 text-pink-600 border-pink-200',
        blue: 'bg-blue-100 text-blue-600 border-blue-200',
        purple: 'bg-purple-100 text-purple-600 border-purple-200',
        slate: 'bg-slate-100 text-slate-600 border-slate-200',
        green: 'bg-green-100 text-green-600 border-green-200',
        amber: 'bg-amber-100 text-amber-600 border-amber-200',
        rose: 'bg-rose-100 text-rose-600 border-rose-200',
        emerald: 'bg-emerald-100 text-emerald-600 border-emerald-200',
        sky: 'bg-sky-100 text-sky-600 border-sky-200'
    };
    return colors[color] || colors.slate;
};

const AgentCard = ({ name, title, status, avatar, task, color, onEdit }) => {
    const isWorking = status === 'Working' || status === 'Thinking...';
    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-xl transition-all group flex flex-col relative overflow-hidden">
            {isWorking && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 animate-pulse"></div>}

            <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border ${getColorClasses(color)}`}>
                    {avatar}
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 ${isWorking ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isWorking ? 'bg-indigo-500 animate-ping' : 'bg-slate-400'}`}></span>
                    {status}
                </span>
            </div>

            <h3 className="font-bold text-slate-900 text-lg">{name}</h3>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">{title}</p>

            <div className="mt-auto bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-600 leading-relaxed font-medium line-clamp-2">
                    <span className="font-bold text-slate-800">Current Task:</span> {task}
                </p>
            </div>

            <button
                onClick={onEdit}
                className="w-full mt-3 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl text-sm font-bold shadow-md shadow-indigo-100 transition-colors"
            >
                Edit Persona
            </button>
            <button className="w-full mt-2 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-sm font-bold text-slate-600 transition-colors">
                Assign Task
            </button>
        </div>
    );
};

const HireCard = ({ name, role, avatar, color, description, skills, onHire }) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-shadow flex flex-col">
        <div className="flex items-center gap-4 mb-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl border-2 ${getColorClasses(color)}`}>
                {avatar}
            </div>
            <div>
                <h3 className="font-black text-xl text-slate-900">{name}</h3>
                <p className="text-sm font-bold text-slate-500">{role}</p>
            </div>
        </div>
        <p className="text-sm text-slate-600 mb-6 flex-1">{description}</p>
        <div className="flex flex-wrap gap-2 mb-6">
            {skills.map(skill => (
                <span key={skill} className="bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide">
                    {skill}
                </span>
            ))}
        </div>
        <button
            onClick={onHire}
            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-colors"
        >
            Hire {name}
        </button>
    </div>
);

const KanbanColumn = ({ agent, avatar, color, isWorking, children }) => (
    <div className="bg-slate-50/50 border border-slate-200 rounded-2xl p-4 flex flex-col h-full">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm border ${getColorClasses(color)}`}>{avatar}</div>
                <h3 className="font-bold text-slate-800">{agent}</h3>
            </div>
            {isWorking && <Activity size={16} className="text-indigo-500 animate-pulse" />}
        </div>
        <div className="flex-1 space-y-3">
            {children}
        </div>
        <button className="w-full mt-4 py-2 border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-xl text-sm font-bold text-slate-500 transition-all flex items-center justify-center gap-1">
            <Plus size={16} /> Add Task
        </button>
    </div>
);

const TaskCard = ({ title, priority, time, isActive, isDone }) => (
    <div className={`bg-white p-4 rounded-xl shadow-sm border ${isActive ? 'border-indigo-400 shadow-indigo-100' : 'border-slate-200'}`}>
        <div className="flex justify-between items-start mb-2">
            <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md ${priority === 'High' ? 'bg-red-100 text-red-700' :
                priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                }`}>
                {priority}
            </span>
            {isDone && <CheckCircle2 size={14} className="text-green-500" />}
        </div>
        <p className={`text-sm font-bold ${isDone ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{title}</p>
        <p className={`text-xs mt-3 flex items-center gap-1 ${isActive ? 'text-indigo-600 font-bold animate-pulse' : 'text-slate-400 font-medium'}`}>
            {isActive && <Activity size={12} />} {time}
        </p>
    </div>
);

const ToolCheckbox = ({ icon, title, description, defaultChecked }) => (
    <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
        <div className="mt-0.5">
            <input type="checkbox" defaultChecked={defaultChecked} className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500" />
        </div>
        <div>
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
                <span className="text-slate-400">{icon}</span> {title}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
    </label>
);
