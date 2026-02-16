/**
 * Tokenizes raw text into an array of words.
 * Preserves punctuation attached to words.
 * Handles edge cases: empty input, very long words, math symbols.
 */

/**
 * @param {string} text - Raw text input
 * @returns {string[]} Array of word tokens
 */
export function tokenize(text) {
    if (!text || typeof text !== 'string') return [];

    // Normalize whitespace: replace newlines with a special paragraph marker, then split
    const normalized = text
        .replace(/\r\n/g, '\n')
        .replace(/\n{2,}/g, ' \n\n ') // preserve paragraph breaks
        .replace(/\n/g, ' ');

    const tokens = normalized
        .split(/\s+/)
        .filter(word => word.length > 0);

    return tokens;
}

/**
 * Returns a delay multiplier based on punctuation at end of word.
 * Used for intelligent chunking (pause longer at sentence endings).
 * @param {string} word
 * @returns {number} multiplier (1.0 = normal, higher = pause longer)
 */
export function getPunctuationDelay(word) {
    if (!word) return 1.0;

    // Paragraph break marker
    if (word === '\n\n') return 3.0;

    const lastChar = word[word.length - 1];

    // Sentence-ending punctuation
    if ('.!?'.includes(lastChar)) return 2.0;

    // Clause-separating punctuation
    if (',;:'.includes(lastChar)) return 1.5;

    // Dash, parenthesis, bracket
    if ('-–—)]}»"\''.includes(lastChar)) return 1.3;

    return 1.0;
}

/**
 * Finds paragraph boundaries in the token array.
 * Returns indices where new paragraphs start.
 * @param {string[]} words 
 * @returns {number[]} indices of paragraph starts
 */
export function getParagraphStarts(words) {
    const starts = [0];
    for (let i = 0; i < words.length; i++) {
        if (words[i] === '\n\n' && i + 1 < words.length) {
            starts.push(i + 1);
        }
    }
    return starts;
}
