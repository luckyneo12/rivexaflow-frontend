import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../lib/axios';

const CATEGORY_ICONS = {
    'ride-sharing': '🚗',
    'gym': '💪',
    'food-delivery': '🍔',
    'ecommerce': '🛍️',
    'healthcare': '🏥',
    'crm': '📊',
    'general': '📦',
};

const CATEGORY_COLORS = {
    'ride-sharing': 'bg-blue-50 text-blue-700 border-blue-200',
    'gym': 'bg-orange-50 text-orange-700 border-orange-200',
    'food-delivery': 'bg-red-50 text-red-700 border-red-200',
    'ecommerce': 'bg-purple-50 text-purple-700 border-purple-200',
    'healthcare': 'bg-green-50 text-green-700 border-green-200',
    'crm': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'general': 'bg-gray-50 text-gray-700 border-gray-200',
};

export default function Marketplace() {
    const navigate = useNavigate();
    const [apps, setApps] = useState([]);
    const [myApps, setMyApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'my-apps'
    const [claimModal, setClaimModal] = useState(null); // app being claimed
    const [claimName, setClaimName] = useState('');
    const [claiming, setClaiming] = useState(false);

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [marketRes, myRes] = await Promise.all([
                axiosInstance.get('/api/marketplace'),
                axiosInstance.get('/api/my-apps'),
            ]);
            setApps(marketRes.data);
            setMyApps(myRes.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleClaim = async () => {
        if (!claimName.trim()) return;
        setClaiming(true);
        try {
            await axiosInstance.post('/api/my-apps', {
                marketplace_app_id: claimModal.id,
                app_name: claimName,
            });
            setClaimModal(null);
            setClaimName('');
            setActiveTab('my-apps');
            fetchAll();
        } catch (e) {
            alert('Could not claim this app. ' + (e.response?.data?.message || ''));
        } finally {
            setClaiming(false);
        }
    };

    const handlePublish = async (appId) => {
        try {
            await axiosInstance.post(`/api/my-apps/${appId}/publish`);
            fetchAll();
        } catch (e) {
            alert('Failed to publish');
        }
    };

    const handleDelete = async (appId) => {
        if (!window.confirm('Remove this app?')) return;
        await axiosInstance.delete(`/api/my-apps/${appId}`);
        fetchAll();
    };

    const alreadyClaimed = (appId) => myApps.some(a => a.marketplace_app_id === appId);

    return (
        <div className="max-w-7xl mx-auto py-8 px-4">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        🛒 App Marketplace
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Browse pre-built apps and deploy a white-labeled version for your business.</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-full border border-slate-200">
                    <button onClick={() => setActiveTab('browse')} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${activeTab === 'browse' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                        Browse Apps
                    </button>
                    <button onClick={() => setActiveTab('my-apps')} className={`px-5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'my-apps' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                        My Apps
                        {myApps.length > 0 && <span className="bg-indigo-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{myApps.length}</span>}
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="py-20 flex justify-center"><div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-indigo-500 animate-spin"></div></div>
            ) : activeTab === 'browse' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {apps.map(app => (
                        <motion.div key={app.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                            {/* Gradient Header */}
                            <div className="h-44 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 relative flex items-center justify-center">
                                {app.logo_path
                                    ? <img src={`http://localhost:8000/storage/${app.logo_path}`} className="h-20 w-20 object-contain rounded-2xl shadow-xl" alt={app.name} />
                                    : <span className="text-white text-6xl font-black opacity-90">{app.name.charAt(0)}</span>
                                }
                                <div className="absolute top-3 right-3">
                                    <span className="bg-black/30 backdrop-blur-sm text-white text-xs font-mono px-2.5 py-1 rounded-lg">{app.version || 'v1.0'}</span>
                                </div>
                                {alreadyClaimed(app.id) && (
                                    <div className="absolute bottom-3 right-3 bg-green-400 text-green-900 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                                        ✓ Claimed
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-5">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <h3 className="font-black text-slate-900 text-xl leading-tight">{app.name}</h3>
                                    <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border capitalize ${CATEGORY_COLORS[app.category] || CATEGORY_COLORS['general']}`}>
                                        {CATEGORY_ICONS[app.category]} {app.category?.replace('-', ' ')}
                                    </span>
                                </div>
                                <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 mb-4">{app.description || 'A pre-built app template ready to deploy.'}</p>

                                {/* Features */}
                                {app.features?.length > 0 && (
                                    <ul className="space-y-1 mb-4">
                                        {app.features.slice(0, 3).map((f, i) => (
                                            <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"></span> {f}
                                            </li>
                                        ))}
                                        {app.features.length > 3 && <li className="text-xs text-slate-400">+{app.features.length - 3} more features</li>}
                                    </ul>
                                )}

                                <button
                                    onClick={() => { setClaimModal(app); setClaimName(app.name); }}
                                    disabled={alreadyClaimed(app.id)}
                                    className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all ${alreadyClaimed(app.id) ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30'}`}
                                >
                                    {alreadyClaimed(app.id) ? '✓ Already Deployed' : '🚀 Get This App'}
                                </button>
                            </div>
                        </motion.div>
                    ))}
                    {apps.length === 0 && (
                        <div className="col-span-full py-20 text-center text-slate-400">
                            <p className="text-5xl mb-4">🛒</p>
                            <p className="font-medium">No apps available yet. Check back soon!</p>
                        </div>
                    )}
                </div>
            ) : (
                /* My Apps Tab */
                <div className="space-y-4">
                    {myApps.map(userApp => (
                        <div key={userApp.id} className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-6 hover:shadow-lg transition-all">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-black shrink-0">
                                {userApp.app_name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="font-black text-slate-900 text-lg">{userApp.app_name}</h3>
                                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${userApp.status === 'live' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                        {userApp.status === 'live' ? '🟢 Live' : '🟡 Draft'}
                                    </span>
                                </div>
                                <p className="text-slate-500 text-sm">Based on: <span className="font-medium text-slate-700">{userApp.marketplace_app?.name}</span></p>
                                {userApp.status === 'live' && (
                                    <a href={`http://localhost:5173/${userApp.slug}`} target="_blank" rel="noreferrer" className="text-indigo-500 text-sm hover:underline font-mono mt-1 block">
                                        localhost:5173/{userApp.slug} ↗
                                    </a>
                                )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <button onClick={() => navigate(`/dashboard/apps/${userApp.id}/customize`)} className="px-4 py-2 border border-slate-200 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors">
                                    ✏️ Customize
                                </button>
                                {userApp.status !== 'live' && (
                                    <button onClick={() => handlePublish(userApp.id)} className="px-4 py-2 bg-green-600 text-white text-sm font-bold rounded-xl hover:bg-green-700 shadow-lg shadow-green-500/30 transition-colors">
                                        🚀 Go Live
                                    </button>
                                )}
                                <button onClick={() => handleDelete(userApp.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        </div>
                    ))}
                    {myApps.length === 0 && (
                        <div className="py-20 text-center text-slate-400">
                            <p className="text-5xl mb-4">📦</p>
                            <p className="font-medium mb-4">You haven't claimed any apps yet.</p>
                            <button onClick={() => setActiveTab('browse')} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/30">Browse Marketplace</button>
                        </div>
                    )}
                </div>
            )}

            {/* Claim Modal */}
            {claimModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="h-32 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 flex items-center justify-center">
                            <span className="text-white text-5xl font-black">{claimModal.name.charAt(0)}</span>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Deploy {claimModal.name}</h3>
                                <p className="text-slate-500 text-sm mt-1">Choose a name for your white-labeled version. You can change it later.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Your App Name</label>
                                <input
                                    type="text"
                                    value={claimName}
                                    onChange={e => setClaimName(e.target.value)}
                                    className="w-full p-3 border border-slate-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none text-lg font-semibold"
                                    placeholder="e.g. QuickRide, MyGym..."
                                    autoFocus
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button onClick={() => setClaimModal(null)} className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                                <button onClick={handleClaim} disabled={claiming || !claimName.trim()} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 disabled:opacity-50 transition-all">
                                    {claiming ? 'Claiming...' : '🚀 Claim App'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
