import { officeText } from "./office";
import { createWorker } from "tesseract.js";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
export async function imageOCR(file, onProgress = () => {}) {
  const worker = await createWorker("eng", 1, {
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
export async function pdfText(file, onProgress = () => {}) {
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const pdf = await task.promise;
  try {
    let text = "";
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      text +=
        `\n\n--- Page ${n} ---\n` + content.items.map((i) => i.str).join(" ");
      onProgress(Math.round((n / pdf.numPages) * 100));
    }
    if (text.replace(/--- Page \d+ ---/g, "").trim().length > 80)
      return text.trim();
    const worker = await createWorker("eng", 1);
    try {
      let ocr = "";
      for (let n = 1; n <= Math.min(pdf.numPages, 10); n++) {
        const page = await pdf.getPage(n),
          viewport = page.getViewport({ scale: 1.6 }),
          canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext("2d"), viewport })
          .promise;
        ocr += `\n\n--- OCR Page ${n} ---\n${(await worker.recognize(canvas)).data.text}`;
        onProgress(Math.round((n / Math.min(pdf.numPages, 10)) * 100));
      }
      return ocr.trim();
    } finally {
      await worker.terminate();
    }
  } finally {
    await task.destroy();
  }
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
