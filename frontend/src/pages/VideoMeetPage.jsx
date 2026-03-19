import React, { useCallback, useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import MeetingLobby from "../components/MeetingLobby";
import MeetingStage from "../components/MeetingStage";

import useMediaStream from "../hooks/useMediaStream";
import useWebRTC from "../hooks/useWebRTC";

export default function VideoMeetPage() {
    const navigate = useNavigate();

    const [askForUsername, setAskForUsername] = useState(true);
    const [username, setUsername] = useState("");

    const {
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
    } = useMediaStream();

    const {
        participants,
        messages,
        newMessages,
        sendMessage,
        resetNewMessages,
        connectToSocket,
        renegotiateAll,
        updateLocalStream,
    } = useWebRTC(createBlackSilence);

    // Start media once on mount. updateLocalStream syncs the participant list
    // after the stream is ready without requiring the old polling interval.
    useEffect(() => {
        startMedia().then(() => updateLocalStream());
    // startMedia and updateLocalStream are both stable (no state deps) — this runs once.
    }, [startMedia, updateLocalStream]); // eslint-disable-line react-hooks/exhaustive-deps

    // Ref to detect real screen-toggle changes vs. unrelated re-renders
    const prevScreenRef = useRef(false);

    // Handle screen share toggle — only fires when `screen` actually flips.
    // Does NOT list mediaReady or getUserMedia to avoid triggering on stream restarts.
    useEffect(() => {
        if (prevScreenRef.current === screen) return; // guard: only act on real changes
        prevScreenRef.current = screen;
        if (!askForUsername) {
            if (screen) {
                getDisplayMedia((stream) => {
                    renegotiateAll(stream);
                    updateLocalStream(); // Fixes local video staying black
                });
            } else {
                getUserMedia((stream) => {
                    renegotiateAll(stream);
                    updateLocalStream(); // Fixes local video staying black
                });
            }
        }
    }, [screen, askForUsername, getDisplayMedia, getUserMedia, renegotiateAll, updateLocalStream]);

    const connect = useCallback(() => {
        const finalName = username.trim() || "Guest";
        setUsername(finalName);
        setAskForUsername(false);
        // Socket connection starts here
        connectToSocket(finalName);
    }, [connectToSocket, username]);

    const handleEndCall = useCallback(() => {
        stopAllTracks();
        navigate("/");
    }, [navigate, stopAllTracks]);

    const handleSendMessage = useCallback(
        (messageText) => {
            sendMessage(messageText, username || "Guest");
        },
        [sendMessage, username]
    );

    const handleToggleChat = useCallback(() => {
        resetNewMessages();
    }, [resetNewMessages]);

    if (askForUsername) {
        return (
            <MeetingLobby
                username={username}
                onUsernameChange={setUsername}
                onConnect={connect}
                localVideoRef={localVideoRef}
                mediaReady={mediaReady}
            />
        );
    }

    return (
        <MeetingStage
            username={username || "Guest"}
            participants={participants.map((p) =>
                p.local ? { ...p, audioOff: !audio, screen: screen } : p
            )}
            messages={messages}
            newMessages={newMessages}
            onSendMessage={handleSendMessage}
            onEndCall={handleEndCall}
            video={video}
            audio={audio}
            screen={screen}
            screenAvailable={screenAvailable}
            onToggleVideo={toggleVideo}
            onToggleAudio={toggleAudio}
            onToggleScreen={toggleScreen}
            onToggleChat={handleToggleChat}
        />
    );
}
