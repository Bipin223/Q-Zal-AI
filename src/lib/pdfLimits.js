// Bounds OCR canvas allocation; does not promise OCR accuracy on downscaled pages.
export const OCR_MAX_SIDE = 4096;
export const OCR_MAX_PIXELS = 4_000_000;
export function boundedOCRScale(width, height) {
  if (
    ![width, height].every(
      (n) => Number.isFinite(n) && n > 0 && n <= 10_000_000,
    )
  )
    throw new Error("Unsupported PDF page dimensions for OCR.");
  return Math.min(
    1.6,
    OCR_MAX_SIDE / width,
    OCR_MAX_SIDE / height,
    Math.sqrt(OCR_MAX_PIXELS / (width * height)),
  );
}
