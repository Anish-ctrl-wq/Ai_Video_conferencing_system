import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function HistoryPage() {
    const { getHistoryOfUser } = useAuth();
    const navigate = useNavigate();

    const [meetings, setMeetings] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setLoading(true);
                const history = await getHistoryOfUser();
                setMeetings(Array.isArray(history) ? history : []);
            } catch {
                setError("Unable to load meeting history");
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [getHistoryOfUser]);

    const sortedMeetings = useMemo(
        () =>
            [...meetings].sort((a, b) => {
                return new Date(b.date).getTime() - new Date(a.date).getTime();
            }),
        [meetings]
    );

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString("en-IN", {
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 font-sans">
            <div className="max-w-4xl mx-auto">
                {/* HEADER */}
                <div className="flex items-center justify-between mb-10">
                    <div className="space-y-1">
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Meeting History</h1>
                        <p className="text-slate-500 text-sm">Review your past sessions and join again</p>
                    </div>
                    <button 
                        onClick={() => navigate("/home")}
                        className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-all shadow-lg"
                        title="Back to Home"
                    >
                        <span className="text-xl">🏠</span>
                    </button>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm flex items-center gap-2">
                        <span>⚠️</span> {error}
                    </div>
                )}

                {loading ? (
                    <div className="space-y-4 animate-pulse">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-slate-900/50 rounded-2xl border border-slate-800"></div>
                        ))}
                    </div>
                ) : sortedMeetings.length === 0 ? (
                    <div className="bg-slate-900/30 border border-slate-800/50 backdrop-blur-sm p-12 rounded-3xl text-center shadow-xl">
                        <div className="text-5xl mb-4 opacity-20">📂</div>
                        <h2 className="text-xl font-bold text-slate-300 mb-2">No meetings yet</h2>
                        <p className="text-slate-500 max-w-xs mx-auto">Your completed meeting sessions will appear here once you join or host them.</p>
                        <button 
                            onClick={() => navigate("/home")}
                            className="mt-6 px-6 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded-xl transition-all font-medium border border-indigo-500/20"
                        >
                            Start a meeting
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {sortedMeetings.map((meeting, index) => (
                            <div 
                                key={`${meeting.meetingCode}-${meeting.date}-${index}`} 
                                className="group bg-slate-900/50 border border-slate-800 hover:border-indigo-500/30 p-5 rounded-2xl flex flex-col sm:row flex-wrap sm:flex-nowrap items-center justify-between gap-4 transition-all hover:bg-slate-900 shadow-lg"
                            >
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <div className="w-12 h-12 bg-indigo-600/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                        <span className="text-xl">📹</span>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">Session ID</span>
                                            <span className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] font-mono text-slate-400 truncate max-w-[100px]">{meeting.meetingCode}</span>
                                        </div>
                                        <h3 className="text-lg font-bold group-hover:text-white transition-colors">
                                            Meeting on {formatDate(meeting.date).split(',')[0]}
                                        </h3>
                                        <p className="text-xs text-slate-500 font-medium">
                                            {formatDate(meeting.date).split(',')[1]}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => navigate(`/meet/${meeting.meetingCode}`)}
                                    className="w-full sm:w-auto px-6 py-3 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white rounded-xl transition-all font-bold border border-indigo-500/20 group-hover:border-indigo-500 shadow-sm"
                                >
                                    Rejoin Session
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
