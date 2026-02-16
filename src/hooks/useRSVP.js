import { useState, useRef, useCallback, useEffect } from 'react';
import { getPunctuationDelay } from '../utils/tokenizer';

/**
 * Core RSVP playback hook.
 * Manages timing, drift compensation, and playback state.
 */
export function useRSVP(words = []) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [wpm, setWpm] = useState(300);

    const timerRef = useRef(null);
    const expectedRef = useRef(0);
    const indexRef = useRef(0);
    const wpmRef = useRef(300);
    const wordsRef = useRef(words);
    const isPlayingRef = useRef(false);

    // Keep refs in sync
    useEffect(() => {
        wordsRef.current = words;
    }, [words]);

    useEffect(() => {
        wpmRef.current = wpm;
    }, [wpm]);

    useEffect(() => {
        isPlayingRef.current = isPlaying;
    }, [isPlaying]);

    const getBaseDelay = useCallback(() => {
        return 60000 / wpmRef.current;
    }, []);

    const scheduleNext = useCallback(() => {
        if (!isPlayingRef.current) return;
        if (indexRef.current >= wordsRef.current.length - 1) {
            setIsPlaying(false);
            isPlayingRef.current = false;
            return;
        }

        const currentWord = wordsRef.current[indexRef.current];
        const baseDelay = getBaseDelay();
        const multiplier = getPunctuationDelay(currentWord);
        const delay = baseDelay * multiplier;

        // Drift compensation
        const now = performance.now();
        const drift = expectedRef.current > 0 ? now - expectedRef.current : 0;
        const adjustedDelay = Math.max(1, delay - drift);

        expectedRef.current = now + adjustedDelay;

        timerRef.current = setTimeout(() => {
            const nextIndex = indexRef.current + 1;
            indexRef.current = nextIndex;
            setCurrentIndex(nextIndex);
            scheduleNext();
        }, adjustedDelay);
    }, [getBaseDelay]);

    const play = useCallback(() => {
        if (wordsRef.current.length === 0) return;
        if (indexRef.current >= wordsRef.current.length - 1) {
            // Restart if at end
            indexRef.current = 0;
            setCurrentIndex(0);
        }
        setIsPlaying(true);
        isPlayingRef.current = true;
        expectedRef.current = 0;
        scheduleNext();
    }, [scheduleNext]);

    const pause = useCallback(() => {
        setIsPlaying(false);
        isPlayingRef.current = false;
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const togglePlayPause = useCallback(() => {
        if (isPlayingRef.current) {
            pause();
        } else {
            play();
        }
    }, [play, pause]);

    const restart = useCallback(() => {
        pause();
        indexRef.current = 0;
        setCurrentIndex(0);
    }, [pause]);

    const jumpToIndex = useCallback((index) => {
        const wasPlaying = isPlayingRef.current;
        pause();
        const clamped = Math.max(0, Math.min(index, wordsRef.current.length - 1));
        indexRef.current = clamped;
        setCurrentIndex(clamped);
        if (wasPlaying) {
            // Small delay to let state settle
            setTimeout(() => play(), 10);
        }
    }, [pause, play]);

    const changeWpm = useCallback((newWpm) => {
        const clamped = Math.max(50, Math.min(1500, newWpm));
        setWpm(clamped);
        wpmRef.current = clamped;
    }, []);

    const incrementWpm = useCallback((delta = 10) => {
        changeWpm(wpmRef.current + delta);
    }, [changeWpm]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    // Reset when words change
    useEffect(() => {
        pause();
        indexRef.current = 0;
        setCurrentIndex(0);
    }, [words, pause]);

    // Derived values
    const totalWords = words.length;
    const progress = totalWords > 0 ? ((currentIndex + 1) / totalWords) * 100 : 0;
    const wordsRemaining = Math.max(0, totalWords - currentIndex - 1);
    const timeRemainingMs = wordsRemaining * (60000 / wpm);
    const currentWord = words[currentIndex] || '';
    const isComplete = currentIndex >= totalWords - 1 && totalWords > 0;

    return {
        currentWord,
        currentIndex,
        isPlaying,
        wpm,
        totalWords,
        progress,
        wordsRemaining,
        timeRemainingMs,
        isComplete,
        play,
        pause,
        togglePlayPause,
        restart,
        jumpToIndex,
        changeWpm,
        incrementWpm,
    };
}
