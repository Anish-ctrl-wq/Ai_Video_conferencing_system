import React, { useEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────
   Speaking detector: polls audio levels from
   a MediaStream using Web Audio API AnalyserNode.
   Returns true when the average frequency energy
   exceeds a threshold.
───────────────────────────────────────────── */
function useSpeaking(stream, audioOff) {
  const [speaking, setSpeaking] = useState(false);
  const rafRef = useRef(null);
  const ctxRef = useRef(null);

  useEffect(() => {
    // Don't analyse if muted or no stream/audio tracks
    if (audioOff || !stream) {
      setSpeaking(false);
      return;
    }
    const audioTracks = stream.getAudioTracks();
    if (!audioTracks.length) {
      setSpeaking(false);
      return;
    }

    let ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctxRef.current = ctx;
    } catch {
      return; // browser doesn't support AudioContext
    }

    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.3;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    const THRESHOLD = 12; // 0-255 scale; tune if needed

    const tick = () => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / data.length;
      setSpeaking(avg > THRESHOLD);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      source.disconnect();
      ctx.close().catch(() => {});
    };
  }, [stream, audioOff]);

  return speaking;
}

/* ─────────────────────────────────────────────
   Mic icon — white when on, red + slash when off
───────────────────────────────────────────── */
const MicIcon = ({ off }) =>
  off ? (
    /* Mic OFF — red with cross line */
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16" height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#ef4444"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="2" y1="2" x2="22" y2="22" />
      <path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2" />
      <path d="M5 10v2a7 7 0 0 0 12 2" />
      <path d="M15 9.34V5a3 3 0 0 0-5.68-1.33" />
      <path d="M9 9v3a3 3 0 0 0 5.12 2.12" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  ) : (
    /* Mic ON — white */
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16" height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );

/* ─────────────────────────────────────────────
   VideoItem: single participant tile
───────────────────────────────────────────── */
const VideoItem = ({ stream, name, local, videoOff, audioOff, screen }) => {
  const videoRef = useRef(null);
  const speaking = useSpeaking(stream, audioOff);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;
    if (video.srcObject === stream) return;
    video.srcObject = stream;
    const tryPlay = () => video.play().catch(() => {});
    video.onloadedmetadata = tryPlay;
    tryPlay();
  }, [stream]);

  return (
    <div className="relative w-full h-full bg-black rounded-lg overflow-hidden flex items-center justify-center">
      {/* Video feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={local}
        disablePictureInPicture
        className={`w-full h-full ${
          local && screen ? "object-contain" : `object-cover ${local ? "scale-x-[-1]" : ""}`
        }`}
      />

      {/* Avatar when camera is off */}
      {videoOff && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#3c4043]">
          <div className="w-24 h-24 rounded-full bg-[#1a73e8] flex items-center justify-center text-4xl text-white font-medium">
            {(name || "?")[0].toUpperCase()}
          </div>
        </div>
      )}

      {/* ── TOP-RIGHT: mic icon — glows green when speaking ── */}
      <div className="absolute top-3 right-3 z-10">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-150"
          style={
            speaking
              ? { background: "rgba(0,0,0,0.5)", boxShadow: "0 0 10px #22c55e, 0 0 20px #22c55e88" }
              : { background: "rgba(0,0,0,0.4)" }
          }
        >
          <MicIcon off={audioOff} />
        </div>
      </div>

      {/* ── BOTTOM-LEFT: name tag ── */}
      <div className="absolute bottom-3 left-3 z-10 bg-black/40 px-2 py-0.5 rounded-md backdrop-blur-sm">
        <span className="text-white text-xs font-medium">
          {name || "Unknown"}
        </span>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Tile width % based on participant count
───────────────────────────────────────────── */
const getTileWidthPct = (n) => {
  if (n === 1) return 100;
  if (n <= 4) return 50;
  if (n <= 9) return 33.333;
  return 25;
};

/* ─────────────────────────────────────────────
   VideoGrid: flex-wrap container
───────────────────────────────────────────── */
const VideoGrid = ({ participants = [] }) => {
  if (!participants || participants.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-[#9aa0a6] text-sm uppercase tracking-widest font-bold">
          Connecting...
        </span>
      </div>
    );
  }

  const widthPct = getTileWidthPct(participants.length);
  const GAP = 12;

  return (
    <div
      className="w-full h-full flex flex-wrap content-center justify-center"
      style={{ padding: GAP, gap: GAP }}
    >
      {participants.map((user) => {
        const tileStyle = {
          width: `calc(${widthPct}% - ${GAP}px)`,
          position: "relative",
          paddingBottom: `calc((${widthPct}% - ${GAP}px) * 9 / 16)`,
          flexShrink: 0,
        };
        return (
          <div key={user.socketId || user.id} style={tileStyle}>
            <div className="absolute inset-0 rounded-lg overflow-hidden">
              <VideoItem {...user} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default VideoGrid;