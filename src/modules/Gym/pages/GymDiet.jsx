import React from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronRight, Heart } from 'lucide-react';

const dietCategories = [
    { name: 'High Carb Diet', image: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=200&auto=format&fit=crop' },
    { name: 'Low Carb Diet', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=200&auto=format&fit=crop' },
    { name: 'Mediterranean', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=200&auto=format&fit=crop' },
    { name: 'Vegan Diet', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=200&auto=format&fit=crop' },
    { name: 'Keto Diet', image: 'https://images.unsplash.com/photo-1504630083234-14187a9df0f5?q=80&w=200&auto=format&fit=crop' }
];

const featuredDiets = [
    { title: 'The Specific Carbohydrate Diet (SCD)', image: 'https://images.unsplash.com/photo-1504630083234-14187a9df0f5?q=80&w=400&auto=format&fit=crop', pro: true },
    { title: 'The GAPS Diet Psychology S...', image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=400&auto=format&fit=crop', pro: true },
    { title: 'Paleo Blueprint', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=400&auto=format&fit=crop', pro: false }
];

const otherDiets = [
    { title: 'Cottage Cheese with Pineapple', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=400&auto=format&fit=crop', pro: true },
    { title: 'Roasted Brussels Sprouts', image: 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?q=80&w=400&auto=format&fit=crop', pro: false },
    { title: 'Zucchini Noodles with Pesto', image: 'https://images.unsplash.com/photo-1574484284002-952d92456975?q=80&w=400&auto=format&fit=crop', pro: true }
];

export default function GymDiet() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 md:p-10 space-y-8 md:space-y-12 bg-[#FAFAFA]"
        >
            {/* Header */}
            <div className="flex items-center justify-between pt-4 md:pt-0">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Diets</h1>
                <div className="flex gap-4">
                    {/* Search Bar - Desktop Only */}
                    <div className="relative hidden md:block w-72">
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                            <Search size={18} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search diets"
                            className="w-full bg-white border border-gray-100 rounded-2xl py-3 px-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] text-sm focus:outline-none focus:ring-2 focus:ring-[#E85D2C]/20"
                        />
                    </div>
                    <button className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 text-gray-400 hover:text-[#E85D2C] transition-colors">
                        <Heart size={20} className="stroke-[1.5]" />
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

            {/* Diet Categories */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">Diet Categories</h2>
                    <button className="text-[#E85D2C] hover:bg-[#E85D2C]/10 md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium">
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="flex gap-4 md:gap-6 overflow-x-auto md:grid md:grid-cols-4 lg:grid-cols-5 no-scrollbar pb-2 -mx-6 px-6 md:mx-0 md:px-0">
                    {dietCategories.map((cat, i) => (
                        <div key={i} className="flex flex-col items-center gap-3 min-w-[100px] md:min-w-0 bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50 flex-shrink-0 cursor-pointer hover:border-[#E85D2C]/30 transition-colors group">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden flex-shrink-0 group-hover:shadow-md transition-shadow">
                                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            </div>
                            <span className="text-xs md:text-sm font-semibold text-gray-700 text-center">{cat.name}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Featured Diets */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">Featured diets</h2>
                    <button className="text-[#E85D2C] hover:bg-[#E85D2C]/10 md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium">
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="flex gap-4 md:gap-6 overflow-x-auto md:grid md:grid-cols-2 lg:grid-cols-3 no-scrollbar pb-2 -mx-6 px-6 md:mx-0 md:px-0">
                    {featuredDiets.map((diet, i) => (
                        <div key={i} className="min-w-[220px] md:min-w-0 h-48 md:h-56 rounded-3xl overflow-hidden relative shadow-md flex-shrink-0 group cursor-pointer">
                            <img src={diet.image} alt={diet.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>

                            {diet.pro && (
                                <div className="absolute top-4 left-4 md:top-5 md:left-5 bg-[#E85D2C] text-white text-[10px] md:text-xs font-bold px-2 py-0.5 md:px-3 md:py-1 rounded shadow-sm">
                                    Pro
                                </div>
                            )}

                            <button className="absolute top-4 right-4 md:top-5 md:right-5 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white/90 hover:bg-white/40 hover:text-white transition-colors">
                                <Heart size={18} className="stroke-[1.5]" />
                            </button>

                            <div className="absolute bottom-4 left-4 right-4 md:bottom-5 md:left-5 md:right-5">
                                <h3 className="text-white font-semibold text-[15px] md:text-lg leading-tight drop-shadow-md group-hover:text-[#E85D2C] transition-colors">{diet.title}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Other Diets Vertical/Grid List */}
            <section className="space-y-4 pb-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">Other diets</h2>
                    <button className="text-[#E85D2C] hover:bg-[#E85D2C]/10 md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium">
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
                    {otherDiets.map((diet, i) => (
                        <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-[0_2px_15px_rgba(0,0,0,0.04)] border border-gray-50 flex flex-col relative group cursor-pointer">
                            <div className="h-40 md:h-48 relative overflow-hidden">
                                <img src={diet.image} alt={diet.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                {diet.pro && (
                                    <div className="absolute top-4 left-4 bg-[#E85D2C] text-white text-[10px] md:text-xs font-bold px-2 py-0.5 md:px-3 md:py-1 rounded shadow-sm z-10">
                                        Pro
                                    </div>
                                )}
                                <button className="absolute top-4 right-4 text-white hover:text-[#E85D2C] z-10 drop-shadow-md">
                                    <Heart size={20} className="stroke-[1.5] group-hover:fill-white/20" />
                                </button>
                            </div>
                            <div className="p-4 md:p-5">
                                <h3 className="font-semibold text-gray-800 md:text-lg group-hover:text-[#E85D2C] transition-colors">{diet.title}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

        </motion.div>
    );
}
