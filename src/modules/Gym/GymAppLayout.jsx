import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Home, Apple, ShoppingBag, BarChart2, User, Activity } from 'lucide-react';

// Simulated Gym Pages
import GymHome from './pages/GymHome';
import GymDiet from './pages/GymDiet';
import GymStore from './pages/GymStore';
import GymReport from './pages/GymReport';
import GymProfile from './pages/GymProfile';

const BottomNavItem = ({ icon: Icon, label, path, isActive, primaryColor }) => {
    return (
        <Link
            to={path}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${isActive ? '' : 'text-gray-400 hover:text-gray-600'}`}
            style={isActive ? { color: primaryColor } : {}}
        >
            <Icon size={22} className={isActive ? 'stroke-2' : 'stroke-[1.5]'} />
            <span className="text-[10px] font-medium">{label}</span>
        </Link>
    );
};

export default function GymAppLayout({ config }) {
    const location = useLocation();

    // Setup Dynamic Configs
    const primaryColor = config?.customization?.primaryColor || '#E85D2C';
    const appName = config?.name || 'Mighty Fitness';
    const logoUrl = config?.customization?.logoUrl;

    // Split name for styling (First Word bold, rest thin)
    const nameParts = appName.split(/(?<=^\S+)\s/);
    const firstName = nameParts[0] || 'Mighty';
    const lastName = nameParts[1] || 'Fitness';

    // Base routes
    const basePath = config ? `/${config.slug}` : '/gym';

    let navItems = [
        { path: basePath, label: 'Home', icon: Home },
    ];

    if (config?.customization?.showDietPlan !== false) {
        navItems.push({ path: `${basePath}/diet`, label: 'Diet Plan', icon: Apple });
    }

    if (config?.customization?.showStore !== false) {
        navItems.push({ path: `${basePath}/store`, label: 'Store', icon: ShoppingBag });
    }

    navItems.push({ path: `${basePath}/report`, label: 'Report', icon: BarChart2 });
    navItems.push({ path: `${basePath}/profile`, label: 'Profile', icon: User });

    return (
        <div className="min-h-screen bg-[#FAFAFA] font-sans flex flex-col md:flex-row">

            {/* Desktop Sidebar (Hidden on Mobile) */}
            <aside className="hidden md:flex flex-col w-64 border-r border-gray-200 bg-white h-screen sticky top-0 shadow-sm z-50">
                <div className="p-8 border-b border-gray-100 flex items-center gap-3">
                    {logoUrl ? (
                        <img src={logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover shadow-sm bg-white" />
                    ) : (
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: primaryColor, boxShadow: `0 10px 15px -3px ${primaryColor}40` }}>
                            <Activity size={24} className="stroke-2" />
                        </div>
                    )}

                    <div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight leading-none truncate max-w-[120px]">{firstName}</h1>
                        <p className="text-[10px] uppercase font-bold tracking-wider mt-0.5 truncate max-w-[120px]" style={{ color: primaryColor }}>{lastName}</p>
                    </div>
                </div>
                <nav className="p-6 space-y-3 flex-1 overflow-y-auto w-full">
                    {navItems.map((item) => {
                        const isActive = item.path === basePath
                            ? location.pathname === basePath || location.pathname === `${basePath}/`
                            : location.pathname.startsWith(item.path);

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 ${isActive ? 'text-white shadow-md' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
                                style={isActive ? { backgroundColor: primaryColor, boxShadow: `0 4px 6px -1px ${primaryColor}30` } : {}}
                            >
                                <item.icon size={20} className={isActive ? 'stroke-2' : 'stroke-[1.5]'} />
                                <span className="font-semibold text-sm">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto pb-24 md:pb-8 relative min-h-screen no-scrollbar">
                <div className="max-w-7xl mx-auto">
                    <AnimatePresence mode="wait">
                        <Routes location={location} key={location.pathname}>
                            <Route path="/" element={<GymHome config={config} />} />
                            {config?.customization?.showDietPlan !== false && (
                                <Route path="/diet" element={<GymDiet config={config} />} />
                            )}
                            {config?.customization?.showStore !== false && (
                                <Route path="/store" element={<GymStore config={config} />} />
                            )}
                            <Route path="/report" element={<GymReport config={config} />} />
                            <Route path="/profile" element={<GymProfile config={config} />} />
                        </Routes>
                    </AnimatePresence>
                </div>
            </main>

            {/* Mobile Bottom Navigation (Hidden on Desktop) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-white border-t border-gray-100 h-20 px-6 rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50">
                <div className="flex items-center justify-between h-full pb-2">
                    {navItems.map((item) => {
                        const isActive = item.path === basePath
                            ? location.pathname === basePath || location.pathname === `${basePath}/`
                            : location.pathname.startsWith(item.path);

                        return (
                            <BottomNavItem
                                key={item.path}
                                {...item}
                                isActive={isActive}
                                primaryColor={primaryColor}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
