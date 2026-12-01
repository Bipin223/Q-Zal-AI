export function packFileUrl(value) {
  return typeof value === "string" &&
    /^\/semester6\/files\/[a-f0-9]{64}\.(pdf|docx|pptx|java|md)$/.test(value)
    ? value
    : "";
}
export function packTextUrl(value) {
  return typeof value === "string" &&
    /^\/semester6\/text\/[a-f0-9]{64}-[1-9][0-9]*\.json$/.test(value)
    ? value
    : "";
}
export function packDocumentId(item, part) {
  return `catalog-${item.sha256}-${part.index}`;
}
export function packDocument(item, part, payload, now = Date.now()) {
  if (
    !packFileUrl(item.fileUrl) ||
    !packTextUrl(part.url) ||
    !/^[a-f0-9]{64}$/.test(item.sha256) ||
    !Number.isInteger(part.index) ||
    part.index < 1 ||
    typeof payload.text !== "string" ||
    payload.text.length > 200000 ||
    !payload.text.trim()
  )
    throw new Error(
      "Invalid prepared resource. Please recheck the resource pack.",
    );
  return {
    id: packDocumentId(item, part),
    title:
      item.title +
      (item.parts.length > 1
        ? ` · Part ${part.index} (pages ${part.startPage}–${part.endPage})`
        : ""),
    text: payload.text,
    extraction: payload.extraction,
    program: "BCA",
    semester: 6,
    curriculumId: "tu-2018",
    course: item.course,
    unit: item.unit,
    materialKind: item.materialKind,
    mime: item.mime,
    source: "semester-pack",
    file: null,
    catalogFileUrl: item.fileUrl,
    catalogId: item.id,
    originalName: item.originalName,
    sourceHash: item.sha256,
    questions: [],
    createdAt: now,
    updatedAt: now,
  };
}
