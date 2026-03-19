import * as React from "react";
import { useAuth } from "../contexts/AuthContext";

export default function AuthenticationPage() {
    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [name, setName] = React.useState("");
    const [error, setError] = React.useState("");
    const [message, setMessage] = React.useState("");
    const [isSignUp, setIsSignUp] = React.useState(false);
    const [successOpen, setSuccessOpen] = React.useState(false);

    const { handleRegister, handleLogin } = useAuth();

    const handleAuth = async (e) => {
        if (e) e.preventDefault();
        try {
            setError("");
            if (!username.trim() || !password.trim() || (isSignUp && !name.trim())) {
                setError("Please fill all required fields");
                return;
            }

            if (isSignUp) {
                const result = await handleRegister(name.trim(), username.trim(), password);
                setMessage(result);
                setSuccessOpen(true);
                setTimeout(() => setSuccessOpen(false), 3500);
                setIsSignUp(false);
                setName("");
                setPassword("");
            } else {
                await handleLogin(username.trim(), password);
            }
        } catch (err) {
            const authMessage = err.response?.data?.message || "An error occurred";
            setError(authMessage);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 md:grid-cols-12 bg-slate-950 text-slate-100 font-sans">
            {/* LEFT SIDE - DECORATIVE */}
            <div className="hidden md:flex md:col-span-7 items-center justify-center p-12 bg-gradient-to-br from-indigo-900 via-slate-900 to-black relative overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]"></div>
                
                <div className="relative z-10 max-w-lg">
                    <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold tracking-widest uppercase mb-6 border border-indigo-500/20">
                        NexaMeet Access
                    </span>
                    <h1 className="text-5xl lg:text-6xl font-extrabold mb-6 leading-tight tracking-tight">
                        Secure calls with a <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">focused workspace</span>
                    </h1>
                    <p className="text-lg text-slate-400 leading-relaxed max-w-md">
                        Host reliable meetings, join quickly, and keep your activity history in one place.
                    </p>
                </div>
            </div>

            {/* RIGHT SIDE - FORM */}
            <div className="col-span-1 md:col-span-5 flex flex-col items-center justify-center p-6 sm:p-12 bg-slate-900/50 backdrop-blur-sm relative">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col items-center mb-10">
                        <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-indigo-600/20 rotate-3">
                            <span className="text-3xl">🔐</span>
                        </div>
                        <h2 className="text-3xl font-bold mb-2">
                            {isSignUp ? "Create account" : "Welcome back"}
                        </h2>
                        <p className="text-slate-500 text-sm">
                            {isSignUp ? "Join NexaMeet today" : "Sign in to your workspace"}
                        </p>
                    </div>

                    {/* TOGGLE TABS */}
                    <div className="flex p-1.5 bg-slate-800/50 rounded-2xl mb-8 border border-slate-700/50">
                        <button 
                            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${!isSignUp ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                            onClick={() => setIsSignUp(false)}
                        >
                            Sign In
                        </button>
                        <button 
                            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${isSignUp ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                            onClick={() => setIsSignUp(true)}
                        >
                            Sign Up
                        </button>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-4">
                        {isSignUp && (
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Enter your name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition shadow-inner"
                                />
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Username</label>
                            <input
                                required
                                type="text"
                                placeholder="Enter username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition shadow-inner"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
                            <input
                                required
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition shadow-inner"
                            />
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3 px-4 rounded-xl flex items-center gap-2">
                                <span>⚠️</span> {error}
                            </div>
                        )}

                        <button 
                            type="submit" 
                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 mt-6"
                        >
                            {isSignUp ? "Register Account" : "Login to Dashboard"}
                        </button>
                    </form>
                </div>
            </div>

            {/* NOTIFICATION TOAST */}
            {successOpen && (
                <div className="fixed bottom-8 right-8 z-50 animate-bounce-in">
                    <div className="bg-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
                        <span className="text-xl">✅</span>
                        <div>
                            <p className="font-bold text-sm">Success</p>
                            <p className="text-xs opacity-90">{message}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
