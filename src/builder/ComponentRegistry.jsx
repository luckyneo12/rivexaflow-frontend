import React from 'react';

// Example UI Blocks (Eventually these would be broken into their own files)
import HeroGraphics from '../components/animations/HeroGraphics';

const SimpleHero = ({ title, subtitle, buttonText }) => (
    <div className="py-20 bg-slate-900 text-white text-center rounded-3xl mb-8">
        <h1 className="text-4xl md:text-6xl font-black mb-4">{title || 'Your Default Title'}</h1>
        <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">{subtitle || 'Your default subtitle goes here.'}</p>
        <button className="bg-primary-500 hover:bg-primary-600 px-8 py-3 rounded-xl font-bold transition-all">{buttonText || 'Get Started'}</button>
    </div>
);

const FeatureGrid = ({ features }) => (
    <div className="grid md:grid-cols-3 gap-6 mb-8">
        {(features || []).map((feature, i) => (
            <div key={i} className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-500">{feature.description}</p>
            </div>
        ))}
    </div>
);

// Map of string component names from DB to actual React components
const ComponentRegistry = {
    'HeroGraphics': HeroGraphics,
    'SimpleHero': SimpleHero,
    'FeatureGrid': FeatureGrid,
};

export default ComponentRegistry;
