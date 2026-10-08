import {
  encryptBackup,
  decryptBackup,
  isEncryptedBackup,
} from "./backupEncryption";
import { portableAI } from "./portableAI";
import { zip, strToU8, strFromU8 } from "fflate";
import { readArchive } from "./archive";
import {
  adminProfile,
  readAdminProfile,
  ADMIN_PROFILE_KEY,
} from "./localAdmin";
const MB = 1024 * 1024,
  MAX = 250 * MB;
const preferences = [
  "qzal-theme",
  "qzal-color-theme",
  "qzal-appearance-editor",
  "qzal-custom-theme",
  "qzal-font-roles",
  "qzal-font",
  "qzal-hover-mode",
  "qzal-sidebar-collapsed",
];
const activity = ["qzal-assessments", "qzal-attempts", "qzal-mistakes"];
const stores = [
  ["qzal-learning-library", "documents", true],
  ["qzal-study-sessions", "sessions", true],
  ["qzal-appearance-fonts", "fonts", false],
  ["qzal-chat-history", "conversations", true],
  ["qzal-favorites", "items", true],
];
async function operate([name, storeName, inline], write) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(
        storeName,
        inline ? { keyPath: "id" } : undefined,
      );
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(new Error("Close other workspace tabs and try again."));
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, write ? "readwrite" : "readonly"),
        store = tx.objectStore(storeName);
      let result;
      if (write) {
        store.clear();
        for (const record of write)
          inline ? store.put(record) : store.put(record, record.id);
      } else {
        const req = store.getAll();
        req.onsuccess = () => (result = req.result);
      }
      tx.oncomplete = () => resolve(result);
      tx.onabort = tx.onerror = () =>
        reject(tx.error || new Error("Could not save the workspace."));
    });
  } finally {
    db.close();
  }
}
const json = (bytes) => JSON.parse(strFromU8(bytes));
const validId = (value) =>
  typeof value === "string" && value.length > 0 && value.length <= 160;
function records(value, maximum) {
  if (
    !Array.isArray(value) ||
    value.length > maximum ||
    value.some((record) => !record || !validId(record.id)) ||
    new Set(value.map((r) => r.id)).size !== value.length
  )
    throw new Error("This backup contains invalid records.");
  return value;
}
const merge = (existing, incoming) => [
  ...new Map(
    [...existing, ...incoming].map((record) => [record.id, record]),
  ).values(),
];
export async function createWorkspaceBackup({
  includeKeys = false,
  aiConfig,
  passphrase,
} = {}) {
  let ai;
  if (includeKeys) {
    if (!passphrase || passphrase.length < 12)
      throw new Error("Use a backup passphrase of at least 12 characters.");
    ai = portableAI(aiConfig);
    if (!ai.geminiKey && !ai.groqKey)
      throw new Error(
        "Configure a Gemini or Groq key first, or export without keys.",
      );
  }
  const [documents, sessions, fonts, histories, favorites] = await Promise.all(
    stores.map((store) => operate(store)),
  );
  if (
    documents.length > 500 ||
    sessions.length > 1000 ||
    fonts.length > 12 ||
    histories.length > 500 ||
    favorites.length > 500
  )
    throw new Error(
      "Keep backups under 500 materials, 1,000 study sessions, 500 archived chats, and 12 fonts.",
    );
  const files = {},
    manifest = {
      format: "qzal-local-workspace",
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: readAdminProfile(),
      preferences: {},
      activity: {},
      documents: [],
      sessions,
      histories,
      favorites,
      fonts: [],
    };
  let total = 0;
  const add = (path, bytes) => {
    total += bytes.byteLength;
    if (total > MAX)
      throw new Error(
        "This workspace exceeds the 250 MB backup limit. Remove unneeded materials first.",
      );
    files[path] = bytes;
  };
  for (const [index, doc] of documents.entries()) {
    const { file, ...metadata } = doc;
    if (file instanceof Blob) {
      metadata.attachment = `materials/${index}.bin`;
      metadata.fileName = file.name || doc.title;
      metadata.lastModified = file.lastModified || doc.createdAt;
      add(metadata.attachment, new Uint8Array(await file.arrayBuffer()));
    }
    manifest.documents.push(metadata);
  }
  for (const [index, font] of fonts.entries()) {
    const { bytes, ...metadata } = font;
    metadata.attachment = `fonts/${index}.bin`;
    add(metadata.attachment, new Uint8Array(bytes));
    manifest.fonts.push(metadata);
  }
  for (const key of preferences) {
    const value = localStorage.getItem(key);
    if (value !== null) manifest.preferences[key] = value;
  }
  for (const key of activity) {
    try {
      manifest.activity[key] = JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      manifest.activity[key] = [];
    }
  }
  // Keys are allowed only inside the authenticated encrypted envelope.
  if (includeKeys) manifest.ai = ai;
  const metadata = strToU8(JSON.stringify(manifest));
  if (metadata.byteLength > 30 * MB)
    throw new Error(
      "Saved study text and conversations exceed the 30 MB metadata limit. Remove unneeded study history before exporting.",
    );
  add("workspace.json", metadata);
  const bytes = await new Promise((resolve, reject) =>
    zip(files, { level: 0 }, (error, result) =>
      error ? reject(error) : resolve(result),
    ),
  );
  return includeKeys
    ? encryptBackup(bytes, passphrase)
    : new Blob([bytes], { type: "application/zip" });
}
export async function inspectWorkspaceBackup(file, { passphrase } = {}) {
  if (!file?.size || file.size > MAX + 2 * MB)
    throw new Error(
      "Choose a workspace ZIP or encrypted .qzal backup up to 250 MB.",
    );
  const encrypted = await isEncryptedBackup(file);
  let archiveBytes = new Uint8Array(await file.arrayBuffer());
  if (encrypted) archiveBytes = await decryptBackup(archiveBytes, passphrase);
  const entries = await readArchive(archiveBytes, {
    accept: (name) =>
      name === "workspace.json" || /^(?:materials|fonts)\/\d+\.bin$/.test(name),
    maxBytes: MAX,
    maxEntry: 30 * MB,
    maxEntries: 1100,
  });
  let manifest;
  try {
    manifest = json(entries["workspace.json"]);
  } catch {
    throw new Error("This is not a valid Q-Zal workspace backup.");
  }
  if (
    manifest?.format !== "qzal-local-workspace" ||
    manifest.version !== 1 ||
    manifest.profile?.id !== "bipin-rizal"
  )
    throw new Error("Choose a supported local admin workspace backup.");
  if (manifest.ai !== undefined && !encrypted)
    throw new Error(
      "API configuration is accepted only from an encrypted .qzal backup.",
    );
  const aiConfig = manifest.ai !== undefined ? portableAI(manifest.ai) : null;
  const documents = records(manifest.documents, 500).map((doc) => {
    if (
      ["source", "course", "program", "unit", "mime", "url"].some(
        (key) => doc[key] !== undefined && typeof doc[key] !== "string",
      ) ||
      (doc.semester !== undefined &&
        (!Number.isInteger(doc.semester) ||
          doc.semester < 1 ||
          doc.semester > 8)) ||
      (doc.createdAt !== undefined && !Number.isFinite(doc.createdAt))
    )
      throw new Error("This backup contains invalid material metadata.");
    if (
      typeof doc.title !== "string" ||
      doc.title.length > 180 ||
      typeof doc.text !== "string" ||
      doc.text.length > 5 * MB
    )
      throw new Error("This backup contains invalid material text.");
    const { attachment, fileName, lastModified, ...data } = doc;
    if (
      attachment &&
      (!/^materials\/\d+\.bin$/.test(attachment) ||
        !entries[attachment] ||
        entries[attachment].length > 25 * MB)
    )
      throw new Error("A material attachment is missing or too large.");
    return {
      ...data,
      file: attachment
        ? new File(
            [entries[attachment]],
            String(fileName || doc.title).slice(0, 240),
            {
              type: typeof doc.mime === "string" ? doc.mime : "",
              lastModified: Number(lastModified) || Date.now(),
            },
          )
        : null,
    };
  });
  const sessions = records(manifest.sessions, 1000);
  if (
    sessions.some(
      (s) =>
        !Array.isArray(s.messages) ||
        s.messages.some(
          (m) =>
            !["user", "assistant"].includes(m.role) ||
            typeof m.content !== "string",
        ) ||
        typeof s.notes !== "string" ||
        typeof s.podcast !== "string",
    )
  )
    throw new Error("This backup contains invalid study sessions.");
  const histories = records(manifest.histories || [], 500);
  if (
    histories.some(
      (h) =>
        !validId(h.sourceId) ||
        typeof h.sourceTitle !== "string" ||
        typeof h.title !== "string" ||
        h.title.length > 120 ||
        !Number.isFinite(h.archivedAt) ||
        !Array.isArray(h.messages) ||
        h.messages.some(
          (m) =>
            !m ||
            !["user", "assistant"].includes(m.role) ||
            typeof m.content !== "string",
        ),
    )
  )
    throw new Error("This backup contains invalid chat history.");
  const favorites = records(manifest.favorites || [], 500);
  if (
    favorites.some(
      (f) =>
        !["answer", "chat", "notes", "podcast"].includes(f.kind) ||
        !validId(f.sourceId) ||
        typeof f.sourceTitle !== "string" ||
        typeof f.title !== "string" ||
        f.title.length > 160 ||
        typeof f.text !== "string" ||
        !Number.isFinite(f.createdAt) ||
        (f.kind === "chat" &&
          (!Array.isArray(f.messages) ||
            f.messages.some(
              (m) =>
                !m ||
                !["user", "assistant"].includes(m.role) ||
                typeof m.content !== "string",
            ))),
    )
  )
    throw new Error("This backup contains invalid favorites.");
  const fonts = records(manifest.fonts, 12).map((font) => {
    if (typeof font.name !== "string" || typeof font.label !== "string")
      throw new Error("This backup contains invalid font metadata.");
    const bytes = entries[font.attachment];
    if (
      !/^fonts\/\d+\.bin$/.test(font.attachment) ||
      !bytes ||
      bytes.length < 12 ||
      bytes.length > 10 * MB ||
      ![0x00010000, 0x4f54544f, 0x74727565, 0x774f4646, 0x774f4632].includes(
        new DataView(bytes.buffer, bytes.byteOffset).getUint32(0),
      )
    )
      throw new Error("This backup contains an invalid font.");
    const { attachment, ...data } = font;
    return { ...data, bytes: bytes.slice().buffer };
  });
  const prefs = {};
  for (const key of preferences)
    if (
      typeof manifest.preferences?.[key] === "string" &&
      manifest.preferences[key].length < 100000
    )
      prefs[key] = manifest.preferences[key];
  const learning = {};
  for (const key of activity)
    learning[key] = records(manifest.activity?.[key] || [], 10000);
  const strings = (record, keys) =>
    keys.every(
      (key) => record[key] === undefined || typeof record[key] === "string",
    );
  for (const attempt of learning["qzal-attempts"])
    if (
      !Number.isFinite(attempt.score) ||
      attempt.score < 0 ||
      attempt.score > 100 ||
      !strings(attempt, ["title", "assessmentId"])
    )
      throw new Error("This backup contains invalid learning activity.");
  for (const mistake of learning["qzal-mistakes"])
    if (
      !strings(mistake, [
        "topic",
        "question",
        "yourAnswer",
        "correctAnswer",
        "explanation",
        "note",
        "assessmentId",
      ]) ||
      !["review", "revising", "mastered"].includes(mistake.status)
    )
      throw new Error("This backup contains invalid mistake records.");
  for (const assessment of learning["qzal-assessments"])
    if (
      !strings(assessment, [
        "title",
        "documentTitle",
        "documentId",
        "difficulty",
      ]) ||
      !Array.isArray(assessment.questions) ||
      assessment.questions.length < 1 ||
      assessment.questions.length > 50 ||
      assessment.questions.some(
        (q) =>
          !q ||
          typeof q.question !== "string" ||
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          q.options.some((option) => typeof option !== "string") ||
          !Number.isInteger(q.answer) ||
          q.answer < 0 ||
          q.answer > 3 ||
          typeof q.explanation !== "string" ||
          !strings(q, ["topic"]),
      )
    )
      throw new Error("This backup contains invalid assessments.");
  return {
    documents,
    sessions,
    histories,
    favorites,
    fonts,
    profile: adminProfile(manifest.profile),
    preferences: prefs,
    activity: learning,
    aiConfig,
    encrypted,
  };
}
export async function restoreWorkspaceBackup(backup) {
  const before = await Promise.all(stores.map((store) => operate(store)));
  const incoming = [
    backup.documents,
    backup.sessions,
    backup.fonts,
    backup.histories || [],
    backup.favorites || [],
  ];
  const combined = before.map((records, i) => merge(records, incoming[i]));
  if (combined[4].length > 500)
    throw new Error(
      "Restoring would exceed 500 favorites. Remove unneeded favorites first.",
    );
  if (combined[3].length > 500)
    throw new Error(
      "Restoring would exceed 500 archived chats. Remove unneeded chat history first.",
    );
  if (combined[2].length > 12)
    throw new Error(
      "Restoring would exceed 12 uploaded fonts. Remove unneeded fonts first.",
    );
  const localBefore = new Map(
    [...preferences, ...activity, ADMIN_PROFILE_KEY, "qzal-user"].map((key) => [
      key,
      localStorage.getItem(key),
    ]),
  );
  const aiBefore = backup.aiConfig
    ? sessionStorage.getItem("qzal-ai-config")
    : null;
  try {
    for (let i = 0; i < stores.length; i++)
      await operate(stores[i], combined[i]);
    for (const [key, value] of Object.entries(backup.preferences))
      localStorage.setItem(key, value);
    for (const key of activity) {
      let current;
      try {
        current = JSON.parse(localStorage.getItem(key)) || [];
      } catch {
        current = [];
      }
      localStorage.setItem(
        key,
        JSON.stringify(
          merge(Array.isArray(current) ? current : [], backup.activity[key]),
        ),
      );
    }
    const profile = JSON.stringify(backup.profile);
    localStorage.setItem(ADMIN_PROFILE_KEY, profile);
    localStorage.setItem("qzal-user", profile);
    if (backup.aiConfig)
      sessionStorage.setItem(
        "qzal-ai-config",
        JSON.stringify(portableAI(backup.aiConfig)),
      );
  } catch (error) {
    let rollbackFailed = false;
    for (let i = 0; i < stores.length; i++)
      try {
        await operate(stores[i], before[i]);
      } catch {
        rollbackFailed = true;
      }
    for (const [key, value] of localBefore)
      try {
        value === null
          ? localStorage.removeItem(key)
          : localStorage.setItem(key, value);
      } catch {
        rollbackFailed = true;
      }
    if (backup.aiConfig)
      try {
        aiBefore === null
          ? sessionStorage.removeItem("qzal-ai-config")
          : sessionStorage.setItem("qzal-ai-config", aiBefore);
      } catch {
        rollbackFailed = true;
      }
    throw new Error(
      rollbackFailed
        ? "Restore could not finish or fully roll back. Keep your backup and check browser storage."
        : "Restore could not finish. Your previous workspace was restored; check browser storage and retry.",
    );
  }
}
