import { useCallback, useEffect, useRef, useState } from "react";

const DEEPGRAM_API_KEY = import.meta.env.VITE_DEEPGRAM_API_KEY;
const DEEPGRAM_WS_BASE =
    import.meta.env.VITE_DEEPGRAM_WS_URL ||
    "wss://api.deepgram.com/v1/listen";

// Live streaming STT using Deepgram's v1/listen WebSocket endpoint
export function useDeepgramTranscription(onFinalTranscript) {
    const [isRecording, setIsRecording] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState("idle");
    const [transcriptLines, setTranscriptLines] = useState([]);

    const socketRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const streamRef = useRef(null);

    const cleanup = useCallback(() => {
        setIsRecording(false);

        // Stop MediaRecorder
        if (mediaRecorderRef.current) {
            try {
                mediaRecorderRef.current.stop();
            } catch (e) {
                console.warn("MediaRecorder stop error:", e);
            }
            mediaRecorderRef.current = null;
        }

        // Stop mic tracks (turn off browser mic icon)
        if (streamRef.current) {
            try {
                streamRef.current.getTracks().forEach((track) => track.stop());
            } catch (e) {
                console.warn("Error stopping stream tracks:", e);
            }
            streamRef.current = null;
        }

        // Close WS
        if (socketRef.current) {
            try {
                socketRef.current.close();
            } catch (e) {
                console.warn("WebSocket close error:", e);
            }
            socketRef.current = null;
        }

        setConnectionStatus("idle");
    }, []);

    const startRecording = useCallback(async () => {
        if (!DEEPGRAM_API_KEY) {
            console.error("Set VITE_DEEPGRAM_API_KEY in your .env");
            return;
        }

        try {
            setConnectionStatus("connecting");

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            // Use the official pattern: model=nova-3, interim_results=true
            const url = `${DEEPGRAM_WS_BASE}?model=nova-3&interim_results=true&language=en-US`;
            console.log("Connecting to Deepgram WS:", url);

            const socket = new WebSocket(url, ["token", DEEPGRAM_API_KEY]);
            socketRef.current = socket;

            const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
            mediaRecorderRef.current = mediaRecorder;

            socket.onopen = () => {
                console.log("Deepgram WebSocket OPEN");
                setConnectionStatus("connected");
                setIsRecording(true);

                // Send raw webm/opus chunks directly, like in Deepgram's example
                mediaRecorder.addEventListener("dataavailable", (event) => {
                    if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
                        socket.send(event.data);
                    }
                });

                mediaRecorder.start(250); // 250 ms chunks
            };

            socket.onmessage = (message) => {
                // Deepgram sends JSON with "channel.alternatives[0].transcript"
                let data;
                try {
                    data = JSON.parse(message.data);
                } catch (err) {
                    console.error("Error parsing Deepgram message JSON:", err, "Raw:", message.data);
                    return;
                }

                // Their Live Audio responses use type "Results" and have this shape:
                // { type: "Results", channel: { alternatives: [ { transcript, ... } ] }, is_final: bool, ... }
                if (!data.channel || !data.channel.alternatives) {
                    // Metadata or non-result payload; ignore
                    return;
                }

                const alt = data.channel.alternatives[0];
                const transcript = alt?.transcript || "";
                if (!transcript) return;

                const isFinal = data.is_final ?? false;

                if (isFinal) {
                    // Append final line
                    setTranscriptLines((prev) => [...prev, transcript]);
                    if (onFinalTranscript) {
                        onFinalTranscript(transcript);
                    }
                } else {
                    // Live partial update: keep overwriting the last line
                    setTranscriptLines((prev) => {
                        if (prev.length === 0) return [transcript];
                        const copy = [...prev];
                        copy[copy.length - 1] = transcript;
                        return copy;
                    });
                }
            };

            socket.onerror = (err) => {
                console.error("Deepgram WebSocket ERROR:", err);
                setConnectionStatus("error");
                cleanup();
            };

            socket.onclose = (event) => {
                console.log(
                    "Deepgram WebSocket CLOSED:",
                    event.code,
                    event.reason || ""
                );
                cleanup();
            };
        } catch (err) {
            console.error("Error starting recording:", err);
            setConnectionStatus("error");
            cleanup();
        }
    }, [cleanup, onFinalTranscript]);

    const stopRecording = useCallback(() => {
        cleanup();
    }, [cleanup]);

    useEffect(() => {
        return () => {
            cleanup();
        };
    }, [cleanup]);

    return {
        isRecording,
        connectionStatus,
        transcriptLines,
        startRecording,
        stopRecording,
    };
}