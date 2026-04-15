import React from 'react';
import { motion } from 'framer-motion';
import { Building2, ArrowRight, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store';

export default function WorkspaceLock({ children }) {
    const { user } = useStore();
    const navigate = useNavigate();

    if (user?.company_id) {
        return children;
    }

    return (
        <div className="min-h-[600px] flex items-center justify-center p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200/50 border border-slate-100 text-center relative overflow-hidden"
            >
                {/* Decorative Background */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-60"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-50 rounded-full blur-3xl -ml-16 -mb-16 opacity-60"></div>

                <div className="relative z-10 space-y-8">
                    <div className="relative inline-block">
                        <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-3xl flex items-center justify-center shadow-xl shadow-indigo-200 mx-auto">
                            <Building2 size={42} className="text-white" />
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-2xl shadow-lg flex items-center justify-center border border-slate-50">
                            <Lock size={20} className="text-slate-400" />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Workspace Required</h2>
                        <p className="text-slate-500 font-medium leading-relaxed">
                            This feature requires an active business workspace. Please initialize your workspace on the dashboard to continue.
                        </p>
                    </div>

                    <div className="pt-4">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-3 group"
                        >
                            Go to Dashboard <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>

                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        Action Required • Access Restricted
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
