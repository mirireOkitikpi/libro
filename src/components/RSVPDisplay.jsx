import { useMemo } from 'react';
import { getORPIndex } from '../utils/orp';
import './RSVPDisplay.css';

export default function RSVPDisplay({ word, isPlaying, isComplete, totalWords }) {
    const orpIndex = useMemo(() => getORPIndex(word), [word]);

    // Calculate left offset to keep ORP character centered
    const chars = useMemo(() => {
        if (!word) return [];
        return word.split('').map((char, i) => ({
            char,
            isORP: i === orpIndex,
        }));
    }, [word, orpIndex]);

    // If complete, show completion state
    if (isComplete && !isPlaying) {
        return (
            <div className="rsvp-display-wrapper">
                <div className="rsvp-complete">
                    <div className="ornament-rule">&#10040;</div>
                    <span className="rsvp-complete-text">Reading Complete</span>
                    <span className="rsvp-complete-sub">
                        {totalWords.toLocaleString()} words read — press <kbd>R</kbd> to restart
                    </span>
                </div>
            </div>
        );
    }

    // If no word yet, show idle state
    if (!word) {
        return (
            <div className="rsvp-display-wrapper">
                <span className="rsvp-idle-text">Press Space to begin</span>
            </div>
        );
    }

    return (
        <div className="rsvp-display-wrapper">
            <div className="rsvp-word-container">
                {/* We use a flex layout trick: measure the ORP position and offset the word
            so the ORP character stays at center */}
                <div
                    className="rsvp-word"
                    style={{
                        // Use ch units to offset so ORP stays centered
                        // Each character is roughly 1ch in a monospace font
                        transform: `translateX(${(chars.length / 2 - orpIndex - 0.5) * 0.6}ch)`,
                    }}
                >
                    {chars.map((c, i) => (
                        <span key={i} className={`rsvp-char ${c.isORP ? 'orp' : ''}`}>
                            {c.char}
                        </span>
                    ))}
                </div>
                <span className="rsvp-bottom-tick" />
            </div>
        </div>
    );
}
