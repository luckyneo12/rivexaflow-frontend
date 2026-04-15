import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Database, LayoutList, Columns, BoxSelect,
    Plus, Settings2, GripVertical, Type, Hash,
    Calendar, CheckSquare, AlignLeft, List,
    ChevronRight, ArrowRight, Table, MonitorPlay, Save
} from 'lucide-react';

export default function CRMBuilder() {
    const [activeTab, setActiveTab] = useState('entities');

    const tabs = [
        { id: 'entities', name: 'Data Models (Entities)', icon: <Database size={18} /> },
        { id: 'fields', name: 'Custom Fields', icon: <Columns size={18} /> },
        { id: 'pipelines', name: 'Pipelines', icon: <LayoutList size={18} /> },
        { id: 'preview', name: 'Layout Preview', icon: <MonitorPlay size={18} /> },
    ];

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
            {/* Header section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <BoxSelect className="text-indigo-600" size={32} />
                        CRM Studio
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Build your bespoke application data models, fields, and pipelines without code.</p>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 overflow-x-auto max-w-full">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap ${activeTab === tab.id
                                    ? 'bg-white text-indigo-600 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                                }`}
                        >
                            {tab.icon}
                            {tab.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div className="bg-white/60 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/20 rounded-3xl p-6 md:p-8 min-h-[600px]">
                <AnimatePresence mode="wait">

                    {/* ENTITIES TAB */}
                    {activeTab === 'entities' && (
                        <motion.div
                            key="entities"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Database Models</h2>
                                    <p className="text-slate-500">Define the core objects your business operates on (e.g., Leads, Properties, Patients).</p>
                                </div>
                                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-colors">
                                    <Plus size={18} /> New Entity
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {/* Standard Entity */}
                                <EntityCard
                                    name="Contacts" description="Standard CRM contacts."
                                    fields={12} isSystem icon={<UsersIcon />} color="blue"
                                />
                                <EntityCard
                                    name="Companies" description="B2B accounts and organizations."
                                    fields={8} isSystem icon={<BuildingIcon />} color="slate"
                                />
                                {/* Custom Entities */}
                                <EntityCard
                                    name="Properties" description="Real estate listings and buildings."
                                    fields={24} icon={<HomeIcon />} color="emerald"
                                />
                                <EntityCard
                                    name="Vehicles" description="Fleet tracking and logistics data."
                                    fields={15} icon={<TruckIcon />} color="purple"
                                />
                                <EntityCard
                                    name="Support Tickets" description="Customer issues and resolutions."
                                    fields={9} icon={<TicketIcon />} color="rose"
                                />
                            </div>
                        </motion.div>
                    )}

                    {/* FIELDS TAB */}
                    {activeTab === 'fields' && (
                        <motion.div
                            key="fields"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                            className="h-full flex flex-col md:flex-row gap-8"
                        >
                            {/* Left Panel: Field Types */}
                            <div className="w-full md:w-1/3 bg-slate-50 rounded-2xl border border-slate-200 p-5 shrink-0">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                    <BoxSelect size={18} className="text-indigo-500" /> Elements
                                </h3>
                                <p className="text-xs text-slate-500 mb-6 pb-4 border-b border-slate-200">Drag and drop field types onto your Entity form.</p>

                                <div className="space-y-3">
                                    <DraggableField icon={<Type size={16} />} name="Short Text" />
                                    <DraggableField icon={<AlignLeft size={16} />} name="Long Text (Paragraph)" />
                                    <DraggableField icon={<Hash size={16} />} name="Number" />
                                    <DraggableField icon={<Calendar size={16} />} name="Date Picker" />
                                    <DraggableField icon={<List size={16} />} name="Dropdown (Select)" />
                                    <DraggableField icon={<CheckSquare size={16} />} name="Checkbox (Boolean)" />
                                </div>
                            </div>

                            {/* Right Panel: Form Builder */}
                            <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Editing Entity:</span>
                                        <select className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold text-slate-800 focus:outline-none focus:border-indigo-500">
                                            <option>Properties</option>
                                            <option>Vehicles</option>
                                            <option>Contacts</option>
                                        </select>
                                    </div>
                                    <button className="text-sm font-bold text-white bg-slate-900 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-800 transition-colors">
                                        <Save size={16} /> Save Schema
                                    </button>
                                </div>

                                <div className="p-6 flex-1 bg-slate-50/30 overflow-y-auto">
                                    <div className="max-w-2xl mx-auto space-y-4">
                                        <FieldRow name="Property Name" type="Short Text" icon={<Type size={16} />} required />
                                        <FieldRow name="Square Footage" type="Number" icon={<Hash size={16} />} />
                                        <FieldRow name="Listing Date" type="Date Picker" icon={<Calendar size={16} />} required />
                                        <FieldRow name="Property Type" type="Dropdown (Select)" icon={<List size={16} />} />

                                        {/* Drop Zone */}
                                        <div className="border-2 border-dashed border-indigo-200 bg-indigo-50/50 rounded-xl p-8 flex flex-col items-center justify-center text-indigo-400 mt-8">
                                            <Plus size={24} className="mb-2" />
                                            <span className="text-sm font-bold">Drop field here</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* PIPELINES TAB */}
                    {activeTab === 'pipelines' && (
                        <motion.div
                            key="pipelines"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">Pipeline Stages</h2>
                                    <p className="text-slate-500">Define the custom Kanban workflow stages for your entities.</p>
                                </div>
                                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-colors">
                                    <Plus size={18} /> Add Pipeline
                                </button>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden">
                                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                                    <h3 className="text-lg font-black text-slate-800">Real Estate Sales Flow</h3>
                                    <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-lg">Entity: Properties</span>
                                    <button className="ml-auto text-sm font-bold text-slate-500 hover:text-indigo-600"><Settings2 size={18} /></button>
                                </div>

                                <div className="flex items-center overflow-x-auto pb-4 gap-2">
                                    <PipelineStage name="New Listing" color="bg-slate-200" index="1" />
                                    <ArrowRight size={20} className="text-slate-300 shrink-0" />
                                    <PipelineStage name="Showing" color="bg-blue-400" index="2" />
                                    <ArrowRight size={20} className="text-slate-300 shrink-0" />
                                    <PipelineStage name="Under Offer" color="bg-amber-400" index="3" />
                                    <ArrowRight size={20} className="text-slate-300 shrink-0" />
                                    <PipelineStage name="In Escrow" color="bg-purple-400" index="4" />
                                    <ArrowRight size={20} className="text-slate-300 shrink-0" />
                                    <PipelineStage name="Sold" color="bg-green-500" index="5" />
                                    <ArrowRight size={20} className="text-slate-300 shrink-0" />
                                    <PipelineStage name="Lost/Delisted" color="bg-red-500" index="6" />

                                    <button className="shrink-0 w-32 h-20 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:text-indigo-500 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
                                        <Plus size={20} />
                                        <span className="text-xs font-bold mt-1">Add Stage</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* PREVIEW TAB */}
                    {activeTab === 'preview' && (
                        <motion.div
                            key="preview"
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="mb-6 flex justify-between items-center">
                                <h2 className="text-xl font-black text-slate-800">Mock Data Layout Preview</h2>
                                <div className="flex bg-slate-100 p-1 rounded-xl">
                                    <button className="px-4 py-1.5 text-xs font-bold bg-white shadow-sm rounded-lg text-slate-800">List View</button>
                                    <button className="px-4 py-1.5 text-xs font-bold text-slate-500">Kanban View</button>
                                </div>
                            </div>

                            {/* Faux Table Data View */}
                            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                    <h3 className="font-bold text-slate-700">Database: Properties</h3>
                                    <button className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded-lg font-bold">Add Property</button>
                                </div>
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 font-bold bg-white">
                                            <th className="p-4 pl-6">Property Name</th>
                                            <th className="p-4">Square Footage</th>
                                            <th className="p-4">Listing Date</th>
                                            <th className="p-4">Property Type</th>
                                            <th className="p-4">Stage</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        <tr className="hover:bg-slate-50">
                                            <td className="p-4 pl-6 font-bold text-slate-800">Oceanview Villa</td>
                                            <td className="p-4 text-sm text-slate-600">4,200 sqft</td>
                                            <td className="p-4 text-sm text-slate-600">Oct 12, 2026</td>
                                            <td className="p-4 text-sm text-slate-600">Residential</td>
                                            <td className="p-4"><span className="text-[10px] font-bold px-2 py-1 bg-green-100 text-green-700 rounded-lg">Sold</span></td>
                                        </tr>
                                        <tr className="hover:bg-slate-50">
                                            <td className="p-4 pl-6 font-bold text-slate-800">Downtown Loft 4B</td>
                                            <td className="p-4 text-sm text-slate-600">1,850 sqft</td>
                                            <td className="p-4 text-sm text-slate-600">Nov 05, 2026</td>
                                            <td className="p-4 text-sm text-slate-600">Commercial</td>
                                            <td className="p-4"><span className="text-[10px] font-bold px-2 py-1 bg-blue-100 text-blue-700 rounded-lg">Showing</span></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Sub-components ---

const EntityCard = ({ name, description, fields, isSystem, icon, color }) => {
    const colorClasses = {
        blue: 'bg-blue-100 text-blue-600',
        emerald: 'bg-emerald-100 text-emerald-600',
        purple: 'bg-purple-100 text-purple-600',
        rose: 'bg-rose-100 text-rose-600',
        slate: 'bg-slate-100 text-slate-600'
    }[color] || 'bg-slate-100 text-slate-600';

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-xl transition-all group flex flex-col relative">
            <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses}`}>
                    {icon}
                </div>
                {isSystem ? (
                    <span className="text-[10px] uppercase tracking-wider font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-lg">System Default</span>
                ) : (
                    <span className="text-[10px] uppercase tracking-wider font-bold bg-indigo-50 text-indigo-500 px-2 py-1 rounded-lg">Custom Model</span>
                )}
            </div>
            <h3 className="font-black text-slate-800 text-xl">{name}</h3>
            <p className="text-sm text-slate-500 mt-1 mb-6 flex-1">{description}</p>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <span className="text-sm font-bold text-slate-600 flex items-center gap-1.5"><Table size={16} className="text-slate-400" /> {fields} Fields</span>
                <button className="text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">Edit Config <ChevronRight size={16} /></button>
            </div>
        </div>
    );
};

const DraggableField = ({ icon, name }) => (
    <div className="bg-white border border-slate-200 p-3 rounded-xl flex items-center gap-3 cursor-grab hover:border-indigo-300 hover:shadow-sm transition-all text-slate-700 font-semibold text-sm">
        <GripVertical size={16} className="text-slate-300" />
        <span className="p-1.5 bg-slate-50 rounded-lg text-slate-500">{icon}</span>
        {name}
    </div>
);

const FieldRow = ({ name, type, icon, required }) => (
    <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 hover:border-indigo-300 transition-colors group">
        <GripVertical size={20} className="text-slate-300 cursor-grab opacity-50 group-hover:opacity-100" />
        <div className="flex-1">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                {name}
                {required && <span className="text-[10px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded font-black">*REQ</span>}
            </h4>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-bold text-slate-500">
            {icon} {type}
        </div>
        <button className="text-slate-400 hover:text-indigo-600 ml-2"><Settings2 size={16} /></button>
    </div>
);

const PipelineStage = ({ name, color, index }) => (
    <div className="shrink-0 w-40 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm group">
        <div className={`h-2 w-full ${color}`}></div>
        <div className="p-3">
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-black text-slate-400">STAGE {index}</span>
                <button className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-600"><Settings2 size={14} /></button>
            </div>
            <h4 className="font-bold text-slate-800 text-sm truncate">{name}</h4>
        </div>
    </div>
);

// Minimal hardcoded icons for EntityCards
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
const BuildingIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2" /><path d="M9 22v-4h6v4" /><path d="M8 6h.01" /><path d="M16 6h.01" /><path d="M12 6h.01" /><path d="M12 10h.01" /><path d="M12 14h.01" /><path d="M16 10h.01" /><path d="M16 14h.01" /><path d="M8 10h.01" /><path d="M8 14h.01" /></svg>
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
const TruckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11" /><path d="M14 9h4l4 4v5c0 .6-.4 1-1 1h-2" /><circle cx="7" cy="18" r="2" /><path d="M15 18H9" /><circle cx="17" cy="18" r="2" /></svg>
const TicketIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /><path d="M13 5v2" /><path d="M13 17v2" /><path d="M13 11v2" /></svg>
