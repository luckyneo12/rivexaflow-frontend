import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import api from '../lib/axios';
import { MessageCircle, ArrowRight, Loader2, KeyRound, ChevronDown, Check } from 'lucide-react';

export default function LoginPage() {
    const { setAuth } = useStore();
    const navigate = useNavigate();
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const [googleClientId, setGoogleClientId] = useState(null);
    const [isSettingsLoading, setIsSettingsLoading] = useState(true);

    // WhatsApp Auth States
    const [loginMethod, setLoginMethod] = useState('initial'); // 'initial', 'whatsapp_phone', 'whatsapp_otp'
    const [countryCode, setCountryCode] = useState('+91');
    const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(300);
    const [canResend, setCanResend] = useState(false);
    const [pendingAuth, setPendingAuth] = useState(null); // Store token for profile completion
    const otpRefs = useRef([]);

    useEffect(() => {
        let interval = null;
        if (loginMethod === 'whatsapp_otp' && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [loginMethod, timer]);

    const countries = [
        { name: 'India', code: '+91', flag: '🇮🇳' },
        { name: 'UAE', code: '+971', flag: '🇦🇪' },
        { name: 'Saudi Arabia', code: '+966', flag: '🇸🇦' },
        { name: 'US/Canada', code: '+1', flag: '🇺🇸' },
        { name: 'UK', code: '+44', flag: '🇬🇧' },
        { name: 'Germany', code: '+49', flag: '🇩🇪' },
        { name: 'France', code: '+33', flag: '🇫🇷' },
        { name: 'Australia', code: '+61', flag: '🇦🇺' },
        { name: 'Singapore', code: '+65', flag: '🇸🇬' },
        { name: 'Japan', code: '+81', flag: '🇯🇵' },
    ];

    const currentCountry = countries.find(c => c.code === countryCode) || countries[0];

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get('/public-settings');
                if (response.data?.status === 'success' && response.data?.data?.google_client_id) {
                    setGoogleClientId(response.data.data.google_client_id);
                } else {
                    setError("Google Client ID is not configured on the server.");
                }
            } catch (err) {
                console.error("Failed to fetch public settings:", err);
                setError("Failed to load system configurations.");
            } finally {
                setIsSettingsLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleGoogleSuccess = async (credentialResponse) => {
        setIsLoading(true);
        setError(null);
        const googleToken = credentialResponse.credential;

        try {
            const response = await api.post('/google-login', { token: googleToken });
            if (response.data.status === 'success') {
                setAuth(response.data.user, response.data.token);
                navigate('/dashboard');
            } else {
                setError(response.data.message || 'Login failed.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Server error during authentication.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRequestOtp = async (e) => {
        if (e) e.preventDefault();

        const numericPhone = phone.replace(/\D/g, '');

        // Strict Validation for India (+91)
        if (countryCode === '+91') {
            if (numericPhone.length !== 10) {
                setError("Please enter a valid 10-digit phone number.");
                return;
            }
        } else {
            // General validation for other countries
            if (numericPhone.length < 7 || numericPhone.length > 15) {
                setError("Please enter a valid phone number.");
                return;
            }
        }

        const fullPhone = countryCode + numericPhone;

        setIsLoading(true);
        setError(null);

        try {
            const response = await api.post('/whatsapp-login/request-otp', { phone: fullPhone });
            if (response.data.status === 'success') {
                setLoginMethod('whatsapp_otp');
                setTimer(300); // Reset timer to 5 minutes
                setCanResend(false);
            } else {
                setError(response.data.message || 'Failed to send OTP.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to request OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        const otpString = otp.join('');
        if (otpString.length !== 6) {
            setError("Please enter the complete 6-digit code.");
            return;
        }

        setIsLoading(true);
        setError(null);

        const fullPhone = countryCode + phone.replace(/\D/g, '');

        try {
            const response = await api.post('/whatsapp-login/verify-otp', {
                phone: fullPhone,
                otp: otpString
            });
            if (response.data.status === 'success') {
                if (response.data.profile_incomplete) {
                    setPendingAuth({ user: response.data.user, token: response.data.token });
                    setLoginMethod('whatsapp_profile');
                } else {
                    setAuth(response.data.user, response.data.token);
                    navigate('/dashboard');
                }
            } else {
                setError(response.data.message || 'Verification failed.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid or expired OTP.');
            setOtp(['', '', '', '', '', '']);
            otpRefs.current[0]?.focus();
        } finally {
            setIsLoading(false);
        }
    };

    const handleCompleteProfile = async (e) => {
        e.preventDefault();
        if (!name || name.length < 2) {
            setError("Please enter your full name.");
            return;
        }
        if (!username || username.length < 3) {
            setError("Username must be at least 3 characters.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await api.post('/auth/update-profile', {
                name,
                username: username.toLowerCase().replace(/\s/g, '')
            }, {
                headers: { Authorization: `Bearer ${pendingAuth.token}` }
            });

            if (response.data.status === 'success') {
                setAuth(response.data.user, pendingAuth.token);
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile. Username might be taken.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (index, value) => {
        if (!/^[0-9]*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto focus next
        if (value && index < 5) {
            otpRefs.current[index + 1].focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1].focus();
        }
    };

    return (
        <div className="relative w-screen h-screen bg-[#F8FAFC] text-slate-900 overflow-hidden flex items-center justify-center font-sans">
            {/* Soft Ambient Background Elements */}
            <div className="absolute top-0 right-0 -mr-40 -mt-40 w-[600px] h-[600px] rounded-full bg-indigo-100/50 blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-[500px] h-[500px] rounded-full bg-emerald-100/50 blur-[120px] pointer-events-none"></div>

            {/* Login Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 p-10 bg-white/70 backdrop-blur-xl border border-white/50 shadow-2xl flex flex-col items-center gap-6 w-full max-w-[420px] mx-4 rounded-3xl"
            >
                <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center font-bold text-3xl text-white shadow-lg mb-2">
                    IX
                </div>

                <div className="text-center">
                    <h1 className="text-2xl font-black tracking-tight text-slate-800 mb-1">
                        {loginMethod === 'whatsapp_otp' ? 'Enter Verify Code' :
                            loginMethod === 'whatsapp_profile' ? 'Setup Your Profile' : 'Welcome Back'}
                    </h1>
                    <p className="text-slate-500 font-medium text-sm">
                        {loginMethod === 'whatsapp_otp'
                            ? `Sent to ${countryCode} ${phone}`
                            : loginMethod === 'whatsapp_profile'
                                ? 'Tell us a bit about yourself'
                                : 'Sign in to your IXON Workspace'}
                    </p>
                </div>

                {error && (
                    <div className="w-full bg-red-50 border border-red-100 text-red-600 text-sm font-bold px-4 py-3 rounded-xl text-center">
                        {error}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {/* INITIAL METHOD SELECTION */}
                    {loginMethod === 'initial' && (
                        <motion.div
                            key="initial"
                            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                            className="w-full space-y-4"
                        >
                            {isSettingsLoading ? (
                                <div className="w-full flex justify-center py-4">
                                    <Loader2 className="animate-spin text-slate-400" size={24} />
                                </div>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setLoginMethod('whatsapp_phone')}
                                        className="w-full flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-md shadow-[#25D366]/20"
                                    >
                                        <MessageCircle size={20} className="fill-white" />
                                        Continue with WhatsApp
                                    </button>

                                    <div className="relative flex items-center py-2">
                                        <div className="flex-grow border-t border-slate-200"></div>
                                        <span className="flex-shrink-0 mx-4 text-slate-400 text-xs font-bold uppercase tracking-wider">OR</span>
                                        <div className="flex-grow border-t border-slate-200"></div>
                                    </div>

                                    {googleClientId ? (
                                        <div className="hover:scale-[1.02] transition-transform duration-300">
                                            <GoogleOAuthProvider clientId={googleClientId}>
                                                <div className="flex justify-center w-full [&>div]:w-full [&>div>div]:!w-full [&_iframe]:!rounded-xl shadow-sm">
                                                    <GoogleLogin
                                                        onSuccess={handleGoogleSuccess}
                                                        onError={() => setError('Google Login Widget Failed to load.')}
                                                        theme="outline"
                                                        shape="rectangular"
                                                        size="large"
                                                        text="continue_with"
                                                        width="100%"
                                                    />
                                                </div>
                                            </GoogleOAuthProvider>
                                        </div>
                                    ) : (
                                        <div className="text-center text-xs text-amber-600 font-bold bg-amber-50 p-3 rounded-xl">
                                            Google login unavailable.
                                        </div>
                                    )}
                                </>
                            )}
                        </motion.div>
                    )}

                    {/* WHATSAPP PHONE INPUT */}
                    {loginMethod === 'whatsapp_phone' && (
                        <motion.form
                            key="whatsapp_phone"
                            onSubmit={handleRequestOtp}
                            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                            className="w-full space-y-4"
                        >
                            <div className="w-full">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">WhatsApp Number</label>
                                <div className="flex gap-3 h-14 relative">
                                    {/* Custom Country Selector */}
                                    <div className="relative w-[110px] shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                                            className="w-full h-full bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center gap-2 px-3 hover:bg-slate-100 transition-all font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#25D366]/20"
                                        >
                                            <span className="text-xl">{currentCountry.flag}</span>
                                            <span className="text-sm">{currentCountry.code}</span>
                                            <ChevronDown size={14} className={`text-slate-400 transition-transform ${isCountryDropdownOpen ? 'rotate-180' : ''}`} />
                                        </button>

                                        <AnimatePresence>
                                            {isCountryDropdownOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                    className="absolute left-0 bottom-full mb-3 w-[200px] bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden py-2 z-50 backdrop-blur-xl"
                                                >
                                                    <div className="max-h-[220px] overflow-y-auto custom-scrollbar">
                                                        {countries.map((c) => (
                                                            <button
                                                                key={c.code}
                                                                type="button"
                                                                onClick={() => {
                                                                    setCountryCode(c.code);
                                                                    setIsCountryDropdownOpen(false);
                                                                }}
                                                                className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 transition-colors text-left"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-xl">{c.flag}</span>
                                                                    <div className="flex flex-col">
                                                                        <span className="text-xs font-bold text-slate-700">{c.name}</span>
                                                                        <span className="text-[10px] text-slate-400 font-medium">{c.code}</span>
                                                                    </div>
                                                                </div>
                                                                {countryCode === c.code && <Check size={14} className="text-[#25D366]" />}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Phone Input */}
                                    <div className="flex-1 relative group">
                                        <input
                                            type="tel"
                                            placeholder="1234567890"
                                            value={phone}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, '');
                                                const max = countryCode === '+91' ? 10 : 15;
                                                if (val.length <= max) setPhone(val);
                                            }}
                                            className="w-full h-full bg-slate-50 border border-slate-200 rounded-2xl px-5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:border-transparent transition-all tracking-wider text-lg"
                                            autoFocus
                                            onFocus={() => setIsCountryDropdownOpen(false)}
                                        />
                                    </div>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-3 font-bold uppercase tracking-tight ml-1">Enter your phone number excluding country code.</p>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-4 rounded-xl transition-all disabled:opacity-70 shadow-lg shadow-slate-900/10"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                                    <>Send Authentication Code <ArrowRight size={18} /></>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => { setLoginMethod('initial'); setError(null); }}
                                className="w-full text-center text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors mt-2"
                            >
                                Back to login options
                            </button>
                        </motion.form>
                    )}

                    {/* WHATSAPP OTP INPUT */}
                    {loginMethod === 'whatsapp_otp' && (
                        <motion.form
                            key="whatsapp_otp"
                            onSubmit={handleVerifyOtp}
                            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                            className="w-full space-y-6"
                        >
                            <div className="flex justify-between gap-2">
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={el => otpRefs.current[index] = el}
                                        type="text"
                                        maxLength={1}
                                        value={digit}
                                        onChange={e => handleOtpChange(index, e.target.value)}
                                        onKeyDown={e => handleOtpKeyDown(index, e)}
                                        className="w-12 h-14 bg-slate-50 border border-slate-200 rounded-xl text-center text-xl font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#25D366] transition-all"
                                    />
                                ))}
                            </div>

                            <div className="flex flex-col items-center gap-3">
                                {timer > 0 ? (
                                    <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                                        <div className="flex gap-1 items-center">
                                            <div className="w-1 h-1 rounded-full bg-[#25D366] animate-pulse"></div>
                                            Code expires in
                                        </div>
                                        <span className="text-slate-800 tabular-nums">
                                            {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                                        </span>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleRequestOtp()}
                                        disabled={isLoading}
                                        className="text-xs font-black text-[#25D366] uppercase tracking-widest hover:text-[#20bd5a] transition-colors disabled:opacity-50"
                                    >
                                        Resend verification code
                                    </button>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] shadow-md shadow-[#25D366]/20 text-white font-bold py-3.5 px-4 rounded-xl transition-all disabled:opacity-70"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                                    <>Verify & Login <KeyRound size={18} /></>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => { setLoginMethod('whatsapp_phone'); setOtp(['', '', '', '', '', '']); setError(null); }}
                                className="w-full text-center text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
                            >
                                Change phone number? Back
                            </button>
                        </motion.form>
                    )}

                    {/* PROFILE SETUP STEP */}
                    {loginMethod === 'whatsapp_profile' && (
                        <motion.form
                            key="whatsapp_profile"
                            onSubmit={handleCompleteProfile}
                            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                            className="w-full space-y-4"
                        >
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        placeholder="John Doe"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Choose Username</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">@</span>
                                        <input
                                            type="text"
                                            placeholder="username"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-5 py-3.5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-tight ml-1">Must be unique. No spaces allowed.</p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-4 rounded-xl transition-all disabled:opacity-70 mt-2 shadow-lg shadow-slate-900/10"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                                    <>Complete Setup <ArrowRight size={18} /></>
                                )}
                            </button>
                        </motion.form>
                    )}
                </AnimatePresence>

                {loginMethod === 'initial' && (
                    <>
                        <div className="w-full border-t border-slate-200/60 my-1"></div>
                        <p className="text-xs text-slate-400 font-medium text-center">
                            By continuing, you agree to IXON Terms of Service and Privacy Policy.
                        </p>
                    </>
                )}
            </motion.div>
        </div>
    );
}
