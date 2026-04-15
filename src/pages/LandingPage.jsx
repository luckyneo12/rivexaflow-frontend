import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import HeroGraphics from '../components/animations/HeroGraphics';
import { useStore } from '../store';

export default function LandingPage() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user, token, logout } = useStore();
    const isAuthenticated = !!(user && token);

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    return (
        <div className="min-h-screen bg-mesh text-slate-900 font-sans selection:bg-primary-100 selection:text-primary-600 relative overflow-hidden">
            {/* Soft background glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-primary-500/10 blur-[100px] rounded-full pointer-events-none" />

            {/* Ultra Glassy Top Navigation */}
            <nav className="fixed w-full top-0 z-50 bg-white/40 backdrop-blur-2xl border-b border-white/50 shadow-sm supports-[backdrop-filter]:bg-white/20">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-accent to-brand-purple flex items-center justify-center font-bold text-white shadow-premium">
                            IX
                        </div>
                        <span className="font-extrabold text-xl tracking-tight">IXON</span>
                    </div>

                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors tracking-wide">Features</a>
                        <a href="#solutions" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors tracking-wide">Solutions</a>
                        <a href="#modules" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors tracking-wide">Modules</a>
                    </div>

                    {/* Desktop CTA */}
                    <div className="hidden md:flex items-center gap-5">
                        {isAuthenticated ? (
                            <div className="flex items-center gap-4">
                                <Link to="/dashboard" className="text-sm font-bold text-slate-600 hover:text-primary-600 transition-colors">Dashboard</Link>
                                <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary-400 to-brand-purple flex items-center justify-center text-white font-bold shadow-sm overflow-hidden">
                                        {user?.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : getInitials(user?.name)}
                                    </div>
                                    <button onClick={logout} className="text-sm font-semibold text-slate-500 hover:text-red-500 transition-colors">Logout</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-primary-600 transition-colors">Sign In</Link>
                                <Link to="/login" className="text-sm font-bold bg-slate-900 text-white px-6 py-2.5 rounded-full hover:bg-slate-800 transition-all shadow-premium hover:shadow-premium-hover hover:-translate-y-0.5">
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Hamburger Button */}
                    <button
                        className="md:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors focus:outline-none"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Dropdown (Framer Motion) */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="fixed top-24 left-4 right-4 z-40 md:hidden glass-card p-6 flex flex-col gap-6"
                    >
                        <div className="flex flex-col gap-4 text-center">
                            <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-bold text-slate-700 hover:text-primary-600">Features</a>
                            <div className="w-8 h-[1px] bg-slate-200 mx-auto"></div>
                            <a href="#solutions" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-bold text-slate-700 hover:text-primary-600">Solutions</a>
                            <div className="w-8 h-[1px] bg-slate-200 mx-auto"></div>
                            <a href="#modules" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-bold text-slate-700 hover:text-primary-600">Modules</a>
                        </div>
                        <div className="flex flex-col gap-3 mt-4">
                            {isAuthenticated ? (
                                <>
                                    <div className="flex items-center gap-4 mb-2 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-400 to-brand-purple flex items-center justify-center text-white font-bold shadow-sm shrink-0 overflow-hidden">
                                            {user?.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : getInitials(user?.name)}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-800">{user?.name}</span>
                                            <span className="text-xs text-slate-500">{user?.email}</span>
                                        </div>
                                    </div>
                                    <Link to="/dashboard" className="w-full py-3.5 text-center font-bold text-white bg-primary-600 rounded-xl shadow-premium">
                                        Go to Dashboard
                                    </Link>
                                    <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="w-full py-3.5 text-center font-bold text-red-500 bg-red-50 rounded-xl border border-red-100">
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="w-full py-3.5 text-center font-bold text-slate-700 bg-slate-100 rounded-xl border border-slate-200">
                                        Sign In
                                    </Link>
                                    <Link to="/login" className="w-full py-3.5 text-center font-bold text-white bg-primary-600 rounded-xl shadow-premium">
                                        Get Started Free
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hero Section */}
            <main className="pt-36 pb-24 px-6 max-w-7xl mx-auto relative cursor-default">
                <div className="grid lg:grid-cols-2 gap-12 items-center">

                    {/* Text Column */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="max-w-2xl relative z-10"
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50/80 backdrop-blur-sm border border-primary-100/50 text-primary-600 text-sm font-bold mb-8 shadow-sm">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                            </span>
                            IXON AI Engine v2.0 Live
                        </div>

                        <h1 className="text-5xl lg:text-[4.5rem] font-extrabold tracking-tight text-slate-900 leading-[1.05] mb-6">
                            The intelligent <br />
                            <span className="text-gradient">Business OS</span> for <br />
                            modern providers.
                        </h1>

                        <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-xl leading-relaxed font-medium">
                            Easily manage your gym, car service, or startup. Auto-deploy customizable dashboards and connect intelligent AI agents to handle customer flow instantly.
                        </p>

                        <div className="flex items-center gap-4 flex-col sm:flex-row">
                            <Link to={isAuthenticated ? "/dashboard" : "/login"} className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-premium hover:shadow-premium-hover hover:-translate-y-1 text-center text-lg">
                                {isAuthenticated ? "Open Dashboard" : "Get Started"}
                            </Link>
                            <a href="#docs" className="w-full sm:w-auto px-8 py-4 bg-white/60 backdrop-blur-sm text-slate-700 border border-slate-200/60 rounded-2xl font-bold hover:bg-white transition-all shadow-sm text-center text-lg">
                                Explore Modules
                            </a>
                        </div>
                    </motion.div>

                    {/* Graphic/Animation Column */}
                    <div className="relative h-[400px] lg:h-[600px] w-full flex items-center justify-center">
                        <HeroGraphics />
                    </div>

                </div>

                {/* Trusted By / Integration Logos */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="mt-24 pt-10 border-t border-slate-200/60"
                >
                    <p className="text-center text-sm font-bold text-slate-400 mb-8 tracking-widest uppercase">
                        Powering modules integrated with
                    </p>
                    <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        {['Ollama AI', 'WhatsApp', 'Twilio', 'Stripe', 'Linear'].map((brand, i) => (
                            <div key={i} className="text-xl font-bold text-slate-400 tracking-tighter flex items-center gap-2">
                                <div className="w-6 h-6 rounded bg-slate-300"></div> {brand}
                            </div>
                        ))}
                    </div>
                </motion.div>
            </main>
        </div>
    );
}
