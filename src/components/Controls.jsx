import { useState, useCallback } from 'react';
import './Controls.css';

export default function Controls({
    isPlaying,
    wpm,
    onTogglePlayPause,
    onRestart,
    onChangeWpm,
    onIncrementWpm,
    onBack,
    onToggleFocusMode,
    isFocusMode,
}) {
    const [wpmInputValue, setWpmInputValue] = useState(String(wpm));

    // Keep input in sync when wpm changes externally
    const displayWpm = String(wpm);

    const handleSliderChange = useCallback(
        (e) => {
            const val = Number(e.target.value);
            onChangeWpm(val);
            setWpmInputValue(String(val));
        },
        [onChangeWpm]
    );

    const handleWpmInputChange = useCallback((e) => {
        setWpmInputValue(e.target.value);
    }, []);

    const handleWpmInputBlur = useCallback(() => {
        const val = parseInt(wpmInputValue, 10);
        if (!isNaN(val)) {
            onChangeWpm(val);
        } else {
            setWpmInputValue(displayWpm);
        }
    }, [wpmInputValue, displayWpm, onChangeWpm]);

    const handleWpmInputKeyDown = useCallback(
        (e) => {
            if (e.key === 'Enter') {
                e.target.blur();
            }
        },
        []
    );

    return (
        <div className={`controls-bar ${isFocusMode ? 'focus-mode' : ''}`}>
            {/* Transport */}
            <div className="controls-transport">
                {!isFocusMode && (
                    <button className="control-btn" onClick={onBack} title="Back to input">
                        ←
                        <span className="tooltip">Back (Esc)</span>
                    </button>
                )}

                <button className="control-btn" onClick={() => onIncrementWpm(-10)} title="-10 WPM">
                    −
                    <span className="tooltip">−10 WPM (↓)</span>
                </button>

                <button className="control-btn" onClick={onRestart} title="Restart">
                    ⟲
                    <span className="tooltip">Restart (R)</span>
                </button>

                <button className="control-btn play-btn" onClick={onTogglePlayPause}>
                    {isPlaying ? '⏸' : '▶'}
                </button>

                <button className="control-btn" onClick={onToggleFocusMode} title="Focus mode">
                    {isFocusMode ? '⊠' : '⛶'}
                    <span className="tooltip">Focus (F)</span>
                </button>

                <button className="control-btn" onClick={() => onIncrementWpm(10)} title="+10 WPM">
                    +
                    <span className="tooltip">+10 WPM (↑)</span>
                </button>
            </div>

            {/* Speed */}
            <div className="controls-speed">
                <span className="speed-label">Speed</span>
                <input
                    type="range"
                    className="speed-slider"
                    min={50}
                    max={1500}
                    step={10}
                    value={wpm}
                    onChange={handleSliderChange}
                />
                <div className="wpm-input-group">
                    <input
                        type="text"
                        className="wpm-input"
                        value={wpmInputValue}
                        onChange={handleWpmInputChange}
                        onBlur={handleWpmInputBlur}
                        onKeyDown={handleWpmInputKeyDown}
                        onFocus={() => setWpmInputValue(displayWpm)}
                    />
                    <span className="wpm-unit">WPM</span>
                </div>
            </div>
        </div>
    );
}
