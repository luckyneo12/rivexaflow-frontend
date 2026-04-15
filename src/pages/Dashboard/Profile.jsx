import React, { useState } from 'react';
import { useStore } from '../../store';
import { Camera, Mail, User, MapPin, Briefcase, FileText } from 'lucide-react';
import api from '../../lib/axios';

export default function Profile() {
    const { user, setAuth, token } = useStore();
    const [isLoading, setIsLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // In a real app we would copy `user` props to local state for editing. For now, doing it simply.
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        location: 'California, US', // Mocked, would be added to DB later
        bio: 'I am passionate about scaling business systems...',
    });

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setSuccessMsg('');
        setErrorMsg('');

        try {
            // Mock API update save - in real scenario we'd hit Laravel endpoint
            // const res = await api.put('/auth/profile', formData);
            setTimeout(() => {
                setSuccessMsg('Profile updated successfully!');
                setIsLoading(false);
            }, 800);
        } catch (err) {
            setErrorMsg('Failed to update profile.');
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-900">Edit Profile</h1>
                <p className="text-slate-500 mt-1">Manage your personal information and preferences.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">

                {/* Main Form Area */}
                <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">

                    {/* Header Image / Pattern Area */}
                    <div className="h-32 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-slate-100 relative">
                        <div className="absolute -bottom-12 left-8">
                            <div className="relative group cursor-pointer">
                                <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg">
                                    <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center font-bold text-white text-2xl overflow-hidden">
                                        {getInitials(user?.name)}
                                    </div>
                                </div>
                                <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center flex-col text-white backdrop-blur-sm m-1">
                                    <Camera size={20} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSave} className="p-8 pt-16">

                        {successMsg && <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold border border-emerald-100">{successMsg}</div>}
                        {errorMsg && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">{errorMsg}</div>}

                        {/* Personal Info */}
                        <div className="mb-8">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Personal Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-2">Full Name</label>
                                    <div className="relative">
                                        <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 max-w-sm rounded-xl text-sm outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-2">Email Address</label>
                                    <div className="relative">
                                        <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            disabled
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 text-slate-500 cursor-not-allowed max-w-sm rounded-xl text-sm outline-none transition-colors"
                                        />
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-1">Email is managed by your authentication provider.</p>
                                </div>
                            </div>
                        </div>

                        {/* Additional Info */}
                        <div className="mb-8">
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Additional Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-2">Location</label>
                                    <div className="relative">
                                        <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 max-w-sm rounded-xl text-sm outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-2">Industry / Role</label>
                                    <div className="relative">
                                        <Briefcase size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            value={`${user?.role || 'User'} at ${user?.industry?.replace('_', ' ') || 'Company'}`}
                                            disabled
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 capitalize text-slate-500 cursor-not-allowed max-w-sm rounded-xl text-sm outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6">
                                <label className="block text-xs font-semibold text-slate-500 mb-2">Biography</label>
                                <div className="relative">
                                    <textarea
                                        rows="4"
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl text-sm outline-none transition-colors resize-none"
                                    ></textarea>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-4">
                            <button
                                type="button"
                                className="px-6 py-2.5 text-slate-500 font-bold hover:bg-slate-50 rounded-xl mr-3"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="px-8 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all disabled:opacity-50"
                            >
                                {isLoading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right Col: Progress Tracker */}
                <div className="w-full lg:w-80">
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sticky top-28">
                        <h3 className="font-bold text-slate-900 mb-2">Complete your profile</h3>
                        <p className="text-xs text-slate-500 mb-6">Unlock all platform features by finishing setup.</p>

                        <div className="flex justify-center mb-6">
                            {/* Simple CSS Circular Progress */}
                            <div className="relative w-28 h-28 rounded-full flex items-center justify-center border-8 border-slate-50"
                                style={{
                                    background: 'conic-gradient(#10b981 40%, transparent 0)',
                                    borderRadius: '50%'
                                }}>
                                <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center shadow-inner">
                                    <span className="text-2xl font-black text-slate-900">40%</span>
                                </div>
                            </div>
                        </div>

                        <ul className="space-y-4">
                            <li className="flex items-center gap-3 text-sm">
                                <div className="text-emerald-500"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg></div>
                                <span className="text-slate-700 font-medium">Setup account</span>
                                <span className="ml-auto text-xs text-slate-400">10%</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm">
                                <div className="text-slate-300"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></div>
                                <span className="text-slate-700 font-medium">Upload your photo</span>
                                <span className="ml-auto text-xs text-slate-400">5%</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm">
                                <div className="text-emerald-500"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg></div>
                                <span className="text-slate-700 font-medium">Personal Info</span>
                                <span className="ml-auto text-xs text-slate-400">10%</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm">
                                <div className="text-emerald-500"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg></div>
                                <span className="text-slate-700 font-medium">Location</span>
                                <span className="ml-auto text-xs text-slate-400">20%</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm">
                                <div className="text-slate-300"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></div>
                                <span className="text-slate-700 font-medium">Biography</span>
                                <span className="ml-auto text-xs text-slate-400">15%</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
