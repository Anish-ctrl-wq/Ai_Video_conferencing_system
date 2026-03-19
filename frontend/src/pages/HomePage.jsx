import React, { useContext, useState } from "react";
import withAuth from "../utils/withAuth";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

function HomeComponent() {
    let navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");
    const { addToUserHistory } = useContext(AuthContext);

    const generateMeetingId = () => {
        const chars = "abcdefghijklmnopqrstuvwxyz";
        const rand = (len) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
        return `${rand(3)}-${rand(4)}-${rand(3)}`;
    };

    const handleCreateMeeting = async () => {
        const newId = generateMeetingId();
        await addToUserHistory(newId);
        navigate(`/meet/${newId}`);
    };

    let handleJoinVideoCall = async () => {
        if (!meetingCode.trim()) return;
        await addToUserHistory(meetingCode);
        navigate(`/meet/${meetingCode}`);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/auth");
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
            {/* NAVBAR */}
            <nav className="flex items-center justify-between px-6 py-4 bg-slate-900/50 border-b border-slate-800 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-lg">N</div>
                    <h2 className="text-xl font-bold tracking-tight">NexaMeet</h2>
                </div>

                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate("/history")}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-slate-800 transition-all text-slate-300 hover:text-white"
                    >
                        <span>🕒</span>
                        <span className="text-sm font-medium">History</span>
                    </button>

                    <button 
                        onClick={handleLogout}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-red-600/20 hover:text-red-400 transition-all text-sm font-medium border border-slate-700 hover:border-red-500/30"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            {/* MAIN CONTENT */}
            <main className="flex-1 flex flex-col md:flex-row items-center justify-center p-6 md:p-12 relative overflow-hidden">
                {/* Background accents */}
                <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] -z-10"></div>
                <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[120px] -z-10"></div>

                <div className="max-w-xl w-full text-center md:text-left space-y-8">
                    <div className="space-y-4">
                        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
                            Quality Video Calls for <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-indigo-600">everyone, everywhere.</span>
                        </h1>
                        <p className="text-lg text-slate-400 max-w-lg mx-auto md:mx-0">
                            Experience crystal clear video and low-latency audio. Simple, reliable, and secure.
                        </p>
                    </div>

                    {/* Create Meeting */}
                    <button
                        onClick={handleCreateMeeting}
                        className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white rounded-2xl font-bold text-lg transition-all shadow-xl shadow-indigo-600/30"
                    >
                        <span className="text-xl">🎥</span>
                        Create Meeting
                    </button>

                    {/* Divider */}
                    <div className="flex items-center gap-4">
                        <div className="flex-1 h-px bg-slate-800"></div>
                        <span className="text-slate-600 text-sm font-medium uppercase tracking-widest">or join one</span>
                        <div className="flex-1 h-px bg-slate-800"></div>
                    </div>

                    {/* Join Meeting */}
                    <div className="bg-slate-900/40 p-2 rounded-2xl border border-slate-800 backdrop-blur-sm flex flex-col sm:flex-row gap-2 shadow-2xl">
                        <input 
                            type="text"
                            placeholder="Enter a meeting code"
                            value={meetingCode}
                            onChange={(e) => setMeetingCode(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleJoinVideoCall()}
                            className="flex-1 bg-transparent px-6 py-4 text-slate-100 placeholder:text-slate-600 outline-none rounded-xl focus:bg-slate-800/50 transition-all"
                        />
                        <button 
                            onClick={handleJoinVideoCall}
                            disabled={!meetingCode.trim()}
                            className="px-8 py-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:hover:bg-slate-700 text-white rounded-xl font-bold transition-all active:scale-95"
                        >
                            Join Meeting
                        </button>
                    </div>
                </div>

                {/* Right side decoration could go here if needed, like an illustration or image */}
            </main>
        </div>
    );
}

export default withAuth(HomeComponent);
