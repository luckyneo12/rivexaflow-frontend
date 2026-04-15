import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bot, Users, Send, MessageSquare, Bell, Plus, Trash2,
    Edit3, Check, X, Upload, Play, Pause, StopCircle,
    RefreshCcw, ChevronRight, Save, Loader2, Search
} from 'lucide-react';
import { io } from 'socket.io-client';
import apiAxios from '../../lib/axios'; // configured axios with tokens

const NODE_URL = import.meta.env.VITE_NODE_URL || 'http://127.0.0.1:3001';

// ─── API Helpers ──────────────────────────────────────────────────────────────
const api = {
    get: async (path) => {
        const url = path.startsWith('/api') ? path : `/api${path}`;
        const res = await apiAxios.get(url);
        return res.data;
    },
    post: async (path, data) => {
        const url = path.startsWith('/api') ? path : `/api${path}`;
        const res = await apiAxios.post(url, data);
        return res.data;
    },
    put: async (path, data) => {
        const url = path.startsWith('/api') ? path : `/api${path}`;
        const res = await apiAxios.put(url, data);
        return res.data;
    },
    del: async (path) => {
        const url = path.startsWith('/api') ? path : `/api${path}`;
        const res = await apiAxios.delete(url);
        return res.data;
    },
    upload: async (path, formData) => {
        const url = path.startsWith('/api') ? path : `/api${path}`;
        const res = await apiAxios.post(url, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data;
    },
};

// ─── Tab Components ───────────────────────────────────────────────────────────

/** Chatbot / FAQ Manager */
function ChatbotTab() {
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ trigger_type: 'contains', trigger_value: '', reply_type: 'text', reply_text: '', priority: 0, is_active: true });

    const fetchFaqs = async () => {
        setLoading(true);
        try { const r = await api.get('/api/faq'); setFaqs(r.data || []); } catch (e) { }
        setLoading(false);
    };

    useEffect(() => { fetchFaqs(); }, []);

    const handleSave = async () => {
        try {
            if (editingId) await api.put(`/api/faq/${editingId}`, form);
            else await api.post('/api/faq', form);
            setShowForm(false); setEditingId(null);
            setForm({ trigger_type: 'contains', trigger_value: '', reply_type: 'text', reply_text: '', priority: 0, is_active: true });
            fetchFaqs();
        } catch (e) { alert('Save failed'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this rule?')) return;
        await api.del(`/api/faq/${id}`);
        fetchFaqs();
    };

    const handleToggle = async (id) => {
        await api.post(`/api/faq/${id}/toggle`, {});
        fetchFaqs();
    };

    const startEdit = (faq) => {
        setForm({ trigger_type: faq.trigger_type, trigger_value: faq.trigger_value, reply_type: faq.reply_type, reply_text: faq.reply_text || '', priority: faq.priority, is_active: !!faq.is_active });
        setEditingId(faq.id); setShowForm(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-black text-slate-800">Chatbot / Auto-Reply Rules</h2>
                    <p className="text-sm text-slate-400 mt-1">When a message matches a keyword, an automatic reply is sent.</p>
                </div>
                <button onClick={() => { setShowForm(true); setEditingId(null); setForm({ trigger_type: 'contains', trigger_value: '', reply_type: 'text', reply_text: '', priority: 0, is_active: true }); }}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-green-700 transition-colors">
                    <Plus size={18} /> Add Rule
                </button>
            </div>

            {/* Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-lg space-y-4">
                        <h3 className="font-bold text-slate-700">{editingId ? 'Edit Rule' : 'New Auto-Reply Rule'}</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Match Type</label>
                                <select className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                    value={form.trigger_type} onChange={e => setForm(p => ({ ...p, trigger_type: e.target.value }))}>
                                    <option value="contains">Contains</option>
                                    <option value="exact">Exact Match</option>
                                    <option value="starts_with">Starts With</option>
                                    <option value="regex">Regex</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Trigger Keyword</label>
                                <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                    placeholder="e.g. hello, price, order" value={form.trigger_value}
                                    onChange={e => setForm(p => ({ ...p, trigger_value: e.target.value }))} />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Auto Reply Message</label>
                            <textarea rows={3} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                placeholder="Type the reply text here..." value={form.reply_text}
                                onChange={e => setForm(p => ({ ...p, reply_text: e.target.value }))} />
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-medium transition-colors"><X size={16} className="inline mr-1" />Cancel</button>
                            <button onClick={handleSave} className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-green-700 transition-colors"><Save size={16} /> Save Rule</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FAQ List */}
            {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-slate-300" size={32} /></div> : (
                <div className="space-y-3">
                    {faqs.length === 0 && <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">No chatbot rules yet. Add your first one!</div>}
                    {faqs.map(faq => (
                        <div key={faq.id} className={`bg-white border rounded-2xl p-5 flex items-start gap-4 transition-all ${faq.is_active ? 'border-slate-200' : 'border-slate-100 opacity-60'}`}>
                            <div className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${faq.is_active ? 'bg-green-400' : 'bg-slate-200'}`} />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-bold">{faq.trigger_type}</span>
                                    <span className="font-bold text-slate-800 truncate">{faq.trigger_value}</span>
                                </div>
                                <p className="text-sm text-slate-500 line-clamp-2">{faq.reply_text}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <button onClick={() => handleToggle(faq.id)} className={`p-2 rounded-xl ${faq.is_active ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'} transition-colors`} title={faq.is_active ? 'Disable' : 'Enable'}>{faq.is_active ? <Check size={15} /> : <X size={15} />}</button>
                                <button onClick={() => startEdit(faq)} className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors"><Edit3 size={15} /></button>
                                <button onClick={() => handleDelete(faq.id)} className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-xl transition-colors"><Trash2 size={15} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/** Contacts Manager */
function ContactsTab() {
    const [contacts, setContacts] = useState([]);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ phone_number: '', name: '', email: '', tags: '' });
    const fileRef = useRef();

    const fetchContacts = async () => {
        setLoading(true);
        try {
            const r = await api.get(`/api/contacts?search=${search}&limit=100`);
            setContacts(r.contacts || []); setTotal(r.total || 0);
        } catch (e) { }
        setLoading(false);
    };

    useEffect(() => { fetchContacts(); }, [search]);

    const handleSave = async () => {
        try { await api.post('/api/contacts', form); setShowForm(false); setForm({ phone_number: '', name: '', email: '', tags: '' }); fetchContacts(); }
        catch (e) { alert('Save failed'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete contact?')) return;
        await api.del(`/api/contacts/${id}`); fetchContacts();
    };

    const handleCSV = async (e) => {
        const file = e.target.files[0]; if (!file) return;
        const fd = new FormData(); fd.append('file', file);
        const r = await api.upload('/api/contacts/import-csv', fd);
        alert(`Imported: ${r.imported}, Failed: ${r.failed}`); fetchContacts();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-3 justify-between items-center">
                <div>
                    <h2 className="text-xl font-black text-slate-800">Contacts</h2>
                    <p className="text-sm text-slate-400 mt-1">{total} saved contacts</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => fileRef.current.click()} className="flex items-center gap-2 border border-slate-200 bg-white text-slate-600 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-colors">
                        <Upload size={16} /> Import CSV
                    </button>
                    <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSV} />
                    <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-green-700 transition-colors">
                        <Plus size={18} /> Add Contact
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    placeholder="Search by name or phone..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {/* Add Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-lg space-y-4">
                        <h3 className="font-bold text-slate-700">New Contact</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {[['phone_number', 'Phone Number *', '+919876543210'], ['name', 'Name', 'John Doe'], ['email', 'Email', 'john@example.com'], ['tags', 'Tags (comma separated)', 'lead, vip']].map(([k, l, ph]) => (
                                <div key={k}>
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">{l}</label>
                                    <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                        placeholder={ph} value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} />
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-medium">Cancel</button>
                            <button onClick={handleSave} className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-green-700"><Save size={16} /> Save</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* List */}
            {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-slate-300" size={32} /></div> : (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-5 py-3 text-xs font-black text-slate-500 uppercase tracking-wider">Name</th>
                                <th className="text-left px-5 py-3 text-xs font-black text-slate-500 uppercase tracking-wider">Phone</th>
                                <th className="text-left px-5 py-3 text-xs font-black text-slate-500 uppercase tracking-wider">Tags</th>
                                <th className="px-5 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {contacts.length === 0 && <tr><td colSpan={4} className="text-center py-10 text-slate-400">No contacts yet</td></tr>}
                            {contacts.map(c => (
                                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-5 py-3.5 font-semibold text-slate-800">{c.name || '—'}</td>
                                    <td className="px-5 py-3.5 text-slate-500 font-mono text-xs">{c.phone_number}</td>
                                    <td className="px-5 py-3.5">
                                        {c.tags ? c.tags.split(',').map(t => <span key={t} className="inline-block mr-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">{t.trim()}</span>) : '—'}
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        <button onClick={() => handleDelete(c.id)} className="p-1.5 bg-red-50 text-red-400 hover:bg-red-100 rounded-lg transition-colors"><Trash2 size={14} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

/** Mass Send Campaigns */
function MassSendTab() {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState({});
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', message: '', recipients: '', delay_min_ms: 3000, delay_max_ms: 8000 });
    const socketRef = useRef(null);

    useEffect(() => {
        fetchCampaigns();
        const sock = io(NODE_URL);
        socketRef.current = sock;
        sock.on('mass_send_progress', (data) => {
            setCampaigns(prev => prev.map(c => c.id === data.campaignId ? { ...c, sent_count: (c.sent_count || 0) + (data.status === 'sent' ? 1 : 0), failed_count: (c.failed_count || 0) + (data.status === 'failed' ? 1 : 0) } : c));
        });
        sock.on('mass_send_complete', () => fetchCampaigns());
        return () => sock.close();
    }, []);

    const fetchCampaigns = async () => {
        setLoading(true);
        try { const r = await api.get('/api/mass-send'); setCampaigns(r.data || []); } catch (e) { }
        setLoading(false);
    };

    const handleCreate = async () => {
        try {
            const recipients = form.recipients.split('\n').map(l => l.trim()).filter(Boolean).map(line => {
                const parts = line.split(','); return { phone: parts[0]?.trim(), name: parts[1]?.trim() || null };
            });
            const r = await api.post('/api/mass-send', { ...form, recipients });
            setShowForm(false);
            setCampaigns(prev => [r.data, ...prev]);
        } catch (e) { alert('Failed to create campaign'); }
    };

    const startCampaign = async (id) => {
        await api.post(`/api/mass-send/${id}/start`, {}); fetchCampaigns();
    };
    const pauseCampaign = async (id) => {
        await api.post(`/api/mass-send/${id}/pause`, {}); fetchCampaigns();
    };
    const cancelCampaign = async (id) => {
        if (!confirm('Cancel this campaign?')) return;
        await api.post(`/api/mass-send/${id}/cancel`, {}); fetchCampaigns();
    };

    const statusColor = { pending: 'yellow', running: 'blue', paused: 'orange', completed: 'green', cancelled: 'red' };
    const pct = (c) => c.total_count ? Math.round(((c.sent_count || 0) / c.total_count) * 100) : 0;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-black text-slate-800">Mass Messaging Campaigns</h2>
                    <p className="text-sm text-slate-400 mt-1">Send bulk messages with anti-ban rate limiting</p>
                </div>
                <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-green-700 transition-colors">
                    <Plus size={18} /> New Campaign
                </button>
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-lg space-y-4">
                        <h3 className="font-bold text-slate-700">New Campaign</h3>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Campaign Name</label>
                            <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                placeholder="Summer Promo 2025" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Message</label>
                            <textarea rows={3} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                placeholder="Hello! Check out our latest offer..." value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Recipients (one per line: phone, name)</label>
                            <textarea rows={5} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-400"
                                placeholder={`919876543210, John\n919876543211, Priya`} value={form.recipients} onChange={e => setForm(p => ({ ...p, recipients: e.target.value }))} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {[['delay_min_ms', 'Min Delay (ms)', 3000], ['delay_max_ms', 'Max Delay (ms)', 8000]].map(([k, l, def]) => (
                                <div key={k}>
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">{l}</label>
                                    <input type="number" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                        value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: parseInt(e.target.value) }))} />
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-slate-400">💡 Higher delays = less ban risk. Recommended minimum 3000ms.</p>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-medium">Cancel</button>
                            <button onClick={handleCreate} className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-green-700"><Save size={16} />Create</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="space-y-4">
                {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-slate-300" size={32} /></div> : (
                    campaigns.length === 0 ? <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">No campaigns yet</div> :
                        campaigns.map(c => (
                            <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-slate-800">{c.name}</h3>
                                        <p className="text-sm text-slate-400 mt-0.5 line-clamp-1">{c.message}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${c.status === 'running' ? 'bg-blue-100 text-blue-600' : c.status === 'completed' ? 'bg-green-100 text-green-600' : c.status === 'paused' ? 'bg-orange-100 text-orange-600' : c.status === 'cancelled' ? 'bg-red-100 text-red-500' : 'bg-slate-100 text-slate-500'}`}>{c.status}</span>
                                </div>

                                {/* Progress */}
                                <div>
                                    <div className="flex justify-between text-xs text-slate-500 font-bold mb-1.5">
                                        <span>{c.sent_count || 0} / {c.total_count} sent</span>
                                        <span>{pct(c)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${pct(c)}%` }} />
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    {c.status === 'pending' && <button onClick={() => startCampaign(c.id)} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-700 transition-colors"><Play size={14} /> Start</button>}
                                    {c.status === 'running' && <button onClick={() => pauseCampaign(c.id)} className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-amber-600 transition-colors"><Pause size={14} /> Pause</button>}
                                    {c.status === 'paused' && <button onClick={() => startCampaign(c.id)} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-700 transition-colors"><Play size={14} /> Resume</button>}
                                    {['pending', 'running', 'paused'].includes(c.status) && <button onClick={() => cancelCampaign(c.id)} className="flex items-center gap-2 bg-red-50 text-red-500 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors"><StopCircle size={14} /> Cancel</button>}
                                </div>
                            </div>
                        ))
                )}
            </div>
        </div>
    );
}

/** Conversations List */
function ConversationsTab() {
    const [conversations, setConversations] = useState([]);
    const [selected, setSelected] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msgText, setMsgText] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        const fetchConvs = async () => {
            setLoading(true);
            try {
                const res = await apiAxios.get('/whatsapp/chats');
                setConversations(res.data.conversations || []);
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        fetchConvs();
    }, []);

    const openConversation = async (phone) => {
        setSelected(phone);
        try {
            const r = await apiAxios.get(`/whatsapp/chats/${phone}/messages`);
            setMessages(r.data.messages || []);
        } catch (e) {
            console.error(e);
        }
    };

    const sendMessage = async () => {
        if (!msgText.trim() || !selected) return;
        setSending(true);
        try {
            await apiAxios.post('/whatsapp/chats/send', { to: selected, message: msgText });
            setMessages(prev => [...prev, { direction: 'out', content: msgText, timestamp: new Date(), is_bot_message: 0 }]);
            setMsgText('');
        } catch (e) {
            alert('Send failed: ' + (e.response?.data?.message || e.message));
        }
        setSending(false);
    };

    return (
        <div className="flex gap-6 h-[600px]">
            {/* Conversation List */}
            <div className="w-72 shrink-0 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="p-4 border-b border-slate-100 font-bold text-slate-700 text-sm uppercase tracking-wider">Conversations</div>
                <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                    {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin text-slate-200" size={24} /></div> :
                        conversations.length === 0 ? <div className="text-center py-8 text-sm text-slate-400">No conversations</div> :
                            conversations.map(c => (
                                <button key={c.phone_number} onClick={() => openConversation(c.phone_number)}
                                    className={`w-full text-left px-4 py-3.5 hover:bg-slate-50 transition-colors ${selected === c.phone_number ? 'bg-green-50 border-r-2 border-green-500' : ''}`}>
                                    <div className="flex justify-between items-start">
                                        <span className="font-bold text-slate-800 text-sm truncate">{c.contact_name_saved || c.contact_name || c.phone_number}</span>
                                        {c.unread_count > 0 && <span className="ml-2 w-5 h-5 bg-green-500 text-white rounded-full text-[10px] flex items-center justify-center shrink-0 font-bold">{c.unread_count}</span>}
                                    </div>
                                    <p className="text-xs text-slate-400 mt-0.5 truncate">{c.last_message}</p>
                                </button>
                            ))
                    }
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
                {!selected ? (
                    <div className="flex-1 flex items-center justify-center text-slate-300 text-center">
                        <div><MessageSquare size={48} className="mx-auto mb-3" /><p className="font-bold text-slate-400">Select a conversation</p></div>
                    </div>
                ) : (
                    <>
                        <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-800">{selected}</div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {messages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.direction === 'out' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm ${msg.direction === 'out' ? 'bg-green-500 text-white rounded-br-sm' : 'bg-slate-100 text-slate-800 rounded-bl-sm'}`}>
                                        {msg.is_bot_message ? <span className="text-[10px] opacity-70 block mb-1">🤖 Auto-reply</span> : null}
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-slate-100 flex gap-3">
                            <input className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                placeholder="Type a message..." value={msgText} onChange={e => setMsgText(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()} />
                            <button onClick={sendMessage} disabled={sending} className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center gap-2">
                                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

/** Welcome Message */
function WelcomeTab() {
    const [current, setCurrent] = useState(null);
    const [form, setForm] = useState({ message: '', delay_seconds: 1, is_active: true });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            try { const r = await api.get('/api/welcome-message'); setCurrent(r.data); if (r.data) setForm({ message: r.data.message, delay_seconds: r.data.delay_seconds, is_active: !!r.data.is_active }); } catch (e) { }
            setLoading(false);
        };
        fetch();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try { await api.post('/api/welcome-message', form); alert('Welcome message saved!'); } catch (e) { alert('Save failed'); }
        setSaving(false);
    };

    const handleDisable = async () => {
        await api.del('/api/welcome-message'); setCurrent(null); setForm({ message: '', delay_seconds: 1, is_active: true });
    };

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h2 className="text-xl font-black text-slate-800">Welcome Message</h2>
                <p className="text-sm text-slate-400 mt-1">Automatically sent to first-time contacts when they message you.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-100">
                    <div className={`w-3 h-3 rounded-full ${form.is_active ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                    <span className="text-sm font-bold text-green-700">{form.is_active ? 'Welcome message is ACTIVE' : 'Welcome message is DISABLED'}</span>
                    <label className="ml-auto relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                </div>

                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Welcome Message Text</label>
                    <textarea rows={4} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                        placeholder="Hi! 👋 Welcome to our WhatsApp. We'll get back to you shortly!" value={form.message}
                        onChange={e => setForm(p => ({ ...p, message: e.target.value }))} />
                </div>

                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Delay before sending (seconds)</label>
                    <input type="number" min={0} max={60} className="w-32 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                        value={form.delay_seconds} onChange={e => setForm(p => ({ ...p, delay_seconds: parseInt(e.target.value) }))} />
                </div>

                <div className="flex gap-3 pt-2">
                    <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-green-700 disabled:opacity-50 transition-colors">
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Welcome Message
                    </button>
                    {current?.is_active && <button onClick={handleDisable} className="flex items-center gap-2 bg-red-50 text-red-500 px-5 py-2.5 rounded-xl font-bold hover:bg-red-100 transition-colors"><X size={16} /> Disable</button>}
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
const TABS = [
    { id: 'chatbot', label: 'Chatbot / FAQ', icon: <Bot size={18} /> },
    { id: 'contacts', label: 'Contacts', icon: <Users size={18} /> },
    { id: 'mass-send', label: 'Mass Send', icon: <Send size={18} /> },
    { id: 'conversations', label: 'Conversations', icon: <MessageSquare size={18} /> },
    { id: 'welcome', label: 'Welcome Msg', icon: <Bell size={18} /> },
];

export default function WhatsAppAutomation() {
    const [tab, setTab] = useState('chatbot');

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-br from-green-600 to-emerald-700 p-8 rounded-[2rem] text-white shadow-2xl shadow-green-200 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, white 0%, transparent 60%)' }} />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <MessageSquare size={22} className="text-green-200" />
                        <span className="text-xs font-black uppercase tracking-[0.2em] text-green-100">WhatsApp Automation</span>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight mb-2">WhatsApp Automation Hub</h1>
                    <p className="text-green-100 font-medium text-sm">Chatbot rules, mass campaigns, contacts, and conversations — all in one place.</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 flex-wrap">
                {TABS.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${tab === t.id ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
                {tab === 'chatbot' && <ChatbotTab />}
                {tab === 'contacts' && <ContactsTab />}
                {tab === 'mass-send' && <MassSendTab />}
                {tab === 'conversations' && <ConversationsTab />}
                {tab === 'welcome' && <WelcomeTab />}
            </div>
        </div>
    );
}
