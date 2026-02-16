/**
 * Calculates the Optimal Recognition Point (ORP) index for a word.
 * The ORP is roughly at the 30% mark of the word, which is where the eye
 * naturally fixates for fastest recognition.
 * @param {string} word
 * @returns {number} index of the ORP character (0-based)
 */
export function getORPIndex(word) {
    if (!word || word.length === 0) return 0;
    if (word.length === 1) return 0;
    if (word.length <= 3) return 1;

    // ORP is roughly at 30% of word length
    return Math.floor(word.length * 0.3);
}
