import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import api from '../lib/axios';
import { Building2, UserCircle, Globe, ChevronRight, Check } from 'lucide-react';

export default function Onboarding() {
    const { user, setAuth, token } = useStore();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        industry: '',
        role: '',
        source: ''
    });

    const industries = [
        { id: 'gym', icon: '🏋️', label: 'Gym & Fitness', desc: 'Member management, diets, schedules' },
        { id: 'car_rental', icon: '🚗', label: 'Car Rental', desc: 'Fleet, bookings, KYC, payments' },
        { id: 'car_service', icon: '🔧', label: 'Car Service', desc: 'Job cards, inventory, mechanics' },
        { id: 'general', icon: '💼', label: 'Software / IT', desc: 'General business management' }
    ];

    const roles = ['Business Owner', 'Manager', 'Employee', 'Freelancer'];
    const sources = ['Google Search', 'Social Media', 'Friend/Referral', 'Advertisement'];

    const handleNext = () => setStep(step + 1);
    const handleBack = () => setStep(step - 1);

    const handleSubmit = async () => {
        setIsLoading(true);
        setError('');
        try {
            const response = await api.post('/auth/onboarding', formData);
            if (response.data.status === 'success') {
                // Update local storage user state with onboarded flag
                setAuth(response.data.user, token);
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-mesh text-slate-900 flex flex-col items-center justify-center p-4">
            <div className="absolute top-0 w-full h-1 bg-slate-100">
                <motion.div
                    className="h-full bg-gradient-to-r from-primary-400 to-brand-purple"
                    initial={{ width: 0 }}
                    animate={{ width: `${(step / 3) * 100}%` }}
                    transition={{ duration: 0.3 }}
                />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl glass-card p-8 md:p-12 relative overflow-hidden"
            >
                {/* Header */}
                <div className="mb-10 text-center">
                    <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
                        {step === 1 && "What industry are you in?"}
                        {step === 2 && "What is your role?"}
                        {step === 3 && "How did you find us?"}
                    </h1>
                    <p className="text-slate-500 font-medium">
                        {step === 1 && "We'll tailor your dashboard to fit your business."}
                        {step === 2 && "This helps us setup your initial permissions."}
                        {step === 3 && "Just curious! Almost done."}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-3 bg-red-50 text-red-600 rounded-xl text-center text-sm font-bold border border-red-100">
                        {error}
                    </div>
                )}

                {/* Step 1: Industry */}
                {step === 1 && (
                    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {industries.map((ind) => (
                            <button
                                key={ind.id}
                                onClick={() => setFormData({ ...formData, industry: ind.id })}
                                className={`text-left p-6 rounded-2xl border-2 transition-all ${formData.industry === ind.id
                                        ? 'border-primary-500 bg-primary-50 shadow-md shadow-primary-500/20'
                                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                                    }`}
                            >
                                <div className="text-3xl mb-3">{ind.icon}</div>
                                <h3 className="font-bold text-slate-900 mb-1">{ind.label}</h3>
                                <p className="text-sm text-slate-500">{ind.desc}</p>
                            </button>
                        ))}
                    </motion.div>
                )}

                {/* Step 2: Role */}
                {step === 2 && (
                    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex flex-col gap-3">
                        {roles.map((r) => (
                            <button
                                key={r}
                                onClick={() => setFormData({ ...formData, role: r })}
                                className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${formData.role === r
                                        ? 'border-primary-500 bg-primary-50 text-primary-700 font-bold'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg ${formData.role === r ? 'bg-primary-100 text-primary-600' : 'bg-slate-100'}`}>
                                    <UserCircle size={20} />
                                </div>
                                {r}
                                {formData.role === r && <Check size={20} className="ml-auto text-primary-600" />}
                            </button>
                        ))}
                    </motion.div>
                )}

                {/* Step 3: Source */}
                {step === 3 && (
                    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex flex-col gap-3">
                        {sources.map((s) => (
                            <button
                                key={s}
                                onClick={() => setFormData({ ...formData, source: s })}
                                className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${formData.source === s
                                        ? 'border-primary-500 bg-primary-50 text-primary-700 font-bold'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg ${formData.source === s ? 'bg-primary-100 text-primary-600' : 'bg-slate-100'}`}>
                                    <Globe size={20} />
                                </div>
                                {s}
                                {formData.source === s && <Check size={20} className="ml-auto text-primary-600" />}
                            </button>
                        ))}
                    </motion.div>
                )}

                {/* Navigation Buttons */}
                <div className="mt-10 flex items-center justify-between pt-6 border-t border-slate-200/60">
                    {step > 1 ? (
                        <button onClick={handleBack} className="px-6 py-2.5 rounded-xl text-slate-500 font-bold hover:bg-slate-100 transition-colors">
                            Back
                        </button>
                    ) : <div></div>}

                    {step < 3 ? (
                        <button
                            onClick={handleNext}
                            disabled={
                                (step === 1 && !formData.industry) ||
                                (step === 2 && !formData.role)
                            }
                            className="px-8 py-2.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-premium"
                        >
                            Continue <ChevronRight size={18} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={!formData.source || isLoading}
                            className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-primary-accent to-brand-purple text-white font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-premium shadow-brand-purple/20"
                        >
                            {isLoading ? 'Setting up...' : 'Complete Setup'} <Check size={18} />
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
