import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Plus, ExternalLink, Activity, LayoutTemplate, Globe, Trash2, Edit3, Type, List } from 'lucide-react';
import axios from 'axios';
import { useStore } from '../../store';
import DynamicPageRenderer from '../../builder/DynamicPageRenderer';

export default function AppBuilder() {
    const { token } = useStore();
    const [websites, setWebsites] = useState([]);
    const [availableComponents, setAvailableComponents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Editor State
    const [editingSite, setEditingSite] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        theme: 'dynamic',
        is_active: true,
        page_data: []
    });

    // UI state for block editor
    const [expandedBlock, setExpandedBlock] = useState(null);

    useEffect(() => {
        fetchWebsitesAndComponents();
    }, []);

    const fetchWebsitesAndComponents = async () => {
        try {
            const [webRes, compRes] = await Promise.all([
                axios.get('http://localhost:8000/api/websites', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('http://localhost:8000/api/components?public=true', { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const loadedComponents = compRes.data || [];
            if (loadedComponents.length === 0) {
                // Fallback to hardcoded for UI testing if empty DB
                setAvailableComponents([
                    { name: 'SimpleHero', type: 'section', default_schema: { title: 'Welcome', subtitle: 'To my dynamic site', buttonText: 'Explore' } },
                    { name: 'FeatureGrid', type: 'section', default_schema: { features: [{ title: 'Fast', description: 'Very fast' }, { title: 'Secure', description: 'Very secure' }] } }
                ]);
            } else {
                setAvailableComponents(loadedComponents);
            }

            setWebsites(webRes.data.websites || []);
            if (webRes.data.websites && webRes.data.websites.length > 0) {
                editSite(webRes.data.websites[0]);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const editSite = (site) => {
        setEditingSite(site.id);

        let loadedPageData = [];
        if (typeof site.page_data === 'string') {
            try { loadedPageData = JSON.parse(site.page_data); } catch (e) { }
        } else if (Array.isArray(site.page_data)) {
            loadedPageData = site.page_data;
        }

        setFormData({
            name: site.name,
            slug: site.slug,
            theme: site.theme || 'dynamic',
            is_active: site.is_active,
            page_data: loadedPageData
        });
        setExpandedBlock(null);
    };

    const handleNewSite = () => {
        setEditingSite('new');
        setFormData({
            name: 'New Custom Site',
            slug: `custom-site-${Math.floor(Math.random() * 1000)}`,
            theme: 'dynamic',
            is_active: true,
            page_data: []
        });
        setExpandedBlock(null);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (editingSite === 'new') {
                await axios.post('http://localhost:8000/api/websites', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.put(`http://localhost:8000/api/websites/${editingSite}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            await fetchWebsitesAndComponents();
            alert('Website layout saved successfully!');
        } catch (error) {
            console.error("Error saving site:", error);
            alert(error.response?.data?.message || 'Error saving website.');
        } finally {
            setIsSaving(false);
        }
    };

    // Editor Actions
    const addBlock = (component) => {
        const newBlock = {
            id: `block_${Math.random().toString(36).substr(2, 9)}`,
            componentName: component.name,
            props: component.default_schema || {}
        };
        setFormData(prev => ({
            ...prev,
            page_data: [...prev.page_data, newBlock]
        }));
        setExpandedBlock(newBlock.id);
    };

    const removeBlock = (id) => {
        setFormData(prev => ({
            ...prev,
            page_data: prev.page_data.filter(b => b.id !== id)
        }));
        if (expandedBlock === id) setExpandedBlock(null);
    };

    const updateBlockProp = (blockId, propKey, value) => {
        setFormData(prev => ({
            ...prev,
            page_data: prev.page_data.map(b =>
                b.id === blockId ? { ...b, props: { ...b.props, [propKey]: value } } : b
            )
        }));
    };

    if (loading) {
        return <div className="flex items-center justify-center h-64"><div className="animate-spin text-primary-500"><Activity /></div></div>;
    }

    return (
        <div className="max-w-[1600px] mx-auto space-y-6">

            {/* Header & Site Selector */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                        <LayoutTemplate className="text-primary-500" />
                        Website Builder
                    </h1>
                    <p className="text-slate-500 mt-1">Design and publish your custom business application using visual blocks.</p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    {websites.map(site => (
                        <button
                            key={site.id}
                            onClick={() => editSite(site)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${editingSite === site.id ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            {site.name}
                        </button>
                    ))}
                    <button
                        onClick={handleNewSite}
                        className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all ml-2"
                        title="Create New Website"
                    >
                        <Plus size={20} />
                    </button>
                </div>
            </div>

            {editingSite && (
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

                    {/* Left Sidebar: Components Library */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="xl:col-span-1 space-y-6">
                        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 h-full flex flex-col">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                                <Plus size={18} className="text-indigo-500" />
                                Add Sections
                            </h2>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                                {availableComponents.map((comp, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => addBlock(comp)}
                                        className="group p-4 border border-slate-200 rounded-2xl hover:border-primary-500 hover:bg-primary-50 cursor-pointer transition-all flex justify-between items-center"
                                    >
                                        <div>
                                            <div className="font-bold text-sm text-slate-800 group-hover:text-primary-700">{comp.name}</div>
                                            <div className="text-xs text-slate-500 uppercase mt-1">{comp.type || 'Block'}</div>
                                        </div>
                                        <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-primary-100 flex items-center justify-center text-slate-400 group-hover:text-primary-600 transition-colors">
                                            <Plus size={16} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Middle: Page Layout Editor */}
                    <div className="xl:col-span-1 flex flex-col gap-4">
                        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex-1 flex flex-col h-[calc(100vh-280px)] overflow-hidden">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4 shrink-0">
                                <List size={18} className="text-emerald-500" />
                                Page Structure
                            </h2>

                            <div className="flex-1 overflow-y-auto mt-4 space-y-3 pr-2">
                                {formData.page_data.length === 0 ? (
                                    <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                                        <p className="text-sm text-slate-500">Your page is empty. Click a component to add it.</p>
                                    </div>
                                ) : (
                                    formData.page_data.map((block, index) => (
                                        <div key={block.id} className={`border rounded-2xl overflow-hidden transition-all ${expandedBlock === block.id ? 'border-primary-500 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}>
                                            <div
                                                onClick={() => setExpandedBlock(expandedBlock === block.id ? null : block.id)}
                                                className={`flex items-center justify-between p-3 cursor-pointer ${expandedBlock === block.id ? 'bg-primary-50' : 'bg-slate-50'}`}
                                            >
                                                <div className="font-semibold text-sm flex items-center gap-2">
                                                    <span className="w-6 h-6 rounded bg-white border border-slate-200 text-xs flex items-center justify-center text-slate-400">{index + 1}</span>
                                                    {block.componentName}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }} className="p-1.5 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Prop Editor Canvas */}
                                            {expandedBlock === block.id && (
                                                <div className="p-4 bg-white border-t border-slate-100 space-y-4">
                                                    {Object.keys(block.props).map(propKey => (
                                                        <div key={propKey} className="space-y-1">
                                                            <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wide">
                                                                <Type size={12} /> {propKey}
                                                            </label>
                                                            {typeof block.props[propKey] === 'string' ? (
                                                                <input
                                                                    type="text"
                                                                    value={block.props[propKey]}
                                                                    onChange={(e) => updateBlockProp(block.id, propKey, e.target.value)}
                                                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                                                                />
                                                            ) : (
                                                                <div className="text-xs text-slate-400 bg-slate-50 p-2 rounded border border-slate-100">
                                                                    Complex prop object. (Advanced editing coming soon)
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                    {Object.keys(block.props).length === 0 && (
                                                        <div className="text-xs text-slate-400 italic">No editable properties.</div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Live Preview Panel */}
                    <div className="xl:col-span-2 space-y-4 flex flex-col">
                        <div className="flex gap-3">
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-2xl font-bold shadow-lg shadow-primary-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                            >
                                {isSaving ? <Activity className="animate-spin" size={20} /> : <Save size={20} />}
                                {isSaving ? 'Saving...' : 'Save Layout'}
                            </button>

                            {editingSite !== 'new' && (
                                <a href={`/${formData.slug}`} target="_blank" rel="noreferrer" className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2">
                                    <ExternalLink size={20} /> Preview Live
                                </a>
                            )}
                        </div>

                        {/* Visual Preview Box */}
                        <div className="bg-slate-900 rounded-[2.5rem] p-3 shadow-2xl relative border-[12px] border-slate-800 h-[calc(100vh-340px)] flex flex-col overflow-hidden">
                            {/* Browser Bar Fake */}
                            <div className="h-8 bg-slate-800/50 mb-3 rounded-xl flex items-center px-4 gap-2">
                                <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-400"></div><div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div><div className="w-2.5 h-2.5 rounded-full bg-green-400"></div></div>
                                <div className="flex-1 text-center text-[10px] text-slate-400 font-mono bg-slate-800 rounded mx-4 py-0.5 opacity-50">/{formData.slug}</div>
                            </div>

                            <div className="flex-1 bg-white rounded-[1.5rem] overflow-y-auto relative w-full styled-scrollbar">
                                <DynamicPageRenderer layoutData={formData.page_data} />
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {websites.length === 0 && !loading && editingSite !== 'new' && (
                <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
                    <Globe size={48} className="mx-auto text-slate-300 mb-4" />
                    <h2 className="text-xl font-bold text-slate-800">No Apps Created Yet</h2>
                    <p className="text-slate-500 mt-2 mb-6 max-w-md mx-auto">Use the block-editor to create a completely custom modular website application.</p>
                    <button onClick={handleNewSite} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all">
                        Create Your First App
                    </button>
                </div>
            )}
        </div>
    );
}
