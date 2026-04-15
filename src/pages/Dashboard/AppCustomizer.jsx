import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, Rocket, ArrowLeft, Palette, Type, Image } from 'lucide-react';
import axiosInstance from '../../lib/axios';

export default function AppCustomizer() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [userApp, setUserApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const [appName, setAppName] = useState('');
    const [primaryColor, setPrimaryColor] = useState('#6366F1');
    const [secondaryColor, setSecondaryColor] = useState('#8B5CF6');
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);

    useEffect(() => {
        fetchApp();
    }, [id]);

    const fetchApp = async () => {
        setLoading(true);
        try {
            const res = await axiosInstance.get(`/api/my-apps/${id}`);
            const app = res.data;
            setUserApp(app);
            setAppName(app.app_name);
            setPrimaryColor(app.customization?.primaryColor || '#6366F1');
            setSecondaryColor(app.customization?.secondaryColor || '#8B5CF6');
            if (app.logo_path) setLogoPreview(`http://localhost:8000/storage/${app.logo_path}`);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const fd = new FormData();
            fd.append('app_name', appName);
            fd.append('customization[primaryColor]', primaryColor);
            fd.append('customization[secondaryColor]', secondaryColor);
            if (logoFile) fd.append('logo', logoFile);

            await axiosInstance.post(`/api/my-apps/${id}`, fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchApp();
        } catch (e) {
            alert('Failed to save: ' + (e.response?.data?.message || e.message));
        } finally {
            setSaving(false);
        }
    };

    const handlePublish = async () => {
        setPublishing(true);
        try {
            await handleSave();
            await axiosInstance.post(`/api/my-apps/${id}/publish`);
            fetchApp();
        } catch (e) {
            alert('Failed to publish');
        } finally {
            setPublishing(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-full py-20">
            <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-indigo-500 animate-spin"></div>
        </div>
    );

    if (!userApp) return (
        <div className="text-center py-20 text-slate-400">App not found.</div>
    );

    const isLive = userApp.status === 'live';

    return (
        <div className="max-w-6xl mx-auto py-8 px-4">
            {/* Back Button */}
            <button onClick={() => navigate('/dashboard/marketplace')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 font-medium transition-colors">
                <ArrowLeft size={18} /> Back to Marketplace
            </button>

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">{appName || 'Untitled App'}</h1>
                    <p className="text-slate-500 text-sm mt-1">Based on <span className="font-semibold text-slate-700">{userApp.marketplace_app?.name} {userApp.marketplace_app?.version}</span></p>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${isLive ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {isLive ? '🟢 Live' : '🟡 Draft'}
                    </span>
                    {isLive && (
                        <a href={`http://localhost:5173/${userApp.slug}`} target="_blank" rel="noreferrer" className="text-xs text-indigo-500 hover:underline font-mono">
                            /{userApp.slug} ↗
                        </a>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Panel — Settings */}
                <div className="lg:col-span-1 space-y-6">

                    {/* App Name */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Type size={18} className="text-indigo-500" /> App Name</h3>
                        <input
                            type="text"
                            value={appName}
                            onChange={e => setAppName(e.target.value)}
                            className="w-full p-3 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none font-semibold"
                            placeholder="Your App Name"
                        />
                    </div>

                    {/* Logo Upload */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Image size={18} className="text-indigo-500" /> Logo</h3>
                        <label className="block cursor-pointer">
                            <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all hover:border-indigo-400 hover:bg-indigo-50 ${logoPreview ? 'border-indigo-300 bg-indigo-50/50' : 'border-slate-300'}`}>
                                {logoPreview
                                    ? <img src={logoPreview} className="h-20 w-20 object-contain mx-auto rounded-xl" alt="Logo preview" />
                                    : <div className="text-slate-400 text-sm"><div className="text-3xl mb-2">🖼️</div>Click to upload logo</div>
                                }
                            </div>
                            <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                        </label>
                        {logoPreview && <button onClick={() => { setLogoFile(null); setLogoPreview(null); }} className="mt-2 text-xs text-red-400 hover:text-red-600">Remove logo</button>}
                    </div>

                    {/* Colors */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Palette size={18} className="text-indigo-500" /> Brand Colors</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-2">Primary Color</label>
                                <div className="flex items-center gap-3">
                                    <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="w-12 h-12 rounded-xl border border-slate-200 cursor-pointer p-1" />
                                    <input type="text" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="flex-1 p-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:border-indigo-500 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-2">Secondary Color</label>
                                <div className="flex items-center gap-3">
                                    <input type="color" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} className="w-12 h-12 rounded-xl border border-slate-200 cursor-pointer p-1" />
                                    <input type="text" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} className="flex-1 p-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:border-indigo-500 outline-none" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel — Live Preview + Actions */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    {/* Live Preview Card */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex-1">
                        <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between bg-slate-50">
                            <span className="font-bold text-slate-700 text-sm">Live Preview</span>
                            <div className="flex gap-1.5"><span className="w-3 h-3 rounded-full bg-red-400"></span><span className="w-3 h-3 rounded-full bg-amber-400"></span><span className="w-3 h-3 rounded-full bg-green-400"></span></div>
                        </div>
                        <div className="p-10 flex items-center justify-center min-h-64" style={{ background: `linear-gradient(135deg, ${primaryColor}22, ${secondaryColor}22)` }}>
                            <div className="text-center">
                                {logoPreview
                                    ? <img src={logoPreview} className="h-20 w-20 object-contain mx-auto rounded-2xl shadow-xl mb-4" alt="Logo" />
                                    : <div className="w-20 h-20 rounded-2xl mx-auto mb-4 shadow-xl flex items-center justify-center text-4xl font-black text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}>{appName.charAt(0) || '?'}</div>
                                }
                                <h2 className="text-2xl font-black text-slate-900 mb-1">{appName || 'Your App'}</h2>
                                <p className="text-slate-500 text-sm">{userApp.marketplace_app?.name}</p>
                                <div className="flex gap-3 justify-center mt-6">
                                    <div className="px-5 py-2 rounded-xl text-white text-sm font-bold shadow-lg" style={{ background: primaryColor }}>Get Started</div>
                                    <div className="px-5 py-2 rounded-xl text-sm font-bold border-2" style={{ borderColor: primaryColor, color: primaryColor }}>Learn More</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                        <button onClick={handleSave} disabled={saving} className="flex-1 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50">
                            <Save size={18} className={saving ? 'animate-spin' : ''} />
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button onClick={handlePublish} disabled={publishing} className="flex-1 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/30 transition-all disabled:opacity-50">
                            <Rocket size={18} />
                            {publishing ? 'Publishing...' : isLive ? '🔄 Re-Publish' : '🚀 Go Live'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
