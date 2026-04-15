import React from 'react';
import { motion } from 'framer-motion';

export default function HeroGraphics() {
    // 3D Isometric layered effect inspired by Medusa and Raystack
    const layers = [
        {
            id: 'base-grid',
            yOffset: 0,
            scale: 1,
            opacity: 1,
            content: (
                <rect width="600" height="400" rx="30" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
            )
        },
        {
            id: 'shadow-layer',
            yOffset: -20,
            scale: 0.95,
            opacity: 0.8,
            content: (
                <rect width="600" height="400" rx="30" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="2" style={{ filter: 'drop-shadow(0 20px 40px rgba(59,130,246,0.1))' }} />
            )
        },
        {
            id: 'circuit-layer',
            yOffset: -40,
            scale: 0.9,
            opacity: 0.9,
            content: (
                <g>
                    <rect width="600" height="400" rx="30" fill="#ffffff" stroke="#93c5fd" strokeWidth="3" style={{ filter: 'drop-shadow(0 30px 60px rgba(79,70,229,0.15))' }} />
                    <g stroke="#dbeafe" strokeWidth="2" fill="none">
                        <path d="M 300 200 L 150 100 M 300 200 L 450 100 M 300 200 L 150 300 M 300 200 L 450 300" />
                        <circle cx="150" cy="100" r="40" fill="#ffffff" />
                        <circle cx="450" cy="100" r="40" fill="#ffffff" />
                        <circle cx="150" cy="300" r="40" fill="#ffffff" />
                        <circle cx="450" cy="300" r="40" fill="#ffffff" />
                    </g>
                </g>
            )
        },
        {
            id: 'core-layer',
            yOffset: -60,
            scale: 0.4,
            opacity: 1,
            content: (
                <g>
                    <rect x="150" y="50" width="300" height="300" rx="40" fill="#3b82f6" />
                    <rect x="170" y="70" width="260" height="260" rx="30" fill="#4f46e5" />
                    <path d="M 300 120 L 360 170 L 340 240 L 260 240 L 240 170 Z" fill="#ffffff" opacity="0.9" />
                    <circle cx="300" cy="200" r="20" fill="#2563eb" />
                </g>
            )
        }
    ];

    return (
        <div className="relative w-full h-full min-h-[500px] flex items-center justify-center -rotate-x-12 rotate-y-12 transform-style-3d perspective-1000">
            <svg
                viewBox="0 0 600 400"
                className="w-full max-w-2xl overflow-visible"
                style={{ transform: 'rotateX(55deg) rotateZ(45deg)' }}
            >
                <defs>
                    <linearGradient id="glow" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.8" />
                    </linearGradient>
                </defs>

                {layers.map((layer, i) => (
                    <motion.g
                        key={layer.id}
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: layer.opacity, y: layer.yOffset }}
                        transition={{
                            duration: 1.2,
                            delay: i * 0.2,
                            ease: [0.25, 1, 0.5, 1]
                        }}
                        style={{ transformOrigin: 'center', scale: layer.scale }}
                    >
                        {layer.content}
                    </motion.g>
                ))}

                {/* Floating active orbs */}
                {[
                    { cx: 150, cy: 100, delay: 1 },
                    { cx: 450, cy: 100, delay: 1.2 },
                    { cx: 150, cy: 300, delay: 1.4 },
                    { cx: 450, cy: 300, delay: 1.6 },
                ].map((orb, i) => (
                    <motion.circle
                        key={`orb-${i}`}
                        cx={orb.cx}
                        cy={orb.cy}
                        r="12"
                        fill="#8b5cf6"
                        initial={{ scale: 0, opacity: 0, y: -40 }}
                        animate={{ scale: 1, opacity: 1, y: [-40, -50, -40] }}
                        transition={{
                            scale: { duration: 0.5, delay: orb.delay },
                            y: { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                        }}
                    />
                ))}
            </svg>
        </div>
    );
}
