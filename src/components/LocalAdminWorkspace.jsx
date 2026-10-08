import { useRef, useState } from "react";
import { Download, Upload, Shield, X, LockKeyhole } from "lucide-react";
import { useAI } from "../ai";
import { isEncryptedBackup } from "../lib/backupEncryption";
import { useAuth } from "../auth";
import { isLocalAdmin, localAdminEnabled } from "../lib/localAdmin";
import {
  createWorkspaceBackup,
  inspectWorkspaceBackup,
  restoreWorkspaceBackup,
} from "../lib/workspaceBackup";
export default function LocalAdminWorkspace() {
  const { config } = useAI();
  const { user } = useAuth(),
    input = useRef(null);
  const [busy, setBusy] = useState(false),
    [pending, setPending] = useState(null),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [includeKeys, setIncludeKeys] = useState(false),
    [passphrase, setPassphrase] = useState(""),
    [confirmation, setConfirmation] = useState(""),
    [encryptedFile, setEncryptedFile] = useState(null),
    [unlockPhrase, setUnlockPhrase] = useState("");
  if (!localAdminEnabled || !isLocalAdmin(user)) return null;
  async function exportBackup() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (includeKeys && passphrase !== confirmation)
        throw new Error("The backup passphrases do not match.");
      const blob = await createWorkspaceBackup({
          includeKeys,
          aiConfig: config,
          passphrase,
        }),
        url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = `Q-Zal-Bipin-workspace-${new Date().toISOString().slice(0, 10)}.${includeKeys ? "qzal" : "zip"}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage(
        includeKeys
          ? "Encrypted backup prepared with your files and API keys. Keep the file private and your passphrase safe — it cannot be recovered."
          : "Backup prepared without API keys. Keep the ZIP private — it contains your materials and conversations.",
      );
    } catch (e) {
      setError(e.message || "Could not export the workspace.");
    } finally {
      setPassphrase("");
      setConfirmation("");
      setBusy(false);
    }
  }
  async function choose(file) {
    if (!file) return;
    setBusy(true);
    setError("");
    setMessage("");
    setPending(null);
    setEncryptedFile(null);
    setUnlockPhrase("");
    setPassphrase("");
    setConfirmation("");
    try {
      if (file.size > 252 * 1024 * 1024)
        throw new Error("Choose a workspace backup up to 250 MB.");
      if (await isEncryptedBackup(file)) setEncryptedFile(file);
      else setPending(await inspectWorkspaceBackup(file));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }
  async function unlock(event) {
    event.preventDefault();
    if (busy || !encryptedFile) return;
    setBusy(true);
    setError("");
    try {
      setPending(
        await inspectWorkspaceBackup(encryptedFile, {
          passphrase: unlockPhrase,
        }),
      );
      setEncryptedFile(null);
    } catch (error) {
      setError(error.message);
    } finally {
      setUnlockPhrase("");
      setBusy(false);
    }
  }
  async function restore() {
    setBusy(true);
    setError("");
    try {
      await restoreWorkspaceBackup(pending);
      window.location.reload();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <div className="local-admin-workspace">
      <div className="local-admin-title">
        <Shield aria-hidden="true" />
        <div>
          <h3>Local admin workspace</h3>
          <p>
            Bipin Rizal · <code>bipin-rizal</code> · testing only
          </p>
        </div>
      </div>
      <div className="local-admin-overview">
        <div className="local-admin-copy">
          <p>
            Your original files, study text, conversations, notes, quizzes,
            learning activity, archived chats, profile, palettes, and uploaded
            fonts can travel in one backup. API keys are optional and require
            encryption. Unsent drafts are not included.
          </p>
          <p>
            This browser’s workspace is shared by its preview logins. The admin
            entry is not password-protected. Nothing is published to other users
            or synced automatically.
          </p>
        </div>
        <div className="local-admin-transfer">
          {!pending && !encryptedFile && (
            <div className="backup-security">
              <label className="backup-key-choice">
                <input
                  type="checkbox"
                  data-hover-activate="false"
                  checked={includeKeys}
                  disabled={busy}
                  onChange={(event) => {
                    setIncludeKeys(event.target.checked);
                    setPassphrase("");
                    setConfirmation("");
                    setError("");
                  }}
                />
                <LockKeyhole aria-hidden="true" />
                <span>Include API keys · encrypted backup</span>
              </label>
              {includeKeys && (
                <div className="backup-passphrases">
                  <p>
                    The entire backup will be encrypted in your browser. Gemini
                    and Groq keys and saved model choices are included. Nothing
                    is sent to a server. Keep your passphrase separately — there
                    is no recovery.
                  </p>
                  <label className="field">
                    Backup passphrase
                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={1024}
                      disabled={busy}
                      value={passphrase}
                      onChange={(e) => setPassphrase(e.target.value)}
                      placeholder="At least 12 characters"
                    />
                  </label>
                  <label className="field">
                    Confirm backup passphrase
                    <input
                      type="password"
                      autoComplete="new-password"
                      maxLength={1024}
                      disabled={busy}
                      value={confirmation}
                      onChange={(e) => setConfirmation(e.target.value)}
                    />
                  </label>
                </div>
              )}
            </div>
          )}
          <div className="local-admin-actions">
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy || !!pending || !!encryptedFile}
              data-hover-activate="false"
              onClick={exportBackup}
            >
              <Download />
              {busy ? "Working…" : "Export backup"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy}
              data-hover-activate="false"
              onClick={() => input.current.click()}
            >
              <Upload />
              Choose backup
            </button>
            <input
              ref={input}
              type="file"
              accept=".zip,.qzal,application/zip,application/octet-stream"
              aria-label="Admin workspace backup"
              hidden
              disabled={busy}
              onChange={(e) => choose(e.target.files[0])}
            />
          </div>
          <p className="local-admin-guide">
            Moving to a new address? Open Local admin on its sign-in page,
            choose your backup here, then restore. Save a fresh backup before
            leaving a preview address.
          </p>
        </div>
      </div>
      {encryptedFile && (
        <form className="local-admin-restore backup-unlock" onSubmit={unlock}>
          <b>
            <LockKeyhole aria-hidden="true" /> Unlock encrypted backup
          </b>
          <p>
            Enter the passphrase you used when exporting. Unlocking only
            prepares a preview; nothing is restored yet.
          </p>
          <label className="field">
            Unlock passphrase
            <input
              type="password"
              autoComplete="off"
              maxLength={1024}
              disabled={busy}
              value={unlockPhrase}
              onChange={(e) => setUnlockPhrase(e.target.value)}
              autoFocus
            />
          </label>
          <div className="local-admin-actions">
            <button
              type="submit"
              className="btn btn-primary"
              data-hover-activate="false"
              disabled={busy || !unlockPhrase}
            >
              {busy ? "Unlocking…" : "Unlock backup"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy}
              onClick={() => {
                setEncryptedFile(null);
                setUnlockPhrase("");
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {pending && (
        <div className="local-admin-restore">
          <b>Ready to restore</b>
          <p>
            {pending.documents.length} materials · {pending.sessions.length}{" "}
            study sessions · {pending.fonts.length} fonts ·{" "}
            {pending.histories?.length || 0} archived chats ·{" "}
            {pending.favorites?.length || 0} favorites
          </p>
          {pending.aiConfig && (
            <p className="backup-key-notice">
              <LockKeyhole aria-hidden="true" /> Includes{" "}
              {pending.aiConfig.geminiKey ? "Gemini" : ""}
              {pending.aiConfig.geminiKey && pending.aiConfig.groqKey
                ? " and "
                : ""}
              {pending.aiConfig.groqKey ? "Groq" : ""} keys. Restore replaces
              the current session’s AI configuration and model choices. Keys
              stay session-only, not in localStorage. This does not run a new
              connection test.
            </p>
          )}
          <p>
            Existing items are kept. Items with the same ID are replaced by this
            backup. Profile and saved preferences are restored, then the page
            reloads. Export your current workspace first if you want to keep a
            separate copy.
          </p>
          <div className="local-admin-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              data-hover-activate="false"
              onClick={restore}
            >
              <Upload />
              {busy ? "Restoring…" : "Restore workspace"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy}
              onClick={() => setPending(null)}
            >
              <X />
              Cancel
            </button>
          </div>
        </div>
      )}
      {message && <p role="status">{message}</p>}
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
