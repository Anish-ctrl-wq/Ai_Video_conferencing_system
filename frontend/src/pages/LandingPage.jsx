import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
    const navigate = useNavigate();

    const handleGuestJoin = () => {
        const meetingId = Math.random().toString(36).substring(2, 8);
        navigate(`/meet/${meetingId}`);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col overflow-hidden relative">
            {/* Ambient background blobs */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[130px] -z-0 pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-600/8 rounded-full blur-[130px] -z-0 pointer-events-none" />

            {/* NAVBAR */}
            <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/5 backdrop-blur-sm bg-slate-950/60">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-600/30">
                        N
                    </div>
                    <h2 className="text-xl font-bold tracking-tight">NexaMeet</h2>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleGuestJoin}
                        className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                    >
                        Join as Guest
                    </button>
                    <button
                        onClick={() => navigate('/auth')}
                        className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                    >
                        Register
                    </button>
                    <button
                        onClick={() => navigate('/auth')}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-all shadow-lg shadow-indigo-600/25 active:scale-95"
                    >
                        Login
                    </button>
                </div>
            </nav>

            {/* HERO */}
            <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-24 md:py-32">
                <span className="inline-block px-4 py-1.5 mb-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold tracking-[0.2em] uppercase">
                    Video Conferencing · Re-imagined
                </span>

                {/* <h1 className="text-4xl sm:text-6xl md:text-7xl font-black leading-tight tracking-tighter max-w-4xl mb-6">
                    <span className="bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
                        Connect with your
                    </span>{' '}
                    <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                        loved ones
                    </span>
                </h1> */}

                <p className="text-lg md:text-xl text-slate-400 max-w-xl mb-12 leading-relaxed">
                    Crystal-clear video calls, secure and real-time. Join a meeting instantly — no downloads needed.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => navigate('/auth')}
                        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-lg transition-all shadow-2xl shadow-indigo-600/30 hover:scale-[1.03] active:scale-95"
                    >
                        Get Started
                    </button>
                    <button
                        onClick={handleGuestJoin}
                        className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl font-bold text-lg transition-all active:scale-95"
                    >
                        Join as Guest →
                    </button>
                </div>
            </main>
        </div>
    );
}
