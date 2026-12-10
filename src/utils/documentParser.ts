import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let workerConfigured = false;

function ensurePdfWorker(): void {
  if (!workerConfigured) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
    workerConfigured = true;
  }
}

export interface ParsedDocumentResult {
  text: string;
  pages?: number;
  fileType: 'pdf' | 'text';
}

/**
 * Extracts readable text lines from a PDF ArrayBuffer by grouping text items along vertical coordinates.
 */
export async function extractTextFromPdfBuffer(buffer: ArrayBuffer): Promise<{ text: string; pages: number }> {
  ensurePdfWorker();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    // Group text runs by approximate vertical line (y coordinate)
    const lines: string[] = [];
    let currentLine: string[] = [];
    let lastY: number | null = null;

    for (const item of content.items as any[]) {
      const str = typeof item.str === 'string' ? item.str : '';
      if (!str) continue;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.length > 0) {
          lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
          currentLine = [];
        }
      }

      currentLine.push(str);
      if (y !== null) {
        lastY = y;
      }
      if (item.hasEOL) {
        lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
        currentLine = [];
        lastY = null;
      }
    }

    if (currentLine.length > 0) {
      lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
    }

    const cleanedPage = lines.filter(Boolean).join('\n');
    if (cleanedPage) {
      pageTexts.push(cleanedPage);
    }
  }

  return {
    text: pageTexts.join('\n\n').trim(),
    pages: pdf.numPages,
  };
}

/**
 * Parses an uploaded Resume/Document (.pdf, .txt, .md, .csv, .json) completely in-browser.
 */
export async function extractTextFromFile(file: File): Promise<ParsedDocumentResult> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  if (isPdf) {
    const buffer = await file.arrayBuffer();
    const { text, pages } = await extractTextFromPdfBuffer(buffer);
    if (!text.trim()) {
      throw new Error(
        'No selectable text found in this PDF (it may be a scanned image PDF). Try exporting as text-selectable PDF or pasting text directly.'
      );
    }
    return { text, pages, fileType: 'pdf' };
  }

  const plain = await file.text();
  if (!plain.trim()) {
    throw new Error('The uploaded file appears to be empty.');
  }

  return { text: plain.trim(), fileType: 'text' };
}
