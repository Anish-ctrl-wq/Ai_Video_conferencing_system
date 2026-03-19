import React from "react";

export default function MeetingLobby({ username, onUsernameChange, onConnect, localVideoRef, mediaReady }) {
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && username.trim() && mediaReady) {
            onConnect();
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans text-slate-100 overflow-hidden relative">
            {/* Ambient Background */}
            <div className="absolute top-0 -left-4 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
            <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
            
            <div className="relative z-10 p-8 sm:p-12 w-full max-w-2xl rounded-[3rem] bg-slate-900 shadow-2xl border border-white/5 transition-all">
                <div className="mb-10 text-center">
                    <span className="inline-block px-4 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-black tracking-[0.2em] uppercase mb-6 border border-indigo-500/20">
                        Secure Meeting Lobby
                    </span>
                    <h2 className="text-4xl sm:text-6xl font-black mb-4 tracking-tighter bg-gradient-to-b from-white to-slate-500 bg-clip-text text-transparent">
                        Check Your Setup
                    </h2>
                    <p className="text-slate-400 text-lg font-medium">
                        Set your display name and check your camera before entering.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    {/* PREVIEW */}
                    <div className="space-y-4">
                        <div className="rounded-[2.5rem] overflow-hidden aspect-video bg-slate-800 shadow-inner border border-white/5 relative group">
                            {!mediaReady && (
                                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-sm">
                                    <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Waking Media...</p>
                                </div>
                            )}
                            <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-xl border border-white/10">
                                <div className={`w-2 h-2 rounded-full ${mediaReady ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></div>
                                <span className="text-[10px] font-black uppercase tracking-wider text-white">Preview</span>
                            </div>
                            <video 
                                className="w-full h-full object-cover scale-x-[-1]" 
                                ref={localVideoRef} 
                                autoPlay 
                                playsInline 
                                muted 
                            />
                        </div>
                    </div>

                    {/* INPUTS */}
                    <div className="flex flex-col gap-6">
                        <div className="relative group">
                            <label className="absolute -top-2 left-6 px-2 bg-slate-900 text-[10px] uppercase tracking-[0.2em] font-black text-indigo-500 z-10">
                                Display Name
                            </label>
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={username}
                                onChange={(e) => onUsernameChange(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="w-full bg-slate-800/50 border border-white/5 rounded-2xl px-6 py-5 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            />
                        </div>

                        <button 
                            onClick={onConnect}
                            disabled={!username.trim() || !mediaReady}
                            className={`w-full py-5 rounded-2xl text-white font-black uppercase tracking-widest transition-all shadow-xl active:scale-[0.98] ${
                                username.trim() && mediaReady 
                                ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/25' 
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none'
                            }`}
                        >
                            {mediaReady ? 'Join Meeting' : 'Waking Up...'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
