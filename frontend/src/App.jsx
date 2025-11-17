import React, { useCallback, useState } from "react";
import AuraCanvas from "./components/AuraCanvas.jsx";
import TranscriptDisplay from "./components/TranscriptDisplay.jsx";
import KeywordsDisplay from "./components/KeywordsDisplay.jsx";
import Controls from "./components/Controls.jsx";
import { useDeepgramTranscription } from "./hooks/useDeepgramTranscription.js";
import { processText } from "./services/api.js";

export default function App() {
    const [sentiment, setSentiment] = useState({
        label: "neutral",
        score: 0.5,
        energy: 0.5
    });
    const [keywords, setKeywords] = useState([]);

    const handleFinalTranscript = useCallback(async (text) => {
        try {
            const data = await processText(text);
            setSentiment(data.sentiment);

            setKeywords((prev) => {
                const combined = [...prev, ...data.keywords];
                const seen = new Set();
                const unique = [];
                for (const kw of combined) {
                    const lower = kw.toLowerCase();
                    if (!seen.has(lower)) {
                        seen.add(lower);
                        unique.push(kw);
                    }
                }
                return unique.slice(-15);
            });
        } catch (err) {
            console.error("Error calling backend:", err);
        }
    }, []);

    const {
        isRecording,
        connectionStatus,
        transcriptLines,
        startRecording,
        stopRecording
    } = useDeepgramTranscription(handleFinalTranscript);

    const sentimentText =
        sentiment?.label?.charAt(0).toUpperCase() + sentiment?.label?.slice(1) ||
        "Neutral";
    const sentimentScorePercent = Math.round((sentiment?.score || 0.5) * 100);

    return (
        <div className="app-root">
            <AuraCanvas sentiment={sentiment} />

            <div className="ui-overlay">
                <div className="ui-top">
                    <div className="title">Sentiment Aura</div>
                    <Controls
                        isRecording={isRecording}
                        status={connectionStatus}
                        onStart={startRecording}
                        onStop={stopRecording}
                    />
                </div>

                <div className="ui-main">
                    <TranscriptDisplay transcriptLines={transcriptLines} />
                    <KeywordsDisplay keywords={keywords} />
                </div>

                <div className="ui-bottom">
                    <div>
                        <div className="sentiment-label">Sentiment</div>
                        <div className="sentiment-value">{sentimentText}</div>
                    </div>

                    <div className="sentiment-bar-wrapper">
                        <div className="sentiment-bar-bg">
                            <div
                                className="sentiment-bar-fill"
                                style={{ width: `${sentimentScorePercent}%` }}
                            />
                        </div>
                        <div className="small">
                            Confidence: {sentimentScorePercent}%
                        </div>
                    </div>

                    <div>
                        <div className="sentiment-label">Energy</div>
                        <div className="small">
                            {Math.round((sentiment.energy || 0.5) * 100)}%
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}