import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import GymAppLayout from '../modules/Gym/GymAppLayout';
import { Activity } from 'lucide-react';

export default function WebsiteRenderer() {
    const { slug } = useParams();
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchWebsiteConfig = async () => {
            try {
                // Public endpoint, no auth token needed
                const response = await axios.get(`http://localhost:8000/api/v1/websites/${slug}`);
                setConfig(response.data);
            } catch (err) {
                console.error("Failed to load website configuration:", err);
                setError(err.response?.status === 404 ? 'Website not found' : 'Failed to load website');
            } finally {
                setLoading(false);
            }
        };

        fetchWebsiteConfig();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
                <Activity className="animate-spin text-primary-500 mb-4" size={32} />
                <p className="text-slate-500 font-medium animate-pulse">Loading {slug}...</p>
            </div>
        );
    }

    if (error || !config) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4 text-2xl font-bold">!</div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">404 - Not Found</h1>
                <p className="text-slate-500 max-w-md">
                    The requested application <strong>"{slug}"</strong> could not be found or is currently inactive.
                </p>
                <a href="/" className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors">
                    Return Home
                </a>
            </div>
        );
    }

    // Dynamic Theme Rendering
    // Based on the 'theme' field from the DB, we select which React Layout to mount.
    switch (config.theme) {
        case 'gym':
            return <GymAppLayout config={config} />;
        case 'dynamic':
            return <DynamicWebsiteRenderer config={config} slug={slug} />;
        case 'software':
        // return <SoftwareAppLayout config={config} />;
        case 'ecommerce':
        // return <EcommerceAppLayout config={config} />;
        case 'real_estate':
        // return <RealEstateAppLayout config={config} />;
        default:
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-50">
                    <p className="text-slate-500">Selected theme '{config.theme}' is not yet implemented.</p>
                </div>
            );
    }
}

import DynamicPageRenderer from '../builder/DynamicPageRenderer';
import CustomerAuthModal from './CustomerAuthModal';
import { User } from 'lucide-react';

function DynamicWebsiteRenderer({ config, slug }) {
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [customerUser, setCustomerUser] = useState(null);

    // Try to restore session if exists
    useEffect(() => {
        const storedCustomer = localStorage.getItem(`customer_${slug}`);
        if (storedCustomer) {
            try { setCustomerUser(JSON.parse(storedCustomer)); } catch (e) { }
        }
    }, [slug]);

    const handleLoginSuccess = (user, token) => {
        setCustomerUser(user);
        localStorage.setItem(`customer_${slug}`, JSON.stringify(user));
        localStorage.setItem(`customer_token_${slug}`, token);
    };

    const handleLogout = () => {
        setCustomerUser(null);
        localStorage.removeItem(`customer_${slug}`);
        localStorage.removeItem(`customer_token_${slug}`);
    };

    let pageData = [];
    if (typeof config.page_data === 'string') {
        try { pageData = JSON.parse(config.page_data); } catch (e) { }
    } else if (Array.isArray(config.page_data)) {
        pageData = config.page_data;
    }

    return (
        <div className="min-h-screen bg-white" style={{ '--primary': config.customization?.primaryColor || '#E85D2C' }}>
            {/* Minimal Injected Floating Header for Auth */}
            <div className="fixed top-4 right-4 z-40 bg-white/80 backdrop-blur-md rounded-full px-4 py-2 shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="text-sm font-bold text-slate-800">{config.name}</div>
                {customerUser ? (
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-slate-600 flex items-center gap-2">
                            <User size={16} />
                            {customerUser.name}
                        </span>
                        <button onClick={handleLogout} className="text-xs font-bold text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-full transition-colors">
                            Logout
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setIsAuthOpen(true)}
                        className="text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 px-5 py-1.5 rounded-full transition-colors shadow-lg shadow-slate-900/20"
                    >
                        Login / Join
                    </button>
                )}
            </div>

            {/* The Live Page */}
            <DynamicPageRenderer layoutData={pageData} />

            <CustomerAuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                websiteSlug={slug}
                onLoginSuccess={handleLoginSuccess}
            />
        </div>
    );
}
