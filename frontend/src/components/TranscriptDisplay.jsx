import React, { useEffect, useRef } from "react";

export default function TranscriptDisplay({ transcriptLines }) {
    const scrollRef = useRef(null);

    useEffect(() => {
        const el =  scrollRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    }, [transcriptLines]);

    return (
        <div className="panel">
            <div className="panel-header">
                <div className="panel-title">Live transcript</div>
                <div className="panel-sub">Auto scrolling in real time</div>
            </div>
            <div ref={scrollRef} className="transcript-content">
                {transcriptLines.map((line, idx) => (
                    <div key={idx} className="transcript-line">
                        {line}
                    </div>
                ))}
                {transcriptLines.length === 0 && (
                    <div className="small">
                        Start speaking to see your words appear here.
                    </div>
                )}
            </div>
        </div>
    );
}