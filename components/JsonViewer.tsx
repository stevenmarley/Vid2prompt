'use client';

import React, { useState, useMemo } from 'react';

interface JsonViewerProps {
    data: any;
    title?: string;
    className?: string;
}

// Syntax highlighting for raw text mode
export const highlightJson = (json: string): string => {
    if (!json) return '';

    const escaped = json
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    return escaped.replace(
        /("(?:\\.|[^"\\])*")\s*:|"(?:\\.|[^"\\])*"|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}[\]]|[:,]/g,
        (match, key, literal) => {
            // Property key
            if (key) {
                return `<span class="jv-key">${key}</span><span class="jv-punct">:</span>`;
            }

            // Boolean
            if (literal === 'true' || literal === 'false') {
                return `<span class="jv-bool">${match}</span>`;
            }

            // Null
            if (literal === 'null') {
                return `<span class="jv-null">${match}</span>`;
            }

            // String value
            if (match.startsWith('"')) {
                return `<span class="jv-string">${match}</span>`;
            }

            // Number
            if (/^-?\d/.test(match)) {
                return `<span class="jv-number">${match}</span>`;
            }

            // Brackets
            if (/[{}\[\]]/.test(match)) {
                return `<span class="jv-bracket">${match}</span>`;
            }

            // Punctuation (comma, colon)
            return `<span class="jv-punct">${match}</span>`;
        }
    );
};

// Main Component
export const JsonViewer: React.FC<JsonViewerProps> = ({
    data,
    title = 'VIDEO_ANALYSIS.JSON',
    className = ''
}) => {
    const [wordWrap, setWordWrap] = useState(false);
    const [copied, setCopied] = useState(false);

    const jsonString = useMemo(() => JSON.stringify(data, null, 2), [data]);
    const lines = useMemo(() => jsonString.split('\n'), [jsonString]);
    const highlightedLines = useMemo(() =>
        lines.map(line => highlightJson(line)),
        [lines]
    );

    const handleCopy = async () => {
        await navigator.clipboard.writeText(jsonString);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`jv-container ${className}`}>
            {/* Header */}
            <div className="jv-header">
                <div className="jv-header-left">
                    <div className="jv-window-controls">
                        <span className="jv-dot jv-dot-red"></span>
                        <span className="jv-dot jv-dot-yellow"></span>
                        <span className="jv-dot jv-dot-green"></span>
                    </div>
                    <span className="jv-title">{title}</span>
                </div>

                <div className="jv-header-right">
                    <button
                        className={`jv-wrap-btn ${wordWrap ? 'active' : ''}`}
                        onClick={() => setWordWrap(!wordWrap)}
                    >
                        WRAP {wordWrap ? 'ON' : 'OFF'}
                    </button>

                    <button
                        className={`jv-copy-btn ${copied ? 'copied' : ''}`}
                        onClick={handleCopy}
                    >
                        {copied ? (
                            <>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Copied!
                            </>
                        ) : (
                            <>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                                Copy JSON
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Code Area */}
            <div className={`jv-body ${wordWrap ? 'wrap' : ''}`}>
                <div className="jv-gutter">
                    {lines.map((_, idx) => (
                        <div key={idx} className="jv-line-num">{idx + 1}</div>
                    ))}
                </div>
                <div className="jv-code">
                    {highlightedLines.map((html, idx) => (
                        <div
                            key={idx}
                            className="jv-line"
                            dangerouslySetInnerHTML={{ __html: html || '&nbsp;' }}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default JsonViewer;
