import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Search, ChevronRight } from 'lucide-react';

const bodyParts = [
    { name: 'Leg', image: 'https://images.unsplash.com/photo-1434682881908-b43d04733cb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80' },
    { name: 'Shoulders', image: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80' },
    { name: 'Biceps', image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80' },
    { name: 'Abs', image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80' },
    { name: 'Chest', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80' },
    { name: 'Back', image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80' },
];

const equipment = [
    { name: 'Dumbbells', image: 'https://images.unsplash.com/photo-1638202513904-890886cb50ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=250&q=80' },
    { name: 'Jump Rope', image: 'https://images.unsplash.com/photo-1515775538093-d2d95c5ee4f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=250&q=80' },
    { name: 'Kettlebell', image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=250&q=80' },
    { name: 'Bench', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=250&q=80' },
];

const workouts = [
    { title: 'Total body & Cardio (gym)', level: 'Beginner', type: 'Home Workout', image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', pro: true },
    { title: 'Weight Gain Workouts', level: 'Gym Workout', type: 'Advanced', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', pro: false },
    { title: 'Flexibility & Core', level: 'Intermediate', type: 'Yoga', image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', pro: true },
];

export default function GymHome({ config }) {
    const primaryColor = config?.customization?.primaryColor || '#E85D2C';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 md:p-10 space-y-8 md:space-y-12 bg-[#FAFAFA]"
        >
            {/* Header / Greeting */}
            <div className="flex items-center justify-between pt-4 md:pt-0">
                <div className="flex items-center gap-4">
                    <img
                        src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
                        alt="User profile"
                        className="w-14 h-14 md:w-16 md:h-16 rounded-full border-2 border-white shadow-sm object-cover"
                    />
                    <div>
                        <h1 className="text-xl md:text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                            Hey, Jacob 👋
                        </h1>
                        <p className="text-sm md:text-base text-gray-500 font-medium mt-1">Stay Healthy always.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    {/* Search Bar - Desktop Only in Header */}
                    <div className="relative hidden md:block w-72">
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                            <Search size={18} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search"
                            className="w-full bg-white border border-gray-100 rounded-2xl py-3 px-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] text-sm focus:outline-none focus:ring-2 focus:ring-[#E85D2C]/20"
                        />
                    </div>

                    <button
                        className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 text-gray-400 transition-colors"
                        style={{ ":hover": { color: primaryColor } }} // simplified for inline
                    >
                        <Bell size={20} />
                    </button>
                </div>
            </div>

            {/* Search Bar - Mobile Only */}
            <div className="relative md:hidden">
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                    <Search size={18} />
                </div>
                <input
                    type="text"
                    placeholder="Search"
                    className="w-full bg-white border border-gray-100 rounded-2xl py-3.5 px-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] text-sm focus:outline-none focus:ring-2 focus:ring-[#E85D2C]/20"
                />
            </div>

            {/* Body Parts Exercise */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">Body parts Exercise</h2>
                    <button
                        className="md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium"
                        style={{ color: primaryColor }}
                    >
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="flex overflow-x-auto md:flex-wrap gap-4 md:gap-6 no-scrollbar pb-2 -mx-6 px-6 md:mx-0 md:px-0">
                    {bodyParts.map((part, i) => (
                        <div key={i} className="flex flex-col items-center gap-2 min-w-[70px] md:min-w-[90px] cursor-pointer group">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden bg-gray-100 border-2 border-white shadow-sm flex-shrink-0 transition-transform group-hover:scale-105 group-hover:shadow-md">
                                <img src={part.image} alt={part.name} className="w-full h-full object-cover opacity-80 mix-blend-multiply group-hover:opacity-100 transition-opacity" />
                            </div>
                            <span className="text-xs md:text-sm font-semibold text-gray-700">{part.name}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Equipment-Based Exercise */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">Equipment-Based Exercise</h2>
                    <button
                        className="md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium"
                        style={{ color: primaryColor }}
                    >
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="flex overflow-x-auto md:grid md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 no-scrollbar pb-2 -mx-6 px-6 md:mx-0 md:px-0">
                    {equipment.map((item, i) => (
                        <div key={i} className="min-w-[120px] md:min-w-0 rounded-2xl overflow-hidden bg-[#F0F5F9] relative h-36 md:h-48 border border-white shadow-[0_4px_10px_rgba(0,0,0,0.03)] flex-shrink-0 flex items-end justify-center pb-3 cursor-pointer group hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] transition-all">
                            <img src={item.image} alt={item.name} className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-50 group-hover:opacity-75 transition-opacity duration-300 group-hover:scale-105" />
                            <span className="relative text-sm md:text-base font-bold text-gray-800 z-10 group-hover:-translate-y-1 transition-transform bg-white/60 backdrop-blur-sm px-4 py-1.5 rounded-full mb-1">{item.name}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Workouts */}
            <section className="space-y-4 pb-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">Workouts</h2>
                    <button className="text-[#E85D2C] hover:bg-[#E85D2C]/10 md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium">
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="flex overflow-x-auto md:grid md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 no-scrollbar pb-4 -mx-6 px-6 md:mx-0 md:px-0">
                    {workouts.map((workout, i) => (
                        <div key={i} className="min-w-[280px] md:min-w-0 h-48 md:h-60 rounded-3xl overflow-hidden relative shadow-[0_4px_15px_rgba(0,0,0,0.05)] flex-shrink-0 cursor-pointer group hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] transition-all">
                            <img src={workout.image} alt={workout.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                            {workout.pro && (
                                <div
                                    className="absolute top-4 left-4 md:top-6 md:left-6 text-white text-[10px] md:text-xs font-bold px-2 py-0.5 md:px-3 md:py-1 rounded shadow-sm"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    Pro
                                </div>
                            )}

                            <button className="absolute top-4 right-4 md:top-6 md:right-6 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 hover:bg-white/40 transition-colors">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                            </button>

                            <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-6">
                                <h3 className="text-white font-bold text-lg md:text-2xl leading-tight mb-2 drop-shadow-md group-hover:text-[#E85D2C] transition-colors">{workout.title}</h3>
                                <div className="flex items-center gap-2 text-white/90 text-xs md:text-sm font-medium">
                                    <span>• {workout.type}</span>
                                    <span>• {workout.level}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

        </motion.div>
    );
}
