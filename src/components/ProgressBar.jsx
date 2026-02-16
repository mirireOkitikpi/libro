import './ProgressBar.css';

function formatTime(ms) {
    if (ms <= 0) return '0:00';
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function ProgressBar({
    currentIndex,
    totalWords,
    progress,
    timeRemainingMs,
    wpm,
}) {
    return (
        <div className="progress-wrapper">
            <span className="progress-stat">
                <span className="progress-stat-accent">
                    {(currentIndex + 1).toLocaleString()}
                </span>
                {' / '}
                {totalWords.toLocaleString()}
            </span>

            <div className="progress-track">
                <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, progress)}%` }}
                />
            </div>

            <span className="progress-stat">
                {progress.toFixed(1)}%
            </span>

            <span className="progress-stat">
                {formatTime(timeRemainingMs)} left
            </span>

            <span className="progress-stat progress-stat-accent">
                {wpm} WPM
            </span>
        </div>
    );
}
