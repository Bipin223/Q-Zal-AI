// Versioned binary envelope: fixed PBKDF2 parameters, random salt/IV, authenticated header.
const MAGIC = new TextEncoder().encode("QZALENC1");
const HEADER = 36,
  ITERATIONS = 600000;
function cryptoApi() {
  if (!globalThis.crypto?.subtle)
    throw new Error(
      "Encrypted backups require HTTPS or localhost. No unencrypted key backup will be created.",
    );
  return globalThis.crypto;
}
export async function isEncryptedBackup(file) {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return bytes.length === 8 && MAGIC.every((value, i) => bytes[i] === value);
}
async function key(passphrase, salt, usage) {
  const api = cryptoApi();
  const material = await api.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return api.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    [usage],
  );
}
export async function encryptBackup(bytes, passphrase) {
  if (
    typeof passphrase !== "string" ||
    passphrase.length < 12 ||
    passphrase.length > 1024
  )
    throw new Error("Use a backup passphrase of 12–1,024 characters.");
  const api = cryptoApi(),
    header = new Uint8Array(HEADER);
  header.set(MAGIC);
  api.getRandomValues(header.subarray(8, 24));
  api.getRandomValues(header.subarray(24, 36));
  const encrypted = await api.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: header.subarray(24),
      additionalData: header,
      tagLength: 128,
    },
    await key(passphrase, header.subarray(8, 24), "encrypt"),
    bytes,
  );
  return new Blob([header, encrypted], { type: "application/octet-stream" });
}
export async function decryptBackup(bytes, passphrase) {
  cryptoApi();
  if (
    bytes.length < HEADER + 16 ||
    !MAGIC.every((value, i) => bytes[i] === value)
  )
    throw new Error("This is not a supported encrypted workspace backup.");
  if (!passphrase || passphrase.length > 1024)
    throw new Error("Enter the passphrase used to create this backup.");
  const header = bytes.subarray(0, HEADER);
  try {
    return new Uint8Array(
      await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: header.subarray(24),
          additionalData: header,
          tagLength: 128,
        },
        await key(passphrase, header.subarray(8, 24), "decrypt"),
        bytes.subarray(HEADER),
      ),
    );
  } catch {
    throw new Error(
      "Could not unlock this backup. The passphrase is incorrect, or the file is damaged. Nothing was restored.",
    );
  }
}
