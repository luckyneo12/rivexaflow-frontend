import React from 'react';
import { motion } from 'framer-motion';
import {
    MessageSquare,
    Crown,
    Heart,
    Bell,
    Users,
    Settings,
    Info,
    ChevronRight,
    Edit3,
    LogOut
} from 'lucide-react';

export default function GymProfile() {
    const menuItems = [
        { icon: MessageSquare, label: 'Blog', border: true },
        { icon: Crown, label: 'Subscription Plans', border: true },
        { icon: Heart, label: 'Preferred Workouts & Nutrit...', border: true },
        { icon: Bell, label: 'Daily Reminder', border: true },
        { icon: Users, label: 'Assigned Workout & Diet', border: true },
        { icon: Settings, label: 'Settings', border: true },
        { icon: Info, label: 'About App', border: false },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="h-full bg-[#FAFAFA] flex flex-col md:flex-row md:gap-8 md:p-10"
        >
            {/* Desktop only sidebar profile container - mobile merges it */}
            <div className="w-full md:w-[350px] flex-shrink-0">
                {/* Top orange curved background section (Mobile only design adaptation) */}
                <div className="bg-[#E85D2C] pt-12 pb-24 px-6 rounded-b-[40px] md:rounded-3xl md:py-16 relative text-center shadow-lg shadow-[#E85D2C]/20">
                    <h1 className="text-white text-xl md:text-2xl font-bold">My Profile</h1>

                    {/* Logout button desktop */}
                    <button className="hidden md:flex absolute top-6 right-6 text-white/80 hover:text-white items-center gap-2 text-sm font-semibold transition-colors">
                        <LogOut size={18} />
                    </button>
                </div>

                {/* Profile Card */}
                <div className="px-6 md:px-0 -mt-16 md:-mt-12 relative z-10 w-full mb-6 max-w-xl mx-auto md:max-w-none">
                    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-gray-50 flex flex-col items-center">

                        {/* User Info */}
                        <div className="flex flex-col md:w-full items-center text-center gap-4 mb-6 md:mb-8">
                            <div className="relative group cursor-pointer">
                                <img
                                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80"
                                    alt="Jacob Jones"
                                    className="w-20 h-20 md:w-28 md:h-28 rounded-full border-4 border-white shadow-md object-cover group-hover:opacity-90 transition-opacity"
                                />
                                <button className="absolute bottom-1 right-1 md:bottom-2 md:right-2 w-7 h-7 md:w-8 md:h-8 bg-[#E85D2C] hover:bg-[#d94819] transition-colors rounded-full flex items-center justify-center text-white border-2 border-white shadow-sm">
                                    <Edit3 size={12} className="md:w-3.5 md:h-3.5" />
                                </button>
                            </div>
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold text-gray-900">Jacob Jones</h2>
                                <p className="text-xs md:text-sm text-gray-500 mt-1">Jacob_Jones12@Gmail.com</p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center gap-3 w-full justify-between px-2">
                            <div className="bg-[#E85D2C]/5 text-center rounded-2xl py-3 px-2 flex-1 hover:bg-[#E85D2C]/10 transition-colors cursor-pointer">
                                <div className="text-[15px] md:text-lg font-bold text-[#E85D2C]">55 kg</div>
                                <div className="text-[9px] md:text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-widest">Weight</div>
                            </div>
                            <div className="bg-[#E85D2C]/5 text-center rounded-2xl py-3 px-2 flex-1 hover:bg-[#E85D2C]/10 transition-colors cursor-pointer">
                                <div className="text-[15px] md:text-lg font-bold text-[#E85D2C]">170 cm</div>
                                <div className="text-[9px] md:text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-widest">Height</div>
                            </div>
                            <div className="bg-[#E85D2C]/5 text-center rounded-2xl py-3 px-2 flex-1 hover:bg-[#E85D2C]/10 transition-colors cursor-pointer">
                                <div className="text-[15px] md:text-lg font-bold text-[#E85D2C]">21 year</div>
                                <div className="text-[9px] md:text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-widest">Age</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Menu List Container */}
            <div className="px-6 md:px-0 flex-1 pb-10 max-w-xl mx-auto md:max-w-none w-full">
                <div className="bg-white rounded-3xl p-3 md:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-gray-50">
                    <h3 className="hidden md:block text-lg font-bold text-gray-900 px-4 pt-2 mb-4">Account Overview</h3>
                    <div className="space-y-1">
                        {menuItems.map((item, index) => (
                            <button key={index} className="w-full outline-none">
                                <div className={`flex items-center justify-between p-4 ${item.border ? 'border-b border-gray-50 md:border-transparent' : ''} hover:bg-gray-50 transition-colors rounded-2xl group`}>
                                    <div className="flex items-center gap-4">
                                        <div className="text-gray-400 group-hover:text-[#E85D2C] transition-colors bg-gray-50 group-hover:bg-[#E85D2C]/10 p-2 md:p-3 rounded-xl">
                                            <item.icon size={20} className="stroke-[1.5]" />
                                        </div>
                                        <span className="text-sm md:text-base font-semibold text-gray-700 group-hover:text-gray-900">{item.label}</span>
                                    </div>
                                    <ChevronRight size={18} className="text-gray-300 group-hover:text-[#E85D2C] transition-colors" />
                                </div>
                            </button>
                        ))}
                    </div>

                    <button className="w-full mt-6 md:hidden flex items-center justify-center gap-2 p-4 text-red-500 font-bold bg-red-50 rounded-2xl">
                        <LogOut size={18} className="stroke-2" />
                        Log Out
                    </button>
                </div>
            </div>

        </motion.div>
    );
}
