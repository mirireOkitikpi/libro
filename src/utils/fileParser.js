import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.mjs',
    import.meta.url
).toString();

/**
 * Extract text from a PDF file.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function parsePDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(item => item.str).join(' ');
        pages.push(pageText);
    }

    return pages.join('\n\n');
}

/**
 * Extract text from a DOCX file.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function parseDOCX(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
}

/**
 * Read a TXT file as UTF-8 string.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function parseTXT(file) {
    return await file.text();
}

/**
 * Dispatch file parsing based on type/extension.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function parseFile(file) {
    const name = file.name.toLowerCase();
    const type = file.type;

    if (type === 'application/pdf' || name.endsWith('.pdf')) {
        return await parsePDF(file);
    }

    if (
        type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        name.endsWith('.docx')
    ) {
        return await parseDOCX(file);
    }

    if (type === 'text/plain' || name.endsWith('.txt')) {
        return await parseTXT(file);
    }

    // Fallback: try reading as text
    try {
        return await file.text();
    } catch {
        throw new Error(`Unsupported file type: ${name}`);
    }
}
