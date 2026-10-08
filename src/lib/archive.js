import { unzip } from "fflate";
// Check declared sizes before inflation; never extract paths to a filesystem.
export function readArchive(
  bytes,
  {
    accept = () => true,
    maxBytes = 100 * 1024 * 1024,
    maxEntry = 25 * 1024 * 1024,
    maxEntries = 5000,
  } = {},
) {
  return new Promise((resolve, reject) => {
    let total = 0,
      count = 0,
      invalid = false;
    unzip(
      bytes,
      {
        filter(entry) {
          if (++count > maxEntries || !Number.isFinite(entry.originalSize))
            invalid = true;
          if (!accept(entry.name)) return false;
          total += entry.originalSize;
          if (entry.originalSize > maxEntry || total > maxBytes) invalid = true;
          return !invalid;
        },
      },
      (error, entries) => {
        if (invalid)
          return reject(
            new Error(
              "This archive is too large or complex. Choose a smaller file.",
            ),
          );
        if (error)
          return reject(
            new Error(
              "Could not open this file. It may be damaged, encrypted, or password-protected.",
            ),
          );
        resolve(entries);
      },
    );
  });
}
