import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageCircle, Search, Send, User, ChevronLeft,
    MoreVertical, Phone, Video, Info, LayoutGrid,
    Users, ShieldCheck, CheckCheck, Clock, Plus, X, RefreshCw
} from 'lucide-react';
import api from '../../lib/axios';
import { io } from 'socket.io-client';
import { useStore } from '../../store';

export default function WhatsAppChatHub() {
    const { user } = useStore();
    const [instances, setInstances] = useState([]);
    const [activeInstance, setActiveInstance] = useState(null);
    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [socket, setSocket] = useState(null);
    const [isLoadingChats, setIsLoadingChats] = useState(false);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [newNumber, setNewNumber] = useState('');
    const [isSyncing, setIsSyncing] = useState(false);

    const messagesEndRef = useRef(null);
    const chatContainerRef = useRef(null);

    const fetchInstances = async () => {
        try {
            const res = await api.get('/whatsapp/instances/accessible');
            setInstances(res.data.instances || []);
            if (res.data.instances && res.data.instances.length > 0) {
                setActiveInstance(res.data.instances[0]);
            }
        } catch (err) {
            console.error("Failed to fetch instances", err);
        }
    };

    const fetchChats = async (instanceKey) => {
        setIsLoadingChats(true);
        try {
            const res = await api.get(`/whatsapp/chats?instanceKey=${instanceKey}`);
            setChats(res.data.conversations || []);
        } catch (err) {
            console.error("Failed to fetch chats", err);
        } finally {
            setIsLoadingChats(false);
        }
    };

    // 1. Initial Load: Get accessible instances
    useEffect(() => {
        fetchInstances();
    }, []);

    // 2. Fetch chats when activeInstance changes
    useEffect(() => {
        if (!activeInstance) return;

        fetchChats(activeInstance.instance_key);

        // Socket setup
        const newSocket = io('http://localhost:3001');
        newSocket.emit('join_instance', activeInstance.instance_key);

        newSocket.on('whatsapp_message', (data) => {
            // If message is for active chat, add it
            handleIncomingSocketMessage(data);
        });

        newSocket.on('whatsapp_status', (data) => {
            fetchInstances();
        });

        newSocket.on('whatsapp_sync_progress', (data) => {
            if (data.status === 'syncing') {
                setIsSyncing(true);
            } else if (data.status === 'completed') {
                setIsSyncing(false);
                fetchChats(activeInstance.instance_key); // Reload chats when sync completes
            } else if (data.status === 'error') {
                setIsSyncing(false);
            }
        });

        setSocket(newSocket);
        return () => {
            newSocket.off('whatsapp_message');
            newSocket.off('whatsapp_status');
            newSocket.off('whatsapp_sync_progress');
            newSocket.close();
        };
    }, [activeInstance]);

    // 3. Fetch messages when activeChat changes
    useEffect(() => {
        if (!activeChat) return;
        if (activeChat.id === 'new') {
            setMessages([]);
            return;
        }

        const fetchMessages = async () => {
            setIsLoadingMessages(true);
            try {
                const res = await api.get(`/whatsapp/chats/${activeChat.remote_jid.split('@')[0]}/messages`);
                setMessages(res.data.messages || []); // Already reversed in node service or needs reverse based on UI
                scrollToBottom();
            } catch (err) {
                console.error("Failed to fetch messages", err);
            } finally {
                setIsLoadingMessages(false);
            }
        };
        fetchMessages();
    }, [activeChat]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleIncomingSocketMessage = (data) => {
        // Update chats list (move chat to top or add if new)
        // If current chat is the one from socket, add message to state
        const incomingJid = data.message.key.remoteJid;

        setMessages(prev => {
            if (activeChat && activeChat.remote_jid === incomingJid) {
                const content = data.message.message?.conversation ||
                    data.message.message?.extendedTextMessage?.text ||
                    'Media Message';

                return [...prev, {
                    id: Date.now(),
                    direction: 'in',
                    content: content,
                    timestamp: new Date(),
                    type: 'chat'
                }];
            }
            return prev;
        });

        // Trigger chat list refresh to show last message/reorder
        if (activeInstance) {
            fetchChats(activeInstance.instance_key);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChat) return;

        const msgContent = newMessage;
        setNewMessage('');

        try {
            await api.post('/whatsapp/chats/send', {
                instanceKey: activeInstance.instance_key,
                to: activeChat.phone_number || activeChat.remote_jid.split('@')[0],
                message: msgContent
            });

            // Optimistic update
            setMessages(prev => [...prev, {
                id: Date.now(),
                direction: 'out',
                content: msgContent,
                timestamp: new Date(),
                type: 'chat'
            }]);
            scrollToBottom();

            // If it was a new chat, refresh the chat list to pull the real conversation record
            if (activeChat.id === 'new') {
                const res = await api.get(`/whatsapp/chats?instanceKey=${activeInstance.instance_key}`);
                const conversations = res.data.conversations || [];
                setChats(conversations);
                // Try to find the newly created chat and set it as active
                const found = conversations.find(c => c.remote_jid.includes(activeChat.phone_number));
                if (found) setActiveChat(found);
            }
        } catch (err) {
            console.error("Send failed", err);
        }
    };

    const filteredChats = chats.filter(chat =>
        chat.contact_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.phone_number?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex h-[calc(100vh-120px)] bg-white/40 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/50 shadow-2xl m-4 relative">
            {isSyncing && (
                <div className="absolute top-0 left-0 right-0 bg-indigo-600 text-white text-xs py-1.5 px-4 flex items-center justify-center gap-2 z-50">
                    <RefreshCw size={12} className="animate-spin" />
                    <span>Synchronizing historical chats... This might take a moment.</span>
                </div>
            )}
            {/* 1. Sidebar: Chat List */}
            <div className={`w-full md:w-80 lg:w-96 border-r border-slate-200/60 flex flex-col bg-slate-50/50 ${activeChat ? 'hidden md:flex' : 'flex'}`}>

                {/* User Info & Switcher Header */}
                <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-black text-slate-800 tracking-tight">Messages</h2>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setIsNewChatOpen(!isNewChatOpen)}
                                className={`h-10 w-10 rounded-xl flex items-center justify-center transition-all ${isNewChatOpen ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-slate-900 text-white shadow-lg hover:bg-slate-800'}`}
                            >
                                {isNewChatOpen ? <X size={20} /> : <Plus size={20} />}
                            </button>
                            <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                                <MessageCircle size={20} />
                            </div>
                        </div>
                    </div>

                    {/* New Chat Input */}
                    <AnimatePresence>
                        {isNewChatOpen && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="bg-white border-2 border-slate-900 rounded-2xl p-2 flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Enter number (e.g. 919876543210)"
                                        value={newNumber}
                                        onChange={(e) => setNewNumber(e.target.value.replace(/\D/g, ''))}
                                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-bold px-2"
                                    />
                                    <button
                                        onClick={() => {
                                            if (newNumber.length > 5) {
                                                const tempChat = {
                                                    id: 'new',
                                                    remote_jid: `${newNumber}@s.whatsapp.net`,
                                                    remote_name: `New: ${newNumber}`,
                                                    phone_number: newNumber,
                                                    messages: []
                                                };
                                                setActiveChat(tempChat);
                                                setIsNewChatOpen(false);
                                                setNewNumber('');
                                            }
                                        }}
                                        disabled={newNumber.length < 5}
                                        className="bg-slate-900 text-white px-4 py-1.5 rounded-xl text-xs font-bold disabled:opacity-50"
                                    >
                                        Chat
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Instance Switcher */}
                    <div className="relative group">
                        <select
                            value={activeInstance?.id || ''}
                            onChange={(e) => {
                                const inst = instances.find(i => i.id == e.target.value);
                                setActiveInstance(inst);
                                setActiveChat(null);
                            }}
                            className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 font-bold text-sm text-slate-700 appearance-none focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all shadow-sm"
                        >
                            {instances.map(inst => (
                                <option key={inst.id} value={inst.id}>
                                    {inst.user_id === user?.id
                                        ? `My Account (${inst.instance_name || 'Home'})`
                                        : `${inst.user?.name || 'Team member'}'s WhatsApp`
                                    }
                                </option>
                            ))}
                        </select>
                        <ChevronLeft className="absolute right-4 top-1/2 -translate-y-1/2 rotate-270 text-slate-400 pointer-events-none" size={16} />
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search chats..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all placeholder:text-slate-400 font-medium"
                        />
                    </div>
                </div>

                {/* Chat List */}
                <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2 custom-scrollbar">
                    {isLoadingChats ? (
                        <div className="flex items-center justify-center py-10">
                            <Clock className="animate-spin text-slate-300" size={32} />
                        </div>
                    ) : filteredChats.length > 0 ? (
                        filteredChats.map(chat => (
                            <motion.button
                                key={chat.id}
                                onClick={() => setActiveChat(chat)}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={`w-full flex items-center gap-4 p-4 rounded-3xl transition-all text-left ${activeChat?.id === chat.id
                                    ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/20'
                                    : 'bg-white/60 hover:bg-white text-slate-700 shadow-sm border border-transparent hover:border-slate-200'
                                    }`}
                            >
                                <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-black shrink-0 relative overflow-hidden">
                                    {(chat.contact_name || chat.phone_number || '?').charAt(0)}
                                    {/* Status indicator if connected */}
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-0.5">
                                        <h4 className="font-black text-sm truncate">{chat.contact_name || chat.phone_number}</h4>
                                        <span className={`text-[10px] ${activeChat?.id === chat.id ? 'text-slate-400' : 'text-slate-400'}`}>
                                            {chat.last_message_at ? new Date(chat.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                        </span>
                                    </div>
                                    <p className={`text-xs truncate ${activeChat?.id === chat.id ? 'text-slate-300 font-medium' : 'text-slate-500'}`}>
                                        {chat.messages?.[0]?.content || 'No messages yet'}
                                    </p>
                                </div>
                            </motion.button>
                        ))
                    ) : (
                        <div className="text-center py-10">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No chats found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* 2. Main Chat Area */}
            <div className="flex-1 flex flex-col bg-white/30 relative">

                {activeChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="h-20 border-b border-slate-200/60 flex items-center justify-between px-8 bg-white/50 backdrop-blur-md z-10">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold">
                                    {(activeChat.contact_name || activeChat.phone_number || '?').charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 tracking-tight">{activeChat.contact_name || activeChat.phone_number}</h3>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Connected</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {[Phone, Video, Search, MoreVertical].map((Icon, i) => (
                                    <button key={i} className="p-2.5 rounded-xl hover:bg-slate-100/80 text-slate-500 transition-colors">
                                        <Icon size={18} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div
                            ref={chatContainerRef}
                            className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat opacity-80"
                        >
                            {isLoadingMessages ? (
                                <div className="h-full flex items-center justify-center">
                                    <Loader2 className="animate-spin text-slate-300" size={48} />
                                </div>
                            ) : (
                                <>
                                    <div className="text-center py-4">
                                        <span className="bg-slate-100 text-slate-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-slate-200">
                                            End-to-End Encrypted
                                        </span>
                                    </div>

                                    {messages.map((msg, i) => {
                                        const isOut = msg.direction === 'out';
                                        return (
                                            <div key={msg.id || i} className={`flex ${isOut ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[70%] group ${isOut ? 'items-end' : 'items-start'} flex flex-col`}>
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                                        className={`p-4 rounded-3xl text-sm font-medium leading-relaxed shadow-sm ${isOut
                                                            ? 'bg-slate-900 text-white rounded-br-lg'
                                                            : 'bg-white/80 backdrop-blur-md text-slate-800 border border-white/40 rounded-bl-lg'
                                                            }`}
                                                    >
                                                        {msg.content}
                                                    </motion.div>
                                                    <div className={`flex items-center gap-2 mt-1.5 ${isOut ? 'flex-row-reverse' : 'flex-row'}`}>
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                                                            {new Date(msg.timestamp || msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                        {isOut && <CheckCheck size={14} className="text-[#25D366]" />}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </>
                            )}
                        </div>

                        {/* Message Input */}
                        <form onSubmit={handleSendMessage} className="p-6 bg-white/50 backdrop-blur-md border-t border-slate-200/60">
                            <div className="max-w-4xl mx-auto flex items-center gap-4 bg-white rounded-2xl border border-slate-200 p-2 shadow-sm focus-within:ring-4 focus-within:ring-slate-900/5 transition-all">
                                <button type="button" className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 transition-colors">
                                    <Users size={20} />
                                </button>
                                <input
                                    type="text"
                                    placeholder="Type a message..."
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium text-slate-700"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="h-10 w-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-slate-800 disabled:opacity-50 transition-all shadow-md shadow-slate-900/20"
                                >
                                    <Send size={18} className="rotate-45" />
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                        <div className="w-24 h-24 rounded-[32px] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center mb-8">
                            <ShieldCheck className="text-slate-300" size={48} />
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-3">Your Secure Chat Workspace</h2>
                        <p className="text-slate-500 max-w-sm text-sm leading-relaxed font-medium">
                            Select a chat from the sidebar to view conversations. Managers can switch to their team's instances to supervise interactions securely.
                        </p>
                    </div>
                )}
            </div>

            {/* 3. Right Sidebar: Info (Optional but makes it feel premium) */}
            {activeChat && (
                <div className="w-[300px] border-l border-slate-200/60 bg-slate-50/30 p-8 hidden xl:flex flex-col items-center">
                    <div className="w-24 h-24 rounded-3xl bg-slate-900 flex items-center justify-center text-white text-3xl font-black mb-6 shadow-2xl">
                        {activeChat.remote_name?.charAt(0)}
                    </div>
                    <h3 className="font-black text-slate-800 text-xl tracking-tight mb-1">{activeChat.remote_name}</h3>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-8">{activeChat.remote_jid.split('@')[0]}</p>

                    <div className="w-full space-y-6">
                        <div className="p-4 bg-white/80 rounded-3xl border border-white shadow-sm">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Media & Files</h4>
                            <div className="grid grid-cols-3 gap-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="aspect-square rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-300 font-bold text-xs uppercase">
                                        N/A
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-3">
                            {[
                                { label: 'Mute Notifications', icon: Phone },
                                { label: 'Starred Messages', icon: Video },
                                { label: 'Report Contact', icon: Info, color: 'text-red-500' }
                            ].map((item, i) => (
                                <button key={i} className="w-full flex items-center justify-between p-3.5 bg-white/40 hover:bg-white rounded-2xl transition-all border border-transparent hover:border-slate-100 group">
                                    <span className={`text-xs font-bold ${item.color || 'text-slate-600'}`}>{item.label}</span>
                                    <item.icon size={14} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const Loader2 = ({ size, className }) => (
    <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className={className}
    >
        <Clock size={size} />
    </motion.div>
);
