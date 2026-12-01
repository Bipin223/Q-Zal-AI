import { pageText, joinPages } from "./pdfPages.js";
import { officeText } from "./office";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { boundedOCRScale } from "./pdfLimits.js";
async function ocrWorker(...args) {
  const { createWorker } = await import("tesseract.js");
  return createWorker(...args);
}
async function pdfLibrary() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  return pdfjs;
}
export async function imageOCR(file, onProgress = () => {}) {
  const worker = await ocrWorker("eng", 1, {
    logger: (m) =>
      m.status === "recognizing text" &&
      onProgress(Math.round((m.progress || 0) * 100)),
  });
  try {
    return (await worker.recognize(file)).data.text;
  } finally {
    await worker.terminate();
  }
}
export async function pdfExtraction(file, onProgress = () => {}) {
  if (!file?.size) throw new Error("Choose a non-empty document first.");
  if (file.size > 25 * 1024 * 1024)
    throw new Error("Choose a document under 25 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes("%PDF-"))
    throw new Error(
      "This file is not a valid PDF. Choose the original PDF, not a renamed file.",
    );
  const pdfjs = await pdfLibrary();
  const task = pdfjs.getDocument({ data: bytes });
  let worker;
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 200)
      throw new Error("Keep PDFs to 200 pages or fewer per import.");
    const pages = [],
      warnings = [];
    let ocrPages = 0,
      characters = 0;
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      let text = pageText(content.items),
        method = "text";
      // OCR only pages with no meaningful text layer, not screenshots embedded in text pages.
      if (text.replace(/\s/g, "").length < 12) {
        if (ocrPages < 10) {
          let canvas;
          try {
            const base = page.getViewport({ scale: 1 });
            const scale = boundedOCRScale(base.width, base.height);
            if (scale < 1.6)
              warnings.push(
                `Page ${n}: OCR preview was downscaled for memory safety; verify small text against the original.`,
              );
            const viewport = page.getViewport({ scale });
            canvas = document.createElement("canvas");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({
              canvasContext: canvas.getContext("2d"),
              viewport,
            }).promise;
            const pixels = canvas
              .getContext("2d")
              .getImageData(0, 0, canvas.width, canvas.height).data;
            let ink = false;
            for (let i = 0; i < pixels.length; i += 4) {
              if (
                pixels[i + 3] > 0 &&
                Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) < 245
              ) {
                ink = true;
                break;
              }
            }
            if (!ink) {
              text = "";
              method = "blank";
            } else {
              worker ||= await ocrWorker("eng", 1);
              text = (await worker.recognize(canvas)).data.text.trim();
              method = "ocr";
              ocrPages++;
            }
          } catch {
            warnings.push(
              `Page ${n}: OCR unavailable. Review the original page; no text was recovered.`,
            );
            method = "unavailable";
          } finally {
            if (canvas) {
              canvas.width = 0;
              canvas.height = 0;
            }
          }
        } else {
          method = "unavailable";
          warnings.push(`Page ${n}: OCR limit reached (10 pages per import).`);
        }
      }
      if (!text.trim()) warnings.push(`Page ${n}: no readable text found.`);
      characters += text.length;
      if (characters > 190000)
        throw new Error(
          "This PDF contains too much text for one import. Split it into smaller PDFs (under 190,000 extracted characters). No pages were silently truncated.",
        );
      pages.push({ page: n, text, method, characters: text.length });
      page.cleanup();
      onProgress(Math.round((n / pdf.numPages) * 100));
    }
    if (!pages.some((p) => p.text.trim()))
      throw new Error(
        "No readable text was recovered. Try a text-based PDF or paste a verified transcript.",
      );
    warnings.unshift(
      "Text-layer extraction does not read screenshots embedded in text pages. Review code, tables and page order against the original PDF.",
    );
    return {
      text: joinPages(pages),
      extraction: {
        format: "pdf",
        version: 1,
        pageCount: pdf.numPages,
        pages,
        warnings,
      },
    };
  } catch (e) {
    if (e.name === "PasswordException")
      throw new Error(
        "This PDF is password protected. Import an unlocked copy you are allowed to use.",
      );
    throw e;
  } finally {
    try {
      if (worker) await worker.terminate();
    } finally {
      await task.destroy();
    }
  }
}
export async function pdfText(file, onProgress) {
  return (await pdfExtraction(file, onProgress)).text;
}
export async function extractFile(file, onProgress) {
  if (!file?.size) throw new Error("Choose a document first.");
  if (file.size > 25 * 1024 * 1024)
    throw new Error("Choose a document under 25 MB.");
  if (/\.(doc|ppt)$/i.test(file.name))
    throw new Error(
      "For older Word or PowerPoint files, save a copy as .docx, .pptx, or PDF first.",
    );
  if (/\.(docx|pptx)$/i.test(file.name)) return officeText(file, onProgress);
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name))
    return pdfText(file, onProgress);
  if (file.type.startsWith("image/")) return imageOCR(file, onProgress);
  if (/\.(txt|md)$/i.test(file.name) || file.type === "text/plain")
    return file.text();
  throw new Error(
    "Use PDF, Word (.docx), PowerPoint (.pptx), an image, .txt or .md.",
  );
}

export async function extractStudyFile(file, onProgress) {
  if (!file?.size) throw new Error("Choose a non-empty document first.");
  if (file.size > 25 * 1024 * 1024)
    throw new Error("Choose a document under 25 MB.");
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name))
    return pdfExtraction(file, onProgress);
  return { text: await extractFile(file, onProgress), extraction: null };
}
