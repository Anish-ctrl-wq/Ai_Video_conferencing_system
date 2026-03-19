import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Manages local media streams: camera, microphone, and screen share.
 *
 * Key design decisions to prevent flickering:
 * - `video` and `audio` toggle state is mirrored in refs so `getUserMedia`
 *   can read the latest values WITHOUT having them in its dependency array.
 *   This keeps `getUserMedia` (and therefore `startMedia`) referentially
 *   stable across renders — the VideoMeetPage `useEffect([startMedia])`
 *   only fires once on mount.
 * - `startMedia` is guarded by a `hasStartedRef` boolean ref so it is a
 *   true one-shot initialiser and never recreates the stream on re-renders.
 */
export default function useMediaStream() {
    const localVideoRef = useRef(null);
    const isAcquiring = useRef(false);
    const hasStartedRef = useRef(false); // prevents startMedia running more than once

    const [screenAvailable, setScreenAvailable] = useState(false);
    const [mediaReady, setMediaReady] = useState(false);

    const [video, setVideo] = useState(true);
    const [audio, setAudio] = useState(true);
    const [screen, setScreen] = useState(false);

    // Refs that mirror toggle state — readable inside stable callbacks
    const videoEnabledRef = useRef(true);
    const audioEnabledRef = useRef(true);

    // Keep refs in sync whenever the boolean state changes
    useEffect(() => { videoEnabledRef.current = video; }, [video]);
    useEffect(() => { audioEnabledRef.current = audio; }, [audio]);

    // --- Utility: generate dummy tracks for when media is unavailable ---
    const silence = useCallback(() => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = ctx.createOscillator();
            const dst = oscillator.connect(ctx.createMediaStreamDestination());
            oscillator.start();
            ctx.resume();
            const track = dst.stream.getAudioTracks()[0];
            track.enabled = false;
            return track;
        } catch (e) {
            return null;
        }
    }, []);

    const black = useCallback(({ width = 640, height = 480 } = {}) => {
        try {
            const canvas = Object.assign(document.createElement('canvas'), { width, height });
            canvas.getContext('2d').fillRect(0, 0, width, height);
            const stream = canvas.captureStream();
            const track = stream.getVideoTracks()[0];
            track.enabled = false;
            return track;
        } catch (e) {
            return null;
        }
    }, []);

    const createBlackSilence = useCallback(
        (...args) => {
            const b = black(...args);
            const s = silence();
            const tracks = [];
            if (b) tracks.push(b);
            if (s) tracks.push(s);
            return new MediaStream(tracks);
        },
        [black, silence]
    );

    // --- getUserMedia ---
    // IMPORTANT: No video/audio state in the dependency array.
    // We read the ref values instead so this function stays stable.
    const getUserMedia = useCallback(async (onStreamReady) => {
        if (isAcquiring.current) return window.localStream;
        isAcquiring.current = true;
        setMediaReady(false);

        try {
            const constraints = {
                video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
                audio: true,
            };

            let stream;
            try {
                stream = await navigator.mediaDevices.getUserMedia(constraints);
            } catch (err) {
                console.warn('Full getUserMedia failed, trying partial hardware:', err);
                try {
                    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
                } catch (err2) {
                    try {
                        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
                    } catch (err3) {
                        console.error('Hardware media absolutely failed.');
                        stream = createBlackSilence();
                    }
                }
            }

            // Apply current toggle state from refs (not from closed-over state)
            stream.getVideoTracks().forEach(track => { track.enabled = videoEnabledRef.current; });
            stream.getAudioTracks().forEach(track => { track.enabled = audioEnabledRef.current; });

            // Recover if a track ends unexpectedly (e.g. device disconnected)
            stream.getTracks().forEach(track => {
                track.onended = () => {
                    if (window.localStream === stream && !isAcquiring.current) {
                        console.warn(`Local track ${track.kind} ended unexpectedly. Restarting...`);
                        getUserMedia(onStreamReady);
                    }
                };
            });

            // Stop old tracks cleanly before replacing
            if (window.localStream && window.localStream !== stream) {
                window.localStream.getTracks().forEach(t => {
                    t.onended = null;
                    t.stop();
                });
            }

            window.localStream = stream;

            // Attach to lobby preview video element
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
                localVideoRef.current.play().catch(e => console.warn('Autoplay blocked:', e));
                localVideoRef.current.onloadedmetadata = () => {
                    localVideoRef.current?.play().catch(() => {});
                };
            }

            setMediaReady(true);
            isAcquiring.current = false;

            if (onStreamReady) onStreamReady(stream);
            return stream;
        } catch (error) {
            console.error('Critical error in getUserMedia:', error);
            isAcquiring.current = false;
            setMediaReady(true);
            return window.localStream;
        }
        // NO video/audio state here — use refs instead to keep this function stable
    }, [createBlackSilence]); // eslint-disable-line react-hooks/exhaustive-deps

    const getDisplayMedia = useCallback(async (onStreamReady) => {
        if (!navigator.mediaDevices.getDisplayMedia) {
            console.error('Screen sharing not supported');
            return;
        }

        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true,
                surfaceSwitching: "include",
                selfBrowserSurface: "exclude", // modern browsers
            });

            const videoTrack = screenStream.getVideoTracks()[0];
            
            // Detect if the shared surface is this same meeting tab
            let isMeetingTab = false;
            if (typeof videoTrack.getCaptureHandle === 'function') {
                const handle = videoTrack.getCaptureHandle();
                if (handle && handle.handle === 'video-meet-tab') {
                    isMeetingTab = true;
                }
            } else {
                // Fallback for older browsers
                const settings = videoTrack.getSettings();
                if (settings.displaySurface === 'browser' && videoTrack.label.includes(document.title)) {
                    isMeetingTab = true;
                }
            }

            if (isMeetingTab) {
                alert("You are sharing the meeting tab. Please select Entire Screen or another Window.");
                screenStream.getTracks().forEach(track => track.stop());
                setScreen(false);
                return getUserMedia(onStreamReady);
            }

            // Revert to camera when user stops sharing via browser UI
            if (videoTrack) {
                videoTrack.onended = () => {
                    setScreen(false);
                };
            }

            if (window.localStream) {
                window.localStream.getTracks().forEach(track => track.stop());
            }

            window.localStream = screenStream;
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = screenStream;
                localVideoRef.current.play().catch(e => console.error(e));
            }

            if (onStreamReady) onStreamReady(screenStream);
            return screenStream;
        } catch (error) {
            console.error('Error sharing screen:', error);
            setScreen(false);
            return getUserMedia(onStreamReady);
        }
    }, [getUserMedia]);

    // --- Start media (one-shot initialiser) ---
    // Does NOT depend on mediaReady state — uses a ref guard instead.
    // This keeps startMedia referentially stable so the VideoMeetPage
    // useEffect([startMedia]) only fires once, not on every render.
    const startMedia = useCallback(async () => {
        if (hasStartedRef.current || isAcquiring.current) return window.localStream;
        hasStartedRef.current = true;
        return await getUserMedia();
    }, [getUserMedia]);

    // --- Cleanup ---
    const stopAllTracks = useCallback(() => {
        if (window.localStream) {
            window.localStream.getTracks().forEach(track => {
                track.onended = null;
                track.stop();
            });
            window.localStream = null;
        }
        hasStartedRef.current = false;
        setMediaReady(false);
    }, []);

    // --- Toggles: only enable/disable existing tracks, never recreate the stream ---
    const toggleVideo = useCallback(() => {
        setVideo(prev => {
            const next = !prev;
            videoEnabledRef.current = next;
            if (window.localStream) {
                window.localStream.getVideoTracks().forEach(t => { t.enabled = next; });
            }
            return next;
        });
    }, []);

    const toggleAudio = useCallback(() => {
        setAudio(prev => {
            const next = !prev;
            audioEnabledRef.current = next;
            if (window.localStream) {
                window.localStream.getAudioTracks().forEach(t => { t.enabled = next; });
            }
            return next;
        });
    }, []);

    const toggleScreen = useCallback(() => {
        setScreen(prev => !prev);
    }, []);

    // Screen share availability check and capture handle configuration (runs once)
    useEffect(() => {
        if (navigator.mediaDevices?.getDisplayMedia) {
            setScreenAvailable(true);
        }
        if (navigator.mediaDevices?.setCaptureHandleConfig) {
            try {
                navigator.mediaDevices.setCaptureHandleConfig({
                    handle: 'video-meet-tab',
                    permittedOrigins: ['*'],
                });
            } catch (e) {
                console.warn('Capture handle config failed:', e);
            }
        }
    }, []);

    return {
        localVideoRef,
        video,
        audio,
        screen,
        screenAvailable,
        mediaReady,
        startMedia,
        getUserMedia,
        getDisplayMedia,
        stopAllTracks,
        toggleVideo,
        toggleAudio,
        toggleScreen,
        createBlackSilence,
    };
}
