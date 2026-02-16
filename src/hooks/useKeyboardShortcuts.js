import { useEffect, useCallback } from 'react';

/**
 * Keyboard shortcuts hook for RSVP reader.
 * @param {Object} handlers - Map of action handlers
 * @param {boolean} enabled - Whether shortcuts are active
 */
export function useKeyboardShortcuts(handlers, enabled = true) {
    const handleKeyDown = useCallback(
        (e) => {
            if (!enabled) return;

            // Don't capture shortcuts when typing in inputs
            const tag = e.target.tagName.toLowerCase();
            if (tag === 'input' || tag === 'textarea') return;

            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    handlers.togglePlayPause?.();
                    break;
                case 'KeyR':
                    e.preventDefault();
                    handlers.restart?.();
                    break;
                case 'ArrowUp':
                case 'ArrowRight':
                    e.preventDefault();
                    handlers.incrementWpm?.(10);
                    break;
                case 'ArrowDown':
                case 'ArrowLeft':
                    e.preventDefault();
                    handlers.incrementWpm?.(-10);
                    break;
                case 'KeyF':
                    e.preventDefault();
                    handlers.toggleFocusMode?.();
                    break;
                case 'Escape':
                    e.preventDefault();
                    handlers.escape?.();
                    break;
                case 'BracketRight':
                    // ] = jump to next paragraph
                    e.preventDefault();
                    handlers.nextParagraph?.();
                    break;
                case 'BracketLeft':
                    // [ = jump to previous paragraph
                    e.preventDefault();
                    handlers.prevParagraph?.();
                    break;
                default:
                    break;
            }
        },
        [handlers, enabled]
    );

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
}
