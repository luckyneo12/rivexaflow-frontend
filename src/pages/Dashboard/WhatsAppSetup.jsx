import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { io } from 'socket.io-client';
import { useStore } from '../../store';
import api from '../../lib/axios';
import {
    Phone, RefreshCw, Unplug, CheckCircle2, AlertCircle,
    Shield, Users, Plus, X, Trash2, ArrowRight
} from 'lucide-react';

const NODE_URL = import.meta.env.VITE_NODE_URL || 'http://localhost:3001';

export default function WhatsAppSetup() {
    const { user, token } = useStore();
    const [activeTab, setActiveTab] = useState('my-setup'); // my-setup, accessible, company
    const isAdmin = user?.role === 'admin' || user?.role === 'owner';

    // ─── State ──────────────────────────────────────────────────────
    const [myInstance, setMyInstance] = useState(null);
    const [qrCode, setQrCode] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);

    const [accessibleInstances, setAccessibleInstances] = useState([]);
    const [companyUsers, setCompanyUsers] = useState([]);

    // Modals
    const [showGrantModal, setShowGrantModal] = useState(false);
    const [selectedInstanceId, setSelectedInstanceId] = useState(null);
    const [delegateMode, setDelegateMode] = useState(false); // true if delegating an accessible instance

    // Forms
    const [grantForm, setGrantForm] = useState({ granted_to_user_id: '', can_delegate: false });

    // Socket
    const socketRef = useRef(null);

    // ─── Init Data ──────────────────────────────────────────────────
    useEffect(() => {
        fetchMyInstance();
        fetchAccessibleInstances();
        if (isAdmin) fetchCompanyUsers();

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ─── API Calls ──────────────────────────────────────────────────

    const fetchMyInstance = async () => {
        try {
            const res = await api.get('/whatsapp-instance/my');
            const data = res.data;
            if (data.status === 'success') {
                setMyInstance(data.instance);
                if (data.instance.status === 'connected') setQrCode(null);
            } else {
                setFetchError(JSON.stringify(data));
            }
        } catch (err) {
            console.error(err);
            setFetchError(err.message || 'Error fetching instance');
        } finally {
            setLoading(false);
        }
    };

    const fetchAccessibleInstances = async () => {
        try {
            const res = await api.get('/whatsapp-instance/accessible');
            const data = res.data;
            if (data.status === 'success') {
                setAccessibleInstances(data.granted_instances);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchCompanyUsers = async () => {
        try {
            const res = await api.get('/whatsapp-instance/company');
            const data = res.data;
            if (data.status === 'success') {
                setCompanyUsers(data.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    // ─── Socket Connection for QR ───────────────────────────────────
    const connectSocket = (room) => {
        if (socketRef.current) socketRef.current.disconnect();

        socketRef.current = io(NODE_URL);
        socketRef.current.on('connect', () => {
            socketRef.current.emit('join_instance', room);
        });

        socketRef.current.on('whatsapp_status', (data) => {
            if (data.instanceKey === room) {
                if (data.status === 'pairing' || data.qr) {
                    setQrCode(data.qr);
                    setMyInstance(prev => ({ ...prev, status: 'pairing' }));
                } else if (data.status === 'connected') {
                    setQrCode(null);
                    setMyInstance(prev => ({ ...prev, status: 'connected' }));
                } else {
                    setQrCode(null);
                    setMyInstance(prev => ({ ...prev, status: data.status }));
                }
            }
        });

        socketRef.current.on('whatsapp_qr', (data) => {
            if (data.instanceKey === room) {
                setQrCode(data.qr);
                setMyInstance(prev => ({ ...prev, status: 'pairing' }));
            }
        });

        socketRef.current.on('whatsapp_ready', (data) => {
            if (data.instanceKey === room) {
                setQrCode(null);
                setMyInstance(prev => ({ ...prev, status: 'connected' }));
            }
        });

        socketRef.current.on('whatsapp_disconnected', (data) => {
            if (data.instanceKey === room) {
                setQrCode(null);
                setMyInstance(prev => ({ ...prev, status: 'disconnected' }));
            }
        });
    };

    // ─── Actions ────────────────────────────────────────────────────

    const handleConnectMyWA = async () => {
        setActionLoading(true);
        try {
            const res = await api.post('/whatsapp-instance/init');
            const data = res.data;
            if (data.status === 'success') {
                connectSocket(data.socketRoom);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDisconnectMyWA = async () => {
        setActionLoading(true);
        try {
            await api.post('/whatsapp-instance/disconnect');
            setQrCode(null);
            fetchMyInstance();
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleGrantAccess = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            const endpoint = delegateMode ? '/whatsapp-instance/delegate' : '/whatsapp-instance/grant';
            const payload = delegateMode
                ? { permission_id: selectedInstanceId, delegate_to_user_id: grantForm.granted_to_user_id, can_delegate: grantForm.can_delegate }
                : { instance_id: selectedInstanceId, granted_to_user_id: grantForm.granted_to_user_id, can_delegate: grantForm.can_delegate };

            const res = await api.post(endpoint, payload);
            const data = res.data;
            if (data.status === 'success') {
                setShowGrantModal(false);
                setGrantForm({ granted_to_user_id: '', can_delegate: false });
                fetchCompanyUsers();
                if (delegateMode) fetchAccessibleInstances();
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRevoke = async (permissionId) => {
        if (!window.confirm('Are you sure you want to revoke this access?')) return;
        try {
            await api.delete(`/whatsapp-instance/revoke/${permissionId}`);
            fetchCompanyUsers();
            fetchAccessibleInstances();
        } catch (err) {
            console.error(err);
        }
    };


    if (loading) return <div className="p-8"><div className="animate-pulse flex space-x-4"><div className="rounded-full bg-slate-200 h-10 w-10"></div><div className="flex-1 space-y-6 py-1"><div className="h-2 bg-slate-200 rounded"></div><div className="space-y-3"><div className="grid grid-cols-3 gap-4"><div className="h-2 bg-slate-200 rounded col-span-2"></div><div className="h-2 bg-slate-200 rounded col-span-1"></div></div></div></div></div></div>;

    if (fetchError) return <div className="p-8"><div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200"><h3>API Error:</h3><pre className="text-sm mt-2 whitespace-pre-wrap">{fetchError}</pre></div></div>;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-900">WhatsApp Setup</h1>
                <p className="text-slate-500">Connect your WhatsApp or manage team access</p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit">
                <button
                    onClick={() => setActiveTab('my-setup')}
                    className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'my-setup' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <div className="flex items-center gap-2"><Phone size={16} /> My Connection</div>
                </button>
                <button
                    onClick={() => setActiveTab('accessible')}
                    className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'accessible' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <div className="flex items-center gap-2"><Users size={16} /> Shared With Me</div>
                </button>
                {isAdmin && (
                    <button
                        onClick={() => setActiveTab('company')}
                        className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'company' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <div className="flex items-center gap-2"><Shield size={16} /> Team Management</div>
                    </button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {/* ─── TAB 1: My Setup ────────────────────────────────────────── */}
                {activeTab === 'my-setup' && (
                    <motion.div key="my-setup" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 max-w-2xl">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Your WhatsApp Number</h2>
                                    <p className="text-slate-500 text-sm mt-1">Status:
                                        <span className={`ml-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                                            ${myInstance?.status === 'connected' ? 'bg-green-100 text-green-700' :
                                                myInstance?.status === 'pairing' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-slate-100 text-slate-700'}`}>
                                            {myInstance?.status === 'connected' && <CheckCircle2 size={12} />}
                                            {myInstance?.status === 'pairing' && <RefreshCw size={12} className="animate-spin" />}
                                            {myInstance?.status === 'disconnected' && <AlertCircle size={12} />}
                                            {(myInstance?.status || 'disconnected').toUpperCase()}
                                        </span>
                                    </p>
                                </div>
                                <button
                                    onClick={fetchMyInstance}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                    title="Refresh Status"
                                >
                                    <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                                </button>
                            </div>

                            {myInstance?.status === 'connected' ? (
                                <div className="bg-green-50 border border-green-100 rounded-2xl p-6 flex flex-col justify-center items-center text-center">
                                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900">Successfully Connected</h3>
                                    <p className="text-slate-500 mt-1 mb-6 max-w-xs">Your WhatsApp is active. You can now use the Chat Hub and automations.</p>
                                    <button
                                        onClick={handleDisconnectMyWA}
                                        disabled={actionLoading}
                                        className="flex items-center gap-2 px-6 py-2.5 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl font-medium transition-all"
                                    >
                                        <Unplug size={18} /> {actionLoading ? 'Disconnecting...' : 'Disconnect WhatsApp'}
                                    </button>
                                </div>
                            ) : qrCode ? (
                                <div className="flex flex-col items-center">
                                    <div className="bg-indigo-50 p-6 rounded-3xl mb-4 border border-indigo-100">
                                        <QRCodeSVG value={qrCode} size={220} level="H" includeMargin={true} />
                                    </div>
                                    <ol className="text-sm text-slate-600 max-w-sm ml-4 mb-4 list-decimal space-y-2">
                                        <li>Open WhatsApp on your phone</li>
                                        <li>Tap Menu (⋮) or Settings (⚙️)</li>
                                        <li>Select <strong>Linked Devices</strong></li>
                                        <li>Tap <strong>Link a Device</strong> and point your camera at the QR code above</li>
                                    </ol>
                                </div>
                            ) : (
                                <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <Phone size={48} className="mx-auto text-slate-300 mb-4" />
                                    <h3 className="text-slate-700 font-medium text-lg">No Active Connection</h3>
                                    <p className="text-slate-500 text-sm mt-1 mb-6">Link your WhatsApp to unlock CRM and automation features.</p>
                                    <button
                                        onClick={handleConnectMyWA}
                                        disabled={actionLoading}
                                        className="flex mx-auto items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-200"
                                    >
                                        <RefreshCw size={18} className={actionLoading ? 'animate-spin' : ''} />
                                        {actionLoading ? 'Generating QR...' : 'Generate Login QR'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ─── TAB 2: Shared With Me ────────────────────────────────────── */}
                {activeTab === 'accessible' && (
                    <motion.div key="accessible" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {accessibleInstances.length === 0 ? (
                                <div className="col-span-full py-20 text-center text-slate-500 bg-white rounded-3xl border border-slate-100">
                                    <Shield size={40} className="mx-auto mb-3 opacity-20" />
                                    No WhatsApp instances have been shared with you yet.
                                </div>
                            ) : (
                                accessibleInstances.map(perm => (
                                    <div key={perm.permission_id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-600 font-bold">
                                                    {perm.instance.user?.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-slate-900">{perm.instance.user?.name}'s WhatsApp</h3>
                                                    <p className="text-xs text-slate-500">Shared by {perm.granted_by.name}</p>
                                                </div>
                                            </div>
                                            <span className={`inline-flex px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider ${perm.instance.status === 'connected' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {perm.instance.status}
                                            </span>
                                        </div>

                                        <div className="mt-auto pt-4 border-t border-slate-50">
                                            {perm.can_delegate ? (
                                                <button
                                                    onClick={() => {
                                                        setSelectedInstanceId(perm.permission_id);
                                                        setDelegateMode(true);
                                                        setShowGrantModal(true);
                                                    }}
                                                    className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                                >
                                                    <ArrowRight size={16} /> Share Access Forward
                                                </button>
                                            ) : (
                                                <div className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
                                                    <Shield size={12} /> View-only access (Cannot share)
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ─── TAB 3: Team Management (Admin) ────────────────────────────── */}
                {activeTab === 'company' && isAdmin && (
                    <motion.div key="company" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase font-semibold">
                                    <tr>
                                        <th className="px-6 py-4">Employee</th>
                                        <th className="px-6 py-4">Their WhatsApp Status</th>
                                        <th className="px-6 py-4">Granted Access To</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-sm">
                                    {companyUsers.map((emp) => (
                                        <tr key={emp.user_id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-900">{emp.name}</div>
                                                <div className="text-xs text-slate-500">{emp.email} • {emp.role}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {emp.instance ? (
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                                                        ${emp.instance.status === 'connected' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>
                                                        {emp.instance.status === 'connected' && <CheckCircle2 size={12} />}
                                                        {emp.instance.status}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-400 text-xs">Not Setup</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-2">
                                                    {emp.granted_to?.map(grant => (
                                                        <div key={grant.id} className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2 py-1 rounded-lg text-xs border border-indigo-100">
                                                            <span>{grant.granted_to.name}</span>
                                                            <button onClick={() => handleRevoke(grant.id)} className="text-rose-400 hover:text-rose-600 transition-colors">
                                                                <X size={12} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                    {(!emp.granted_to || emp.granted_to.length === 0) && <span className="text-slate-400 italic text-xs">No one</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSelectedInstanceId(emp.instance?.id);
                                                        setDelegateMode(false);
                                                        setShowGrantModal(true);
                                                    }}
                                                    disabled={!emp.instance}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 rounded-lg font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                                >
                                                    <Plus size={14} /> Grant Usage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Grant Access Modal */}
            <AnimatePresence>
                {showGrantModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={e => e.target === e.currentTarget && setShowGrantModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.95 }}
                            className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-slate-900">{delegateMode ? 'Forward Access' : 'Grant WhatsApp Access'}</h2>
                                <button onClick={() => setShowGrantModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
                            </div>

                            <form onSubmit={handleGrantAccess} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Select User to Grant Access</label>
                                    <select
                                        required
                                        value={grantForm.granted_to_user_id}
                                        onChange={e => setGrantForm({ ...grantForm, granted_to_user_id: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all outline-none"
                                    >
                                        <option value="">Select Employee...</option>
                                        {companyUsers.filter(u => u.user_id !== user.id).map(u => (
                                            <option key={u.user_id} value={u.user_id}>{u.name} ({u.role})</option>
                                        ))}
                                    </select>
                                </div>

                                <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={grantForm.can_delegate}
                                        onChange={e => setGrantForm({ ...grantForm, can_delegate: e.target.checked })}
                                        className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                                    />
                                    <div>
                                        <div className="text-sm font-medium text-slate-900">Allow Delegation</div>
                                        <div className="text-xs text-slate-500 mt-0.5">If checked, they can share this access with others.</div>
                                    </div>
                                </label>

                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-200 mt-4 flex justify-center items-center"
                                >
                                    {actionLoading ? <RefreshCw className="animate-spin" size={20} /> : 'Complete Grant'}
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
