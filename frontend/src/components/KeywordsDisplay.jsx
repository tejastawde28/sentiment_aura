import React from "react";

export default function KeywordsDisplay({ keywords }) {
    return (
        <div className="panel">
            <div className="panel-header">
                <div className="panel-title">Keywords</div>
                <div className="panel-sub">Key topics from your speech</div>
            </div>
            <div className="keywords-container">
                {keywords.length === 0 && (
                    <span className="small">
                        Once you speak a bit more, top themes will appear here.
                    </span>
                )}
                {keywords.map((kw, index) => (
                    <span key={`${kw}-${index}`} className="keyword-pill">
                        {kw}
                    </span>
                ))}
            </div>
        </div>
    );
}