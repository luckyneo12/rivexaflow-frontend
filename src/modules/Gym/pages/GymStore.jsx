import React from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronRight, ShoppingCart, Star } from 'lucide-react';

const categories = [
    { name: "Equipment", image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=200&auto=format&fit=crop' },
    { name: "Nutrition", image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?q=80&w=200&auto=format&fit=crop' },
    { name: "Clothing", image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=200&auto=format&fit=crop' },
    { name: "Bags", image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=200&auto=format&fit=crop' },
    { name: "Supplements", image: 'https://images.unsplash.com/photo-1579722820308-d74e571900a9?q=80&w=200&auto=format&fit=crop' }
];

const products = [
    { name: "Pro Dumbbells Set", price: "$49.99", rating: 4.8, image: "https://images.unsplash.com/photo-1638202513904-890886cb50ad?q=80&w=300&auto=format&fit=crop" },
    { name: "Speed Jump Rope", price: "$12.99", rating: 4.5, image: "https://images.unsplash.com/photo-1515775538093-d2d95c5ee4f5?q=80&w=300&auto=format&fit=crop" },
    { name: "Competition Kettlebell", price: "$35.00", rating: 4.9, image: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=300&auto=format&fit=crop" },
    { name: "Premium Yoga Mat", price: "$29.99", rating: 4.7, image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?q=80&w=300&auto=format&fit=crop" },
    { name: "Protein Whey Blend", price: "$45.00", rating: 4.9, image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?q=80&w=300&auto=format&fit=crop" },
    { name: "Hydration Flask", price: "$18.50", rating: 4.6, image: "https://images.unsplash.com/photo-1622312643501-8b01a6132717?q=80&w=300&auto=format&fit=crop" }
];

export default function GymStore() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 md:p-10 space-y-8 md:space-y-12 bg-[#FAFAFA]"
        >
            {/* Header */}
            <div className="flex items-center justify-between pt-4 md:pt-0">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Store</h1>
                <div className="flex gap-4 items-center">
                    {/* Search Bar - Desktop Only */}
                    <div className="relative hidden md:block w-72">
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                            <Search size={18} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search products..."
                            className="w-full bg-white border border-gray-100 rounded-2xl py-3 px-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] text-sm focus:outline-none focus:ring-2 focus:ring-[#E85D2C]/20"
                        />
                    </div>

                    <button className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 text-gray-400 hover:text-[#E85D2C] relative transition-colors">
                        <ShoppingCart size={20} className="stroke-[1.5]" />
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping object-cover absolute inline-flex h-full w-full rounded-full bg-[#E85D2C] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 md:h-3.5 md:w-3.5 border border-white bg-[#E85D2C]"></span>
                        </span>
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

            {/* Categories */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">Categories</h2>
                    <button className="text-[#E85D2C] hover:bg-[#E85D2C]/10 md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium">
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="flex gap-4 md:gap-5 overflow-x-auto lg:grid lg:grid-cols-5 no-scrollbar pb-2 -mx-6 px-6 md:mx-0 md:px-0">
                    {categories.map((cat, i) => (
                        <div key={i} className="flex flex-col items-center gap-3 min-w-[100px] md:min-w-0 md:w-full bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50 flex-shrink-0 cursor-pointer hover:border-[#E85D2C]/30 hover:shadow-[0_4px_15px_rgba(232,93,44,0.1)] transition-all group">
                            <div className="w-14 h-14 md:w-20 md:h-20 overflow-hidden flex-shrink-0 relative rounded-full bg-gray-50">
                                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover mix-blend-multiply opacity-80 group-hover:scale-110 transition-transform duration-300" />
                            </div>
                            <span className="text-xs md:text-sm font-semibold text-gray-700 text-center group-hover:text-[#E85D2C] transition-colors">{cat.name}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* All Products Grid */}
            <section className="space-y-4 pb-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900">All Products</h2>
                    <button className="text-[#E85D2C] hover:bg-[#E85D2C]/10 md:px-3 md:py-1 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium">
                        <span className="hidden md:inline">View All</span>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {products.map((product, i) => (
                        <div key={i} className="bg-white rounded-3xl p-4 md:p-6 shadow-[0_2px_15px_rgba(0,0,0,0.04)] border border-gray-50 flex flex-col items-center text-center cursor-pointer group hover:-translate-y-1 transition-transform">

                            {/* Product Image */}
                            <div className="w-24 h-24 md:w-32 md:h-32 mb-4 relative flex items-center justify-center bg-gray-50 rounded-2xl overflow-hidden w-full">
                                <img src={product.image} alt={product.name} className="max-w-full max-h-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-110" />

                                {/* Quick Add Button Overlay */}
                                <div className="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
                                    <ShoppingCart size={14} className="text-[#E85D2C]" />
                                </div>
                            </div>

                            {/* Product Info */}
                            <h3 className="font-bold text-gray-800 text-sm md:text-base mb-1">{product.name}</h3>

                            <div className="flex items-center gap-1 mb-3">
                                <Star size={12} className="fill-yellow-400 text-yellow-400" />
                                <span className="text-xs font-semibold text-gray-600">{product.rating}</span>
                            </div>

                            <div className="w-full flex items-center justify-between mt-auto">
                                <span className="font-bold text-[#E85D2C] md:text-lg">{product.price}</span>
                                <button className="hidden md:flex text-xs font-bold text-gray-500 bg-gray-100 hover:bg-[#E85D2C] hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                                    Buy
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

        </motion.div>
    );
}
