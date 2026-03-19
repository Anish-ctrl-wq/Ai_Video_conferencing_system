import React, { useEffect, useState } from "react";

/** Returns current time as e.g. "6:32 PM" */
const getCurrentTime = () =>
  new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });

/**
 * MeetingToolbar: Three-section bottom bar.
 * Left: live timer + meeting code + participant count.
 * Center: mic / camera / screen-share / end-call controls.
 * Right: participants panel + chat toggle.
 */
const MeetingToolbar = ({
  audio = true,
  video = true,
  screen = false,
  participantCount = 1,
  meetingCode = "",
  onToggleAudio,
  onToggleVideo,
  onToggleScreen,
  onToggleChat,
  onEndCall,
}) => {
  const [currentTime, setCurrentTime] = useState(getCurrentTime);

  // Update clock every second.
  useEffect(() => {
    const id = setInterval(() => setCurrentTime(getCurrentTime()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full flex items-center justify-between pointer-events-none">

      {/* 1. Left — Timer · Meeting code · Participant count */}
      <div className="flex items-center gap-3 pointer-events-auto select-none min-w-[220px]">
        {/* Live clock */}
        <span className="text-sm font-mono font-semibold text-white">
          {currentTime}
        </span>

        <span className="text-white/20 text-sm">|</span>

        {/* Meeting code */}
        {meetingCode && (
          <span className="text-sm font-medium text-white/70 tracking-wide">
            {meetingCode}
          </span>
        )}

        <span className="text-white/20 text-sm">|</span>

        {/* Participant count */}
        <span className="flex items-center gap-1 text-sm font-medium text-white/70">
          {/* people icon */}
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          {participantCount}
        </span>
      </div>

      {/* 2. Center — Core controls */}
      <div className="flex items-center gap-3 pointer-events-auto">
        {/* MIC */}
        <button
          onClick={onToggleAudio}
          title={audio ? "Mute" : "Unmute"}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            audio ? "bg-[#3c4043] hover:bg-[#43474b]" : "bg-[#ea4335] hover:bg-[#d93025]"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" x2="12" y1="19" y2="22"/>
          </svg>
        </button>

        {/* CAMERA */}
        <button
          onClick={onToggleVideo}
          title={video ? "Turn off camera" : "Turn on camera"}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            video ? "bg-[#3c4043] hover:bg-[#43474b]" : "bg-[#ea4335] hover:bg-[#d93025]"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m22 8-6 4 6 4V8Z"/>
            <rect width="14" height="12" x="2" y="6" rx="2" ry="2"/>
          </svg>
        </button>

        {/* SCREEN SHARE */}
        <button
          onClick={onToggleScreen}
          title="Share screen"
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            screen ? "bg-blue-600 hover:bg-blue-500" : "bg-[#3c4043] hover:bg-[#43474b]"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="14" x="3" y="3" rx="2"/>
            <line x1="7" x2="17" y1="21" y2="21"/>
            <line x1="12" x2="12" y1="17" y2="21"/>
          </svg>
        </button>

        {/* END CALL */}
        <button
          onClick={onEndCall}
          title="Leave call"
          className="w-14 h-10 rounded-3xl bg-[#ea4335] hover:bg-[#d93025] flex items-center justify-center transition-all px-2 ml-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="rotate-[135deg] text-white">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
        </button>
      </div>

      {/* 3. Right — Utility icons */}
      <div className="flex items-center gap-1 pointer-events-auto min-w-[220px] justify-end">
        {/* Chat */}
        <button
          onClick={onToggleChat}
          title="Chat"
          className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      </div>

    </div>
  );
};

export default MeetingToolbar;