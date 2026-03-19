import { useRef, useState, useCallback, useEffect } from 'react';
import io from "socket.io-client";
import server from '../environment';

const peerConfigConnections = {
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
    ]
};

/**
 * Manages WebRTC peer connections and Socket.io signaling.
 */
export default function useWebRTC(createBlackSilence) {
    const socketRef = useRef();
    const socketIdRef = useRef();
    const connectionsRef = useRef({});
    const participantsRef = useRef([]);

    const [participants, setParticipants] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newMessages, setNewMessages] = useState(0);

    // --- Helpers ---
    const addOrReplaceStream = useCallback((connection, stream) => {
        if (!connection || !stream) return;
        const senders = connection.getSenders();
        stream.getTracks().forEach(track => {
            const existingSender = senders.find(s => s.track?.kind === track.kind);
            if (existingSender) {
                existingSender.replaceTrack(track);
            } else {
                connection.addTrack(track, stream);
            }
        });
    }, []);

    const renegotiateAll = useCallback((stream) => {
        if (!socketRef.current || !socketRef.current.connected) return;
        
        for (let id in connectionsRef.current) {
            if (id === socketIdRef.current) continue;
            addOrReplaceStream(connectionsRef.current[id], stream);
            connectionsRef.current[id].createOffer().then((description) => {
                connectionsRef.current[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id,
                            JSON.stringify({ 'sdp': connectionsRef.current[id].localDescription }));
                    })
                    .catch(e => console.error("Renegotiation offer error:", e));
            });
        }
    }, [addOrReplaceStream]);

    // --- Signal handler ---
    const gotMessageFromServer = useCallback((fromId, message) => {
        const signal = JSON.parse(message);
        const connections = connectionsRef.current;

        if (fromId !== socketIdRef.current) {
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId,
                                    JSON.stringify({ 'sdp': connections[fromId].localDescription }));
                            }).catch(e => console.error("Answer setLocalDescription error:", e));
                        }).catch(e => console.error("Create answer error:", e));
                    }
                }).catch(e => console.error("SetRemoteDescription error:", e));
            }

            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.error("Add ICE candidate error:", e));
            }
        }
    }, []);

    // --- Chat ---
    const addMessage = useCallback((data, sender, socketIdSender) => {
        setMessages((prev) => [...prev, { sender, data }]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prev) => prev + 1);
        }
    }, []);

    const sendMessage = useCallback((messageText, username) => {
        if (socketRef.current) {
            socketRef.current.emit('chat-message', messageText, username);
        }
    }, []);

    const resetNewMessages = useCallback(() => setNewMessages(0), []);

    // --- Connect to socket server ---
    const connectToSocket = useCallback((username) => {
        // PROACTIVE: Add local participant to UI immediately even before socket connects
        const initialLocalParticipant = {
            id: 'local-temp-id',
            socketId: 'local-temp-id',
            name: username || "You (Local)",
            stream: window.localStream,
            local: true
        };
        
        setParticipants([initialLocalParticipant]);
        participantsRef.current = [initialLocalParticipant];

        // Now initiate connection
        socketRef.current = io.connect(server, { secure: false });

        socketRef.current.on('signal', gotMessageFromServer);

        socketRef.current.on('connect', () => {
            const myId = socketRef.current.id;
            socketIdRef.current = myId;
            socketRef.current.emit('join-call', window.location.pathname);

            // Update local participant with real socket ID
            setParticipants(prev => prev.map(p => 
                p.local ? { ...p, id: myId, socketId: myId } : p
            ));
            
            socketRef.current.on('chat-message', addMessage);

            socketRef.current.on('user-left', (id) => {
                setParticipants((prev) => {
                    const filtered = prev.filter((p) => p.socketId !== id);
                    participantsRef.current = filtered;
                    return filtered;
                });
                if (connectionsRef.current[id]) {
                    connectionsRef.current[id].close();
                    delete connectionsRef.current[id];
                }
            });

            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {
                    if (socketListId === socketIdRef.current) return;
                    if (connectionsRef.current[socketListId]) return;

                    const pc = new RTCPeerConnection(peerConfigConnections);
                    connectionsRef.current[socketListId] = pc;

                    pc.onicecandidate = (event) => {
                        if (event.candidate) {
                            socketRef.current.emit('signal', socketListId,
                                JSON.stringify({ 'ice': event.candidate }));
                        }
                    };

                    // ✅ Only add a participant tile once a real stream arrives.
                    // This prevents ghost/empty tiles for peers whose stream hasn't
                    // been received yet (i.e., eliminates premature participant entries).
                    pc.ontrack = (event) => {
                        const remoteStream = event.streams[0];
                        if (!remoteStream) return; // guard: ignore trackless events
                        setParticipants(prev => {
                            const exists = prev.find(p => p.socketId === socketListId);
                            if (exists) {
                                // Stream updated (e.g. renegotiation / screen share)
                                return prev.map(p =>
                                    p.socketId === socketListId ? { ...p, stream: remoteStream } : p
                                );
                            }
                            // First real stream → add the tile now
                            return [...prev, {
                                id: socketListId,
                                socketId: socketListId,
                                name: "Remote User",
                                stream: remoteStream,
                                local: false,
                            }];
                        });
                    };

                    // Add local stream to the peer connection
                    const stream = window.localStream || createBlackSilence();
                    addOrReplaceStream(pc, stream);

                    // Initiator: the user who just joined creates the offer
                    if (id === socketIdRef.current) {
                        pc.createOffer().then((description) => {
                            pc.setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', socketListId,
                                    JSON.stringify({ 'sdp': pc.localDescription }));
                            });
                        });
                    }
                });
            });
        });
    }, [gotMessageFromServer, addMessage, addOrReplaceStream, createBlackSilence]);

    // Called by VideoMeetPage once after getUserMedia resolves.
    // This replaces the old 500ms polling interval that caused constant re-renders.
    const updateLocalStream = useCallback(() => {
        if (!window.localStream) return;
        setParticipants(prev => {
            const localP = prev.find(p => p.local);
            if (!localP) return prev;
            if (localP.stream === window.localStream) return prev;
            return prev.map(p => p.local ? { ...p, stream: window.localStream } : p);
        });
    }, []);

    return {
        participants,
        messages,
        newMessages,
        sendMessage,
        resetNewMessages,
        connectToSocket,
        renegotiateAll,
        updateLocalStream,
    };
}

