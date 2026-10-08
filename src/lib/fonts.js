import { useSyncExternalStore } from "react";
export const builtinFonts = [
  { id: "default", name: "Poppins", family: '"Poppins", Arial, sans-serif' },
  {
    id: "system",
    name: "System",
    family: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  { id: "arial", name: "Arial", family: "Arial, sans-serif" },
  {
    id: "georgia",
    name: "Georgia",
    family: 'Georgia, "Times New Roman", serif',
  },
];
const listeners = new Set(),
  faces = new Map();
let snapshot = {
  fonts: [],
  interfaceFont: "default",
  headingFont: "default",
  busy: true,
  error: "",
};
function publish(values) {
  snapshot = { ...snapshot, ...values };
  listeners.forEach((fn) => fn());
}
export function useFonts() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => snapshot,
  );
}
function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("qzal-appearance-fonts", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("fonts");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function storage(action, record) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
          "fonts",
          action === "all" ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("fonts");
      let result = [];
      if (action === "all") {
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            result.push({ ...cursor.value, id: String(cursor.key) });
            cursor.continue();
          }
        };
      } else if (action === "put") store.put(record, record.id);
      else store.delete(record);
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
function family(id) {
  return (
    builtinFonts.find((f) => f.id === id)?.family ||
    (faces.has(id)
      ? `"${faces.get(id).family}", "Poppins", Arial, sans-serif`
      : builtinFonts[0].family)
  );
}
function apply() {
  document.documentElement.style.setProperty(
    "--app-font",
    family(snapshot.interfaceFont),
  );
  document.documentElement.style.setProperty(
    "--heading-font",
    family(snapshot.headingFont),
  );
}
function savePreferences() {
  try {
    localStorage.setItem(
      "qzal-font-roles",
      JSON.stringify({
        interfaceFont: snapshot.interfaceFont,
        headingFont: snapshot.headingFont,
      }),
    );
  } catch {
    publish({
      error: "Fonts work now, but this browser could not save your choices.",
    });
  }
}
function available(id) {
  return builtinFonts.some((f) => f.id === id) || faces.has(id);
}
async function loadFace(id, bytes) {
  const face = new FontFace(
    `QzalFont_${id.replace(/[^a-z0-9]/gi, "")}`,
    bytes,
    { display: "swap" },
  );
  await face.load();
  return face;
}
export function selectFont(role, id) {
  if (
    snapshot.busy ||
    !["interfaceFont", "headingFont"].includes(role) ||
    !available(id)
  )
    return;
  publish({ [role]: id, error: "" });
  apply();
  savePreferences();
}
export async function uploadFonts(files) {
  if (snapshot.busy || !files?.length) return;
  publish({ busy: true, error: "" });
  const errors = [];
  try {
    for (const file of files) {
      let face;
      try {
        if (snapshot.fonts.length >= 12)
          throw new Error(
            "Keep up to 12 uploaded fonts. Remove one before adding more.",
          );
        if (!/\.(ttf|otf|woff|woff2)$/i.test(file.name))
          throw new Error("Choose a .ttf, .otf, .woff, or .woff2 font.");
        if (file.size > 10 * 1024 * 1024)
          throw new Error("Each font must be 10 MB or smaller.");
        const bytes = await file.arrayBuffer();
        if (
          bytes.byteLength < 12 ||
          ![
            0x00010000, 0x4f54544f, 0x74727565, 0x774f4646, 0x774f4632,
          ].includes(new DataView(bytes).getUint32(0))
        )
          throw new Error("This is not a valid font file.");
        const id = crypto.randomUUID();
        face = await loadFace(id, bytes);
        const record = {
          id,
          bytes,
          name: file.name,
          label: file.name.replace(/\.(ttf|otf|woff2?)$/i, ""),
          size: file.size,
        };
        await storage("put", record);
        faces.set(id, face);
        document.fonts.add(face);
        publish({
          fonts: [
            ...snapshot.fonts,
            { id, name: record.name, label: record.label, size: file.size },
          ],
        });
      } catch (error) {
        if (face) document.fonts.delete(face);
        errors.push(
          `${file.name}: ${error.message?.includes("font") || error.message?.includes("Choose") || error.message?.includes("Keep") ? error.message : "Could not load or save this font."}`,
        );
      }
    }
  } finally {
    publish({ busy: false, error: errors.join(" ") });
  }
}
export async function removeFont(id) {
  if (snapshot.busy || !faces.has(id)) return;
  publish({ busy: true, error: "" });
  try {
    await storage("delete", id);
    document.fonts.delete(faces.get(id));
    faces.delete(id);
    publish({
      fonts: snapshot.fonts.filter((f) => f.id !== id),
      interfaceFont:
        snapshot.interfaceFont === id ? "default" : snapshot.interfaceFont,
      headingFont:
        snapshot.headingFont === id ? "default" : snapshot.headingFont,
    });
    apply();
    savePreferences();
  } catch {
    publish({ error: "Could not remove this font. Try again." });
  } finally {
    publish({ busy: false });
  }
}
async function restore() {
  const errors = [];
  try {
    const records = await storage("all");
    const restored = [];
    for (const record of records) {
      try {
        const face = await loadFace(record.id, record.bytes);
        document.fonts.add(face);
        faces.set(record.id, face);
        restored.push({
          id: record.id,
          name: record.name,
          label:
            record.label || record.name.replace(/\.(ttf|otf|woff2?)$/i, ""),
          size: record.size || record.bytes.byteLength,
        });
      } catch {
        errors.push(`Could not restore ${record.name}. Add that font again.`);
      }
    }
    let preferences;
    try {
      preferences = JSON.parse(localStorage.getItem("qzal-font-roles"));
    } catch {}
    if (!preferences) {
      const legacy =
        localStorage.getItem("qzal-font") === "custom" && faces.has("custom")
          ? "custom"
          : "default";
      preferences = { interfaceFont: legacy, headingFont: legacy };
    }
    publish({
      fonts: restored,
      interfaceFont: available(preferences.interfaceFont)
        ? preferences.interfaceFont
        : "default",
      headingFont: available(preferences.headingFont)
        ? preferences.headingFont
        : "default",
    });
    apply();
    savePreferences();
  } catch {
    publish({ error: "Saved fonts are unavailable. Using Poppins for now." });
    apply();
  } finally {
    publish({
      busy: false,
      ...(errors.length ? { error: errors.join(" ") } : {}),
    });
  }
}
restore();
