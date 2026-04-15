import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Flame, ChevronRight, Droplet, Zap } from 'lucide-react';

export default function GymReport() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 md:p-10 space-y-8 md:space-y-12 bg-[#FAFAFA]"
        >
            {/* Header */}
            <div className="pt-4 md:pt-0">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Reports & Analytics</h1>
                <p className="text-gray-500 text-sm mt-1">Track your fitness journey progress</p>
            </div>

            {/* Top Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {/* Steps Card */}
                <div className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-50 flex flex-col items-center text-center cursor-pointer hover:-translate-y-1 transition-transform">
                    <div className="text-[#E85D2C] bg-[#E85D2C]/10 p-3 rounded-2xl mb-3">
                        <Activity size={28} className="stroke-[2]" />
                    </div>
                    <div className="text-2xl md:text-3xl font-bold text-gray-900">8,222</div>
                    <div className="text-xs md:text-sm text-gray-500 font-medium mt-1 uppercase tracking-wider">Total Steps</div>
                </div>

                {/* BMI Card */}
                <div className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-50 flex flex-col items-center justify-center relative hover:-translate-y-1 transition-transform cursor-pointer">
                    <div className="text-gray-400 absolute top-4 left-4">
                        <Flame size={18} className="stroke-[1.5]" />
                    </div>
                    <div className="text-xs text-gray-400 font-bold absolute top-4 right-4 uppercase">Calories</div>

                    {/* Fake Progress Circle */}
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border-[6px] md:border-[8px] border-gray-100 flex items-center justify-center relative mt-4">
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                            <circle cx="50%" cy="50%" r="38" stroke="#E85D2C" strokeWidth="8" fill="none" strokeDasharray="180 240" strokeLinecap="round" />
                        </svg>
                        <div className="text-center mt-1">
                            <span className="block text-xl md:text-2xl font-bold text-gray-900 leading-none">399</span>
                            <span className="block text-[10px] md:text-xs text-gray-500 font-bold uppercase mt-0.5">Kcal</span>
                        </div>
                    </div>
                </div>

                {/* Water Content Card (Desktop Demo additions) */}
                <div className="hidden md:flex bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-50 flex-col items-center text-center cursor-pointer hover:-translate-y-1 transition-transform">
                    <div className="text-blue-500 bg-blue-50 p-3 rounded-2xl mb-3">
                        <Droplet size={28} className="stroke-[2]" />
                    </div>
                    <div className="text-2xl md:text-3xl font-bold text-gray-900">2.4L</div>
                    <div className="text-xs md:text-sm text-gray-500 font-medium mt-1 uppercase tracking-wider">Water Intake</div>
                </div>

                {/* Active Time Card */}
                <div className="hidden md:flex bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-50 flex-col items-center text-center cursor-pointer hover:-translate-y-1 transition-transform">
                    <div className="text-amber-500 bg-amber-50 p-3 rounded-2xl mb-3">
                        <Zap size={28} className="stroke-[2]" />
                    </div>
                    <div className="text-2xl md:text-3xl font-bold text-gray-900">45m</div>
                    <div className="text-xs md:text-sm text-gray-500 font-medium mt-1 uppercase tracking-wider">Active Time</div>
                </div>
            </div>

            {/* Weight Graph Card */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-50">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-lg md:text-xl font-bold text-gray-900">Weight Tracking</h2>
                        <span className="text-xs md:text-sm text-[#E85D2C] font-semibold">+2.1kg this month</span>
                    </div>
                    <button className="text-[#E85D2C] hover:bg-[#E85D2C]/10 px-3 py-2 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium">
                        <span className="hidden sm:inline">Detailed Report</span>
                        <ChevronRight size={20} />
                    </button>
                </div>

                {/* Simulated Graph */}
                <div className="h-48 md:h-64 relative flex items-end">
                    {/* Y-Axis labels */}
                    <div className="absolute right-0 top-0 bottom-6 flex flex-col justify-between text-[10px] md:text-xs text-gray-400 text-right w-8">
                        <span>100</span>
                        <span>80</span>
                        <span>60</span>
                        <span>40</span>
                        <span>20</span>
                        <span>0</span>
                    </div>

                    {/* Chart Area */}
                    <div className="flex-1 mr-10 relative h-full flex items-end border-b border-gray-100 border-dashed">
                        {/* Fake gradient fill SVG */}
                        <svg className="w-full h-full absolute inset-0 preserve-aspect-ratio-none" preserveAspectRatio="none">
                            <defs>
                                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#E85D2C" stopOpacity="0.3" />
                                    <stop offset="100%" stopColor="#E85D2C" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            <path d="M0,150 C50,160 100,140 150,130 C250,110 350,70 500,60 L500,200 L0,200 Z" fill="url(#chartGradient)" />
                            <path d="M0,150 C50,160 100,140 150,130 C250,110 350,70 500,60" fill="none" stroke="#E85D2C" strokeWidth="3" />
                            <circle cx="500" cy="60" r="5" fill="white" stroke="#E85D2C" strokeWidth="3" className="shadow-md" />

                            {/* Points */}
                            <circle cx="0" cy="150" r="4" fill="#E85D2C" />
                            <circle cx="150" cy="130" r="4" fill="#E85D2C" />
                        </svg>
                    </div>
                </div>

                {/* X-Axis labels */}
                <div className="flex justify-between text-[10px] md:text-xs font-semibold text-gray-400 mt-3 mr-10 uppercase">
                    <span>25 Jun</span>
                    <span>10 Jul</span>
                    <span>Today</span>
                </div>
            </div>

        </motion.div>
    );
}
