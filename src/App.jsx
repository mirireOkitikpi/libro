import { useState, useCallback, useMemo } from 'react';
import TextInput from './components/TextInput';
import RSVPDisplay from './components/RSVPDisplay';
import Controls from './components/Controls';
import ProgressBar from './components/ProgressBar';
import { useRSVP } from './hooks/useRSVP';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { getParagraphStarts } from './utils/tokenizer';

export default function App() {
    const [view, setView] = useState('input'); // 'input' | 'reader'
    const [words, setWords] = useState([]);
    const [isFocusMode, setIsFocusMode] = useState(false);

    const rsvp = useRSVP(words);

    const paragraphStarts = useMemo(() => getParagraphStarts(words), [words]);

    const handleTextReady = useCallback((tokenizedWords) => {
        setWords(tokenizedWords);
        setView('reader');
    }, []);

    const handleBack = useCallback(() => {
        rsvp.pause();
        setView('input');
        setWords([]);
        setIsFocusMode(false);
        // Exit fullscreen if active
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => { });
        }
    }, [rsvp]);

    const toggleFocusMode = useCallback(() => {
        setIsFocusMode((prev) => {
            const next = !prev;
            if (next) {
                document.documentElement.requestFullscreen?.().catch(() => { });
            } else {
                if (document.fullscreenElement) {
                    document.exitFullscreen?.().catch(() => { });
                }
            }
            return next;
        });
    }, []);

    const jumpToParagraph = useCallback(
        (direction) => {
            const current = rsvp.currentIndex;
            if (direction > 0) {
                // Next paragraph
                const next = paragraphStarts.find((i) => i > current);
                if (next !== undefined) rsvp.jumpToIndex(next);
            } else {
                // Previous paragraph
                const reversed = [...paragraphStarts].reverse();
                const prev = reversed.find((i) => i < current);
                if (prev !== undefined) rsvp.jumpToIndex(prev);
            }
        },
        [rsvp, paragraphStarts]
    );

    const handleEscape = useCallback(() => {
        if (isFocusMode) {
            toggleFocusMode();
        } else {
            handleBack();
        }
    }, [isFocusMode, toggleFocusMode, handleBack]);

    // Keyboard shortcuts (only active in reader view)
    useKeyboardShortcuts(
        {
            togglePlayPause: rsvp.togglePlayPause,
            restart: rsvp.restart,
            incrementWpm: rsvp.incrementWpm,
            toggleFocusMode: toggleFocusMode,
            escape: handleEscape,
            nextParagraph: () => jumpToParagraph(1),
            prevParagraph: () => jumpToParagraph(-1),
        },
        view === 'reader'
    );

    // Listen for fullscreen exit events
    // (user might press Esc which browser handles directly)
    if (typeof window !== 'undefined') {
        document.onfullscreenchange = () => {
            if (!document.fullscreenElement && isFocusMode) {
                setIsFocusMode(false);
            }
        };
    }

    if (view === 'input') {
        return <TextInput onTextReady={handleTextReady} />;
    }

    return (
        <div
            className="reader-container"
            style={{
                display: 'flex',
                flexDirection: 'column',
                minHeight: '100vh',
                position: 'relative',
                zIndex: 1,
                background: isFocusMode ? '#0d0b09' : 'transparent',
                transition: 'background 800ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
        >
            {/* Back button */}
            {!isFocusMode && (
                <button className="back-btn" onClick={handleBack}>
                    ← Back
                </button>
            )}

            {/* Progress */}
            {!isFocusMode && (
                <ProgressBar
                    currentIndex={rsvp.currentIndex}
                    totalWords={rsvp.totalWords}
                    progress={rsvp.progress}
                    timeRemainingMs={rsvp.timeRemainingMs}
                    wpm={rsvp.wpm}
                />
            )}

            {/* RSVP Display */}
            <RSVPDisplay
                word={rsvp.currentWord}
                isPlaying={rsvp.isPlaying}
                isComplete={rsvp.isComplete}
                totalWords={rsvp.totalWords}
            />

            {/* Controls */}
            <Controls
                isPlaying={rsvp.isPlaying}
                wpm={rsvp.wpm}
                onTogglePlayPause={rsvp.togglePlayPause}
                onRestart={rsvp.restart}
                onChangeWpm={rsvp.changeWpm}
                onIncrementWpm={rsvp.incrementWpm}
                onBack={handleBack}
                onToggleFocusMode={toggleFocusMode}
                isFocusMode={isFocusMode}
            />
        </div>
    );
}
