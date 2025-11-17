import React from "react";

export default function Controls({ isRecording, status, onStart, onStop }) {
    const handleClick = () => {
        if (isRecording) onStop();
        else onStart();
    };

    const prettyStatus =
        status === "idle"
            ? "Idle"
            : status === "connecting"
                ? "Connecting..."
                : status === "connected"
                    ? "Listening..."
                    : "Error";

    return (
        <div className="controls-root">
            <button
                className={`control-btn ${isRecording ? "stop" : ""}`}
                onClick={handleClick}
            >
                {isRecording ? "Stop" : "Start"}
            </button>
            <div style={{ display: "flex", alignItems: "center" }}>
                <div className={`recording-dot ${isRecording ? "" : "off"}`} />
                <span className="status-text">{prettyStatus}</span>
            </div>
        </div>
    );
}