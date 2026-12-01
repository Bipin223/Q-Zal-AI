const STOP = new Set(
  "a an the and or of to in on for with is are was were be been it this that as at by from your you i we can may should have has do does which what how".split(
    " ",
  ),
);
export const tokenize = (text) =>
  (
    String(text || "")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) || []
  ).filter((t) => t.length > 1 && !STOP.has(t));
export function rankMaterials(query, documents, limit = 3) {
  const rows = documents
    .filter((d) => d.text?.trim())
    .map((d) => ({
      document: d,
      tokens: tokenize(
        `${d.title || ""} ${d.course || ""} ${d.text.slice(0, 100000)}`,
      ),
    }));
  if (!rows.length) return [];
  const df = new Map();
  rows.forEach((r) =>
    new Set(r.tokens).forEach((t) => df.set(t, (df.get(t) || 0) + 1)),
  );
  const vector = (tokens) => {
    const counts = new Map();
    tokens.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    const out = new Map();
    let norm = 0;
    counts.forEach((n, t) => {
      const v =
        (n / tokens.length) *
        (Math.log((rows.length + 1) / ((df.get(t) || 0) + 1)) + 1);
      out.set(t, v);
      norm += v * v;
    });
    return { out, norm: Math.sqrt(norm) };
  };
  const q = vector(tokenize(query));
  if (!q.norm) return [];
  return rows
    .map((r) => {
      const v = vector(r.tokens);
      let dot = 0;
      q.out.forEach((n, t) => (dot += n * (v.out.get(t) || 0)));
      return {
        document: r.document,
        score: v.norm ? dot / (q.norm * v.norm) : 0,
      };
    })
    .filter((r) => r.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        String(a.document.id).localeCompare(String(b.document.id)),
    )
    .slice(0, limit);
}

// Page references are text matches, not validated answers or confidence scores.
export function rankMaterialPages(query, documents, limit = 3) {
  const chunks = documents.flatMap(d => d.extraction?.pages?.length && !d.extraction.textEdited
    ? d.extraction.pages.filter(p => p.text?.trim()).map(p => ({...d, id: `${d.id}:page:${p.page}`, text: p.text, sourceDocument: d, sourcePage: p.page}))
    : [{...d, sourceDocument: d}]);
  return rankMaterials(query, chunks, limit).map(r => ({...r, page: r.document.sourcePage || null, document: r.document.sourceDocument}));
}
