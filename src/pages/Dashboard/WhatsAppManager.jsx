import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';
import {
    MessageCircle, Shield, Plus, Search,
    Loader2, AlertCircle, CheckCircle,
    RefreshCcw, Smartphone, Network, User
} from 'lucide-react';
import api from '../../lib/axios';
import WorkspaceLock from '../../components/Dashboard/WorkspaceLock';
import { io } from 'socket.io-client';
import axios from 'axios';

export default function WhatsAppManager() {
    const { user } = useStore();
    const [instances, setInstances] = useState({});
    const [employees, setEmployees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeInstance, setActiveInstance] = useState(null);
    const socketRef = useRef(null);

    useEffect(() => {
        const newSocket = io('http://localhost:3001');
        socketRef.current = newSocket;

        fetchEmployees();

        // Global Socket Listeners
        newSocket.on('whatsapp_qr', (data) => {
            setInstances(prev => {
                const updated = { ...prev, [data.instanceKey]: { ...prev[data.instanceKey], qr: data.qr, status: 'pairing' } };
                return updated;
            });
        });

        newSocket.on('whatsapp_status', (data) => {
            setInstances(prev => {
                const updated = { ...prev, [data.instanceKey]: { ...prev[data.instanceKey], ...data } };
                return updated;
            });
        });

        newSocket.on('whatsapp_ready', (data) => {
            setInstances(prev => {
                const updated = { ...prev, [data.instanceKey]: { ...prev[data.instanceKey], status: 'connected', qr: null } };
                return updated;
            });
            fetchEmployees();
        });

        return () => newSocket.close();
    }, []);

    // Helper to get state for active instance
    const activeInstanceState = activeInstance ? instances[`user_${activeInstance.id}`] : null;

    const fetchEmployees = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/workforce/employees');
            setEmployees(res.data.data);
        } catch (err) {
            console.error('Failed to fetch employees', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleConnect = async (employee) => {
        const instanceKey = `user_${employee.id}`;
        setActiveInstance(employee);

        // Join the socket room for this instance
        if (socketRef.current) {
            socketRef.current.emit('join_instance', instanceKey);
        }

        // Initialize instance on node backend
        try {
            await axios.post('http://localhost:3001/api/whatsapp/init', { instanceKey });
        } catch (err) {
            console.error('Failed to init instance', err);
            alert("Connection error: Make sure the Node engine is running on port 3001.");
        }
    };

    const handleDisconnect = async (employee) => {
        const instanceKey = `user_${employee.id}`;
        if (!confirm(`Are you sure you want to disconnect WhatsApp for ${employee.name}? This will clear the session.`)) return;

        try {
            await axios.delete(`http://localhost:3001/api/whatsapp/instance/${instanceKey}`);
            setActiveInstance(null);
            fetchEmployees();
        } catch (err) {
            console.error('Failed to disconnect instance', err);
        }
    };

    return (
        <WorkspaceLock>
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Network className="text-indigo-600" size={32} />
                        WhatsApp Instance Manager
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Link and monitor individual employee WhatsApp accounts for compliance and AI automation.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Connection List */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* 1. PERSONAL CONNECTIVITY */}
                        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[2rem] text-white shadow-2xl shadow-indigo-200 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10">
                                <Smartphone size={120} />
                            </div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-2">
                                    <Shield size={20} className="text-indigo-200" />
                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-indigo-100">Personal Account</span>
                                </div>
                                <h2 className="text-3xl font-black mb-6 tracking-tight">My WhatsApp Connection</h2>

                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => handleConnect(user)}
                                        className="bg-white text-indigo-600 px-8 py-4 rounded-2xl font-black shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-3"
                                    >
                                        <Plus size={20} />
                                        {(employees.find(e => e.id === user.id)?.whatsapp_connected || instances[`user_${user.id}`]?.status === 'connected') ? 'Manage Connection' : 'Connect My WhatsApp'}
                                    </button>
                                    <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/30 rounded-xl border border-indigo-400/30">
                                        <div className={`w-2.5 h-2.5 rounded-full ${(employees.find(e => e.id === user.id)?.whatsapp_connected || instances[`user_${user.id}`]?.status === 'connected') ? 'bg-emerald-400 animate-pulse' : 'bg-white/30'}`}></div>
                                        <span className="text-sm font-bold">{(employees.find(e => e.id === user.id)?.whatsapp_connected || instances[`user_${user.id}`]?.status === 'connected') ? 'Active' : 'Not Linked'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. TEAM CONNECTIVITY */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/20">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="font-black text-slate-800 text-lg uppercase tracking-wider">Team Connectivity</h2>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input type="text" placeholder="Search name..." className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm w-48 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                </div>
                            </div>

                            {isLoading ? (
                                <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-slate-300" size={32} /></div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {employees.map(emp => (
                                        <div
                                            key={emp.id}
                                            className={`p-5 rounded-2xl border-2 transition-all cursor-pointer ${activeInstance?.id === emp.id ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-100 bg-slate-50/50 hover:border-slate-200'
                                                }`}
                                            onClick={() => handleConnect(emp)}
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shadow-sm">
                                                    {emp.name?.charAt(0)}
                                                </div>
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${(emp.whatsapp_connected || instances[`user_${emp.id}`]?.status === 'connected') ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'
                                                    }`}>
                                                    {(emp.whatsapp_connected || instances[`user_${emp.id}`]?.status === 'connected') ? 'Connected' : 'Offline'}
                                                </span>
                                            </div>
                                            <h3 className="font-bold text-slate-800">{emp.name}</h3>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">{emp.department?.name || 'Staff'}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Connection Pane */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/20 h-full min-h-[500px] flex flex-col items-center justify-center text-center relative overflow-hidden">
                            <AnimatePresence mode="wait">
                                {!activeInstance ? (
                                    <motion.div
                                        key="none"
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        className="space-y-4"
                                    >
                                        <Smartphone className="mx-auto text-slate-200" size={64} />
                                        <h3 className="text-xl font-black text-slate-800 underline decoration-indigo-500 decoration-4 underline-offset-4">Select an Employee</h3>
                                        <p className="text-sm text-slate-400 font-medium">Choose an employee from the list to manage their WhatsApp connection.</p>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="active"
                                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                        className="w-full space-y-6"
                                    >
                                        <div>
                                            <div className="w-20 h-20 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-3xl font-black mx-auto mb-4 border-4 border-white shadow-lg">
                                                {activeInstance.name.charAt(0)}
                                            </div>
                                            <h3 className="text-2xl font-black text-slate-800">{activeInstance.name}</h3>
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{activeInstance.username}</p>
                                        </div>

                                        <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 relative min-h-[250px] flex flex-col items-center justify-center">
                                            {activeInstanceState?.qr ? (
                                                <div className="space-y-4">
                                                    <div className="p-4 bg-white rounded-xl shadow-inner inline-block">
                                                        <img src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(activeInstanceState.qr)}&size=200x200`} alt="QR Code" className="w-48 h-48" />
                                                    </div>
                                                    <p className="text-xs font-black text-indigo-600 animate-pulse uppercase">Scan QR code now</p>
                                                </div>
                                            ) : (activeInstance.whatsapp_connected || activeInstanceState?.status === 'connected') ? (
                                                <div className="space-y-4">
                                                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-200/50">
                                                        <CheckCircle size={32} />
                                                    </div>
                                                    <h4 className="font-black text-emerald-600">Securely Connected</h4>
                                                    <button
                                                        onClick={() => handleDisconnect(activeInstance)}
                                                        className="text-xs font-bold text-red-500 bg-red-50 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors uppercase tracking-widest"
                                                    >
                                                        Disconnect Account
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    <Loader2 className="animate-spin text-indigo-400 mx-auto" size={40} />
                                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Generating Instance...</p>
                                                    <p className="text-[10px] text-slate-300 font-bold uppercase mt-2">Instance ID: user_{activeInstance.id}</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-6 border-t border-slate-100 text-left space-y-3">
                                            <div className="flex items-center gap-3 text-sm font-bold text-slate-600 bg-slate-50 p-3 rounded-xl">
                                                <Shield className="text-indigo-500" size={18} />
                                                End-to-end Encrypted
                                            </div>
                                            <div className="flex items-center gap-3 text-sm font-bold text-slate-600 bg-slate-50 p-3 rounded-xl">
                                                <RefreshCcw className="text-amber-500" size={18} />
                                                Real-time Sync Active
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </WorkspaceLock>
    );
}

