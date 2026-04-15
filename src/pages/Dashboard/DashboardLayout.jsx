import React, { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../../store';
import {
    LayoutDashboard,
    User,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    Search,
    Globe,
    ShoppingBag,
    MessageCircle,
    Briefcase,
    Mail,
    Bot,
    Database,
    Network,
    Users
} from 'lucide-react';
import Overview from './Overview';
import Profile from './Profile';
import AppBuilder from './AppBuilder';
import Marketplace from './Marketplace';
import AppCustomizer from './AppCustomizer';
import SocialManager from './SocialManager';
import EmailMarketing from './EmailMarketing';
import AgentWorkforce from './AgentWorkforce';
import CRMBuilder from './CRMBuilder';
import WorkforceBuilder from './WorkforceBuilder';
import WhatsAppManager from './WhatsAppManager';
import WhatsAppChatHub from './WhatsAppChatHub';
import WhatsAppAutomation from './WhatsAppAutomation';
import WhatsAppSetup from './WhatsAppSetup';
import LeadManager from './LeadManager';

export default function DashboardLayout() {
    const { user, logout } = useStore();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'My Profile', path: '/dashboard/profile', icon: <User size={20} /> },
        { name: 'My Website', path: '/dashboard/website', icon: <Globe size={20} /> },
        { name: 'Lead Manager', path: '/dashboard/leads', icon: <Users size={20} /> },
        { name: 'CRM Studio', path: '/dashboard/crm-builder', icon: <Database size={20} /> },
        { name: 'Workforce Builder', path: '/dashboard/workforce', icon: <Network size={20} /> },
        { name: 'WhatsApp Hub', path: '/dashboard/whatsapp-hub', icon: <MessageCircle size={20} /> },
        { name: 'WA Automation', path: '/dashboard/whatsapp-automation', icon: <Bot size={20} /> },
        { name: 'WA Setup', path: '/dashboard/whatsapp', icon: <Settings size={20} /> },
        { name: 'AI Lab', path: '/dashboard/agents', icon: <Bot size={20} /> },
        { name: 'Social OS', path: '/dashboard/social', icon: <MessageCircle size={20} /> },
        { name: 'Email OS', path: '/dashboard/email', icon: <Mail size={20} /> },
        { name: 'Marketplace', path: '/dashboard/marketplace', icon: <ShoppingBag size={20} /> },
        { name: 'Business Hub', path: '/dashboard/business', icon: <Briefcase size={20} /> },
        { name: 'Settings', path: '/dashboard/settings', icon: <Settings size={20} /> },
    ];

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex overflow-hidden">

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{ width: sidebarOpen ? 260 : 80 }}
                className="bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-20 shrink-0 shadow-sm"
            >
                {/* Logo Area */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-accent to-brand-purple flex items-center justify-center font-bold text-white shrink-0 shadow-md shadow-brand-purple/20">
                            IX
                        </div>
                        {sidebarOpen && (
                            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-bold text-lg tracking-tight whitespace-nowrap">
                                Business OS
                            </motion.span>
                        )}
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group ${isActive
                                    ? 'bg-primary-50 text-primary-700 font-semibold'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                title={!sidebarOpen ? item.name : ""}
                            >
                                <div className={`${isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
                                    {item.icon}
                                </div>
                                {sidebarOpen && <span className="whitespace-nowrap">{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom User Area */}
                <div className="p-4 border-t border-slate-100">
                    <button
                        onClick={logout}
                        className="flex items-center gap-4 px-4 py-3 w-full rounded-2xl text-red-500 hover:bg-red-50 font-medium transition-colors"
                        title={!sidebarOpen ? "Logout" : ""}
                    >
                        <LogOut size={20} />
                        {sidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </motion.aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#FAFBFF]">

                {/* Topbar */}
                <header className="h-20 bg-white/60 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-8 sticky top-0 z-10 shrink-0">
                    <div className="flex items-center gap-4">
                        <button onClick={toggleSidebar} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                            <Menu size={24} />
                        </button>

                        {/* Search Bar */}
                        <div className="relative hidden md:block">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search everything..."
                                className="pl-11 pr-4 py-2.5 bg-slate-100/50 border border-transparent focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-100 rounded-2xl w-80 text-sm transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-5">
                        <button className="relative p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>

                        <div className="h-8 w-px bg-slate-200"></div>

                        <Link to="/dashboard/profile" className="flex items-center gap-3 hover:bg-slate-50 p-1.5 rounded-full pr-4 transition-colors">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shadow-sm">
                                {getInitials(user?.name)}
                            </div>
                            <div className="hidden md:block text-left">
                                <div className="text-sm font-bold text-slate-900 leading-tight">{user?.name}</div>
                                <div className="text-xs text-slate-500 capitalize">{user?.industry?.replace('_', ' ') || 'Member'}</div>
                            </div>
                        </Link>
                    </div>
                </header>

                {/* Page Content (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    <Routes>
                        <Route path="/" element={<Overview />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/website" element={<AppBuilder />} />
                        <Route path="/leads" element={<LeadManager />} />
                        <Route path="/crm-builder" element={<CRMBuilder />} />
                        <Route path="/workforce" element={<WorkforceBuilder />} />
                        <Route path="/whatsapp" element={<WhatsAppSetup />} />
                        <Route path="/whatsapp-hub" element={<WhatsAppChatHub />} />
                        <Route path="/whatsapp-automation" element={<WhatsAppAutomation />} />
                        <Route path="/agents" element={<AgentWorkforce />} />
                        <Route path="/social" element={<SocialManager />} />
                        <Route path="/email" element={<EmailMarketing />} />
                        <Route path="/marketplace" element={<Marketplace />} />
                        <Route path="/apps/:id/customize" element={<AppCustomizer />} />
                        <Route path="*" element={<Overview />} />
                    </Routes>
                </div>
            </main>
        </div>
    );
}
