import { useState, useRef, useCallback } from 'react';
import { parseFile } from '../utils/fileParser';
import { tokenize } from '../utils/tokenizer';
import './TextInput.css';

export default function TextInput({ onTextReady }) {
    const [activeTab, setActiveTab] = useState('paste');
    const [text, setText] = useState('');
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const wordCount = text.trim() ? tokenize(text).length : 0;

    const handleStart = useCallback(async () => {
        setError('');
        setLoading(true);

        try {
            let rawText = '';

            if (activeTab === 'paste') {
                rawText = text;
            } else if (file) {
                rawText = await parseFile(file);
            }

            if (!rawText || rawText.trim().length === 0) {
                setError('No readable text found. Please try a different input.');
                setLoading(false);
                return;
            }

            const words = tokenize(rawText);

            if (words.length === 0) {
                setError('No words could be extracted from this input.');
                setLoading(false);
                return;
            }

            onTextReady(words);
        } catch (err) {
            console.error('Parse error:', err);
            setError(`Failed to process input: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, [activeTab, text, file, onTextReady]);

    const handleFileDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
        const dropped = e.dataTransfer?.files?.[0];
        if (dropped) {
            setFile(dropped);
            setError('');
        }
    }, []);

    const handleFileSelect = useCallback((e) => {
        const selected = e.target.files?.[0];
        if (selected) {
            setFile(selected);
            setError('');
        }
    }, []);

    const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const canStart =
        (activeTab === 'paste' && text.trim().length > 0) ||
        (activeTab === 'upload' && file !== null);

    return (
        <div className="text-input-container">
            <header className="text-input-header">
                <div className="brand-ornament">&#9753;</div>
                <h1 className="text-input-logo">Libro</h1>
                <hr className="thin-rule" />
                <p className="text-input-tagline">
                    Speed read any document.<br />One word at a time, at your pace.
                </p>
            </header>

            <div className="text-input-card glass-panel">
                {/* Tabs */}
                <div className="input-tabs">
                    <button
                        className={`input-tab ${activeTab === 'paste' ? 'active' : ''}`}
                        onClick={() => setActiveTab('paste')}
                    >
                        Paste Text
                    </button>
                    <button
                        className={`input-tab ${activeTab === 'upload' ? 'active' : ''}`}
                        onClick={() => setActiveTab('upload')}
                    >
                        Upload File
                    </button>
                </div>

                {/* Paste Tab */}
                {activeTab === 'paste' && (
                    <>
                        <textarea
                            className="text-input-area"
                            placeholder="Paste your text here... articles, papers, documents — anything you want to speed read."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            spellCheck={false}
                        />
                        {wordCount > 0 && (
                            <div className="word-count-display">
                                <span className="word-count-text">
                                    {wordCount.toLocaleString()} words
                                </span>
                                <span className="word-count-text">
                                    ~{Math.ceil(wordCount / 300)} min at 300 WPM
                                </span>
                            </div>
                        )}
                    </>
                )}

                {/* Upload Tab */}
                {activeTab === 'upload' && (
                    <>
                        <div
                            className={`upload-zone ${dragOver ? 'dragover' : ''}`}
                            onDrop={handleFileDrop}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <span className="upload-icon">&uarr;</span>
                            <p className="upload-text">
                                <strong>Click to browse</strong> or drag & drop a file
                            </p>
                            <div className="upload-formats">
                                <span className="format-badge">PDF</span>
                                <span className="format-badge">DOCX</span>
                                <span className="format-badge">TXT</span>
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                            style={{ display: 'none' }}
                            onChange={handleFileSelect}
                        />

                        {file && (
                            <div className="file-selected">
                                <span className="file-selected-name">{file.name}</span>
                                <span className="file-selected-size">{formatSize(file.size)}</span>
                                <button
                                    className="file-remove-btn"
                                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                    title="Remove file"
                                >
                                    ✕
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* Error */}
                {error && <div className="error-message">{error}</div>}

                {/* Start Button */}
                <button
                    className="start-reading-btn"
                    disabled={!canStart || loading}
                    onClick={handleStart}
                >
                    {loading && <span className="loading-spinner" />}
                    {loading ? 'Processing...' : 'Begin Reading'}
                </button>
            </div>

            {/* Keyboard Hint */}
            <div className="keyboard-hint">
                <p>
                    <kbd>Space</kbd> Play/Pause &nbsp;
                    <kbd>↑</kbd><kbd>↓</kbd> Speed &nbsp;
                    <kbd>R</kbd> Restart &nbsp;
                    <kbd>F</kbd> Focus
                </p>
            </div>

            <div className="input-footer-ornament">&#10045;</div>
        </div>
    );
}
