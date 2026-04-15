import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Plus, Search, Download, Filter, X, ChevronLeft, ChevronRight,
    Phone, Mail, Tag, MoreVertical, Trash2, Edit3, CheckCircle2,
    TrendingUp, UserCheck, UserX, Zap, MessageCircle, Globe, FileDown
} from 'lucide-react';
import { useStore } from '../../store';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const STATUS_CONFIG = {
    new: { label: 'New', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    contacted: { label: 'Contacted', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    qualified: { label: 'Qualified', color: 'bg-purple-100 text-purple-700 border-purple-200' },
    proposal: { label: 'Proposal', color: 'bg-orange-100 text-orange-700 border-orange-200' },
    won: { label: 'Won', color: 'bg-green-100 text-green-700 border-green-200' },
    lost: { label: 'Lost', color: 'bg-red-100 text-red-700 border-red-200' },
};

const SOURCE_CONFIG = {
    manual: { label: 'Manual', icon: <Users size={12} /> },
    whatsapp: { label: 'WhatsApp', icon: <MessageCircle size={12} /> },
    form: { label: 'Form', icon: <CheckCircle2 size={12} /> },
    import: { label: 'Import', icon: <FileDown size={12} /> },
    website: { label: 'Website', icon: <Globe size={12} /> },
};

export default function LeadManager() {
    const { token } = useStore();

    // ─── Data State ─────────────────────────────────────────────────
    const [leads, setLeads] = useState([]);
    const [stats, setStats] = useState({ total: 0, new: 0, contacted: 0, qualified: 0, won: 0, lost: 0 });
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [loading, setLoading] = useState(true);

    // ─── Filter State ────────────────────────────────────────────────
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterSource, setFilterSource] = useState('');
    const [page, setPage] = useState(1);

    // ─── Modal State ─────────────────────────────────────────────────
    const [showAddModal, setShowAddModal] = useState(false);
    const [editLead, setEditLead] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // ─── Form State ──────────────────────────────────────────────────
    const defaultForm = { name: '', phone: '', email: '', source: 'manual', status: 'new', notes: '', tags: '' };
    const [form, setForm] = useState(defaultForm);

    // ─── API Helpers ─────────────────────────────────────────────────
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    const fetchLeads = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page });
            if (search) params.set('search', search);
            if (filterStatus) params.set('status', filterStatus);
            if (filterSource) params.set('source', filterSource);

            const res = await fetch(`${API_BASE}/leads?${params}`, { headers: authHeaders });
            const data = await res.json();
            if (data.status === 'success') {
                setLeads(data.data.data || []);
                setStats(data.stats || {});
                setPagination({
                    current_page: data.data.current_page,
                    last_page: data.data.last_page,
                    total: data.data.total,
                });
            }
        } catch (err) {
            console.error('Failed to fetch leads:', err);
        } finally {
            setLoading(false);
        }
    }, [search, filterStatus, filterSource, page, token]);

    useEffect(() => { fetchLeads(); }, [fetchLeads]);

    // ─── Submit Lead (Create / Update) ────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                ...form,
                tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            };

            const url = editLead ? `${API_BASE}/leads/${editLead.id}` : `${API_BASE}/leads`;
            const method = editLead ? 'PUT' : 'POST';

            const res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(payload) });
            const data = await res.json();

            if (data.status === 'success') {
                setShowAddModal(false);
                setEditLead(null);
                setForm(defaultForm);
                fetchLeads();
            }
        } catch (err) {
            console.error('Failed to save lead:', err);
        } finally {
            setSubmitting(false);
        }
    };

    // ─── Update Lead Status (inline) ─────────────────────────────────
    const updateStatus = async (lead, status) => {
        try {
            await fetch(`${API_BASE}/leads/${lead.id}`, {
                method: 'PUT',
                headers: authHeaders,
                body: JSON.stringify({ status }),
            });
            fetchLeads();
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    // ─── Delete Lead ─────────────────────────────────────────────────
    const deleteLead = async (id) => {
        setDeletingId(id);
        try {
            await fetch(`${API_BASE}/leads/${id}`, { method: 'DELETE', headers: authHeaders });
            fetchLeads();
        } catch (err) {
            console.error('Failed to delete lead:', err);
        } finally {
            setDeletingId(null);
            setOpenMenuId(null);
        }
    };

    // ─── CSV Export ──────────────────────────────────────────────────
    const exportCSV = async () => {
        const params = new URLSearchParams();
        if (filterStatus) params.set('status', filterStatus);
        if (filterSource) params.set('source', filterSource);

        const res = await fetch(`${API_BASE}/leads-export?${params}`, { headers: { Authorization: `Bearer ${token}` } });
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `leads_${Date.now()}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    // ─── Open Edit Modal ─────────────────────────────────────────────
    const openEdit = (lead) => {
        setEditLead(lead);
        setForm({
            name: lead.name,
            phone: lead.phone || '',
            email: lead.email || '',
            source: lead.source,
            status: lead.status,
            notes: lead.notes || '',
            tags: Array.isArray(lead.tags) ? lead.tags.join(', ') : '',
        });
        setShowAddModal(true);
        setOpenMenuId(null);
    };

    // ─── Stat Cards ──────────────────────────────────────────────────
    const statCards = [
        { label: 'Total Leads', value: stats.total, icon: <Users size={20} />, color: 'from-indigo-500 to-purple-600' },
        { label: 'New', value: stats.new, icon: <Zap size={20} />, color: 'from-blue-500 to-cyan-500' },
        { label: 'Contacted', value: stats.contacted, icon: <Phone size={20} />, color: 'from-yellow-500 to-orange-500' },
        { label: 'Qualified', value: stats.qualified, icon: <TrendingUp size={20} />, color: 'from-purple-500 to-pink-500' },
        { label: 'Won', value: stats.won, icon: <UserCheck size={20} />, color: 'from-green-500 to-emerald-600' },
        { label: 'Lost', value: stats.lost, icon: <UserX size={20} />, color: 'from-red-400 to-rose-600' },
    ];

    return (
        <div className="space-y-6">
            {/* ─── Page Header ─────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Users className="text-indigo-500" size={28} /> Lead Manager
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Track, manage, and export your leads</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={exportCSV}
                        className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 text-sm font-medium transition-all"
                    >
                        <Download size={16} /> Export CSV
                    </button>
                    <button
                        onClick={() => { setEditLead(null); setForm(defaultForm); setShowAddModal(true); }}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-sm font-semibold transition-all shadow-lg shadow-indigo-200"
                    >
                        <Plus size={16} /> Add Lead
                    </button>
                </div>
            </div>

            {/* ─── Stats Cards ──────────────────────────────────────── */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {statCards.map((card) => (
                    <motion.div
                        key={card.label}
                        whileHover={{ y: -3 }}
                        className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 cursor-default"
                        onClick={() => card.label !== 'Total Leads' && setFilterStatus(card.label.toLowerCase())}
                    >
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white mb-3`}>
                            {card.icon}
                        </div>
                        <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{card.label}</div>
                    </motion.div>
                ))}
            </div>

            {/* ─── Filters Row ──────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex flex-col md:flex-row gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name, phone or email..."
                            value={search}
                            onChange={e => { setSearch(e.target.value); setPage(1); }}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={filterStatus}
                        onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
                        className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 bg-white"
                    >
                        <option value="">All Status</option>
                        {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>

                    {/* Source Filter */}
                    <select
                        value={filterSource}
                        onChange={e => { setFilterSource(e.target.value); setPage(1); }}
                        className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 bg-white"
                    >
                        <option value="">All Sources</option>
                        {Object.entries(SOURCE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>

                    {/* Clear Filters */}
                    {(search || filterStatus || filterSource) && (
                        <button
                            onClick={() => { setSearch(''); setFilterStatus(''); setFilterSource(''); setPage(1); }}
                            className="flex items-center gap-1.5 px-4 py-2.5 text-rose-500 hover:bg-rose-50 rounded-xl text-sm font-medium transition-all border border-rose-200"
                        >
                            <X size={14} /> Clear
                        </button>
                    )}
                </div>
            </div>

            {/* ─── Leads Table ──────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20 text-slate-400">
                        <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full mr-3" />
                        Loading leads...
                    </div>
                ) : leads.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <Users size={48} className="mb-4 opacity-30" />
                        <p className="text-lg font-medium">No leads found</p>
                        <p className="text-sm mt-1">Add your first lead to get started</p>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="mt-4 px-5 py-2.5 bg-indigo-600 text-white rounded-2xl text-sm font-semibold hover:bg-indigo-700 transition-all"
                        >
                            + Add Lead
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100">
                                        <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                                        <th className="text-left py-4 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                                        <th className="text-left py-4 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Source</th>
                                        <th className="text-left py-4 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="text-left py-4 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tags</th>
                                        <th className="text-left py-4 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                                        <th className="py-4 px-4 w-12"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {leads.map((lead) => (
                                        <motion.tr
                                            key={lead.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-slate-50/50 transition-colors group"
                                        >
                                            {/* Name */}
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                                                        {lead.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="font-medium text-slate-900 text-sm">{lead.name}</span>
                                                </div>
                                            </td>

                                            {/* Contact */}
                                            <td className="py-4 px-4">
                                                <div className="space-y-0.5">
                                                    {lead.phone && (
                                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <Phone size={11} /> {lead.phone}
                                                        </div>
                                                    )}
                                                    {lead.email && (
                                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <Mail size={11} /> {lead.email}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Source */}
                                            <td className="py-4 px-4">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                                                    {SOURCE_CONFIG[lead.source]?.icon}
                                                    {SOURCE_CONFIG[lead.source]?.label || lead.source}
                                                </span>
                                            </td>

                                            {/* Status (inline editable) */}
                                            <td className="py-4 px-4">
                                                <select
                                                    value={lead.status}
                                                    onChange={e => updateStatus(lead, e.target.value)}
                                                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer focus:outline-none ${STATUS_CONFIG[lead.status]?.color}`}
                                                >
                                                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                                                        <option key={k} value={k}>{v.label}</option>
                                                    ))}
                                                </select>
                                            </td>

                                            {/* Tags */}
                                            <td className="py-4 px-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {Array.isArray(lead.tags) && lead.tags.slice(0, 2).map((tag, i) => (
                                                        <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs">
                                                            <Tag size={9} />{tag}
                                                        </span>
                                                    ))}
                                                    {Array.isArray(lead.tags) && lead.tags.length > 2 && (
                                                        <span className="text-xs text-slate-400">+{lead.tags.length - 2}</span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Date */}
                                            <td className="py-4 px-4 text-xs text-slate-400 whitespace-nowrap">
                                                {new Date(lead.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </td>

                                            {/* Actions Menu */}
                                            <td className="py-4 px-4 relative">
                                                <button
                                                    onClick={() => setOpenMenuId(openMenuId === lead.id ? null : lead.id)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    <MoreVertical size={16} />
                                                </button>
                                                <AnimatePresence>
                                                    {openMenuId === lead.id && (
                                                        <motion.div
                                                            initial={{ opacity: 0, scale: 0.9, y: -5 }}
                                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                                            exit={{ opacity: 0, scale: 0.9, y: -5 }}
                                                            className="absolute right-8 top-2 z-50 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 min-w-[130px]"
                                                        >
                                                            <button
                                                                onClick={() => openEdit(lead)}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
                                                            >
                                                                <Edit3 size={14} /> Edit
                                                            </button>
                                                            <button
                                                                onClick={() => deleteLead(lead.id)}
                                                                disabled={deletingId === lead.id}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                            >
                                                                <Trash2 size={14} /> {deletingId === lead.id ? 'Deleting...' : 'Delete'}
                                                            </button>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination.last_page > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                                <p className="text-sm text-slate-500">
                                    Showing {leads.length} of {pagination.total} leads
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <span className="text-sm font-medium text-slate-700 px-2">
                                        Page {pagination.current_page} / {pagination.last_page}
                                    </span>
                                    <button
                                        onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))}
                                        disabled={page === pagination.last_page}
                                        className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* ─── Add/Edit Lead Modal ───────────────────────────────── */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={e => e.target === e.currentTarget && setShowAddModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 30, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 30, scale: 0.95 }}
                            className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editLead ? '✏️ Edit Lead' : '➕ Add New Lead'}
                                </h2>
                                <button
                                    onClick={() => { setShowAddModal(false); setEditLead(null); setForm(defaultForm); }}
                                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Lead name"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
                                    />
                                </div>

                                {/* Phone + Email */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                                        <input
                                            type="tel"
                                            placeholder="+91 98765 43210"
                                            value={form.phone}
                                            onChange={e => setForm({ ...form, phone: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                        <input
                                            type="email"
                                            placeholder="email@example.com"
                                            value={form.email}
                                            onChange={e => setForm({ ...form, email: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Source + Status */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Source</label>
                                        <select
                                            value={form.source}
                                            onChange={e => setForm({ ...form, source: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 bg-white"
                                        >
                                            {Object.entries(SOURCE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                                        <select
                                            value={form.status}
                                            onChange={e => setForm({ ...form, status: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 bg-white"
                                        >
                                            {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* Tags */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Tags <span className="text-slate-400 font-normal">(comma separated)</span></label>
                                    <input
                                        type="text"
                                        placeholder="e.g. hot-lead, real-estate, mumbai"
                                        value={form.tags}
                                        onChange={e => setForm({ ...form, tags: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
                                    />
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                                    <textarea
                                        rows={3}
                                        placeholder="Any notes about this lead..."
                                        value={form.notes}
                                        onChange={e => setForm({ ...form, notes: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all resize-none"
                                    />
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold text-sm transition-all shadow-lg shadow-indigo-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {submitting
                                        ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
                                        : <>{editLead ? '✓ Update Lead' : '+ Save Lead'}</>
                                    }
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Close dropdown on outside click */}
            {openMenuId && (
                <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)} />
            )}
        </div>
    );
}
