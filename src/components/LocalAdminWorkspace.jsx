import { useRef, useState } from "react";
import { Download, Upload, Shield, X } from "lucide-react";
import { useAuth } from "../auth";
import { isLocalAdmin, localAdminEnabled } from "../lib/localAdmin";
import {
  createWorkspaceBackup,
  inspectWorkspaceBackup,
  restoreWorkspaceBackup,
} from "../lib/workspaceBackup";
export default function LocalAdminWorkspace() {
  const { user } = useAuth(),
    input = useRef(null);
  const [busy, setBusy] = useState(false),
    [pending, setPending] = useState(null),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  if (!localAdminEnabled || !isLocalAdmin(user)) return null;
  async function exportBackup() {
    setBusy(true);
    setError("");
    try {
      const blob = await createWorkspaceBackup(),
        url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = `Q-Zal-Bipin-workspace-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage(
        "Backup prepared without API keys. Keep it private: it contains your materials and conversations.",
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function choose(file) {
    if (!file) return;
    setBusy(true);
    setError("");
    setMessage("");
    setPending(null);
    try {
      setPending(await inspectWorkspaceBackup(file));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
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
        <Shield />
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
            Your original files, study text, chats, favorites, quizzes, profile,
            palettes, fonts, question-bank edits, reading checkpoints and written practice and provider/model choices travel in one ZIP. Image
            attachments and unsent drafts are not included.
          </p>
          <p>
            API keys stay on the server and never enter backups. Configure the
            environment variables separately on each host. This local admin
            entry is for testing, not secure authentication or automatic sync.
          </p>
        </div>
        <div className="local-admin-transfer">
          <div className="local-admin-actions">
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy || Boolean(pending)}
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
              onClick={() => input.current?.click()}
            >
              <Upload />
              Choose backup
            </button>
            <input
              ref={input}
              type="file"
              accept=".zip,application/zip"
              aria-label="Admin workspace backup"
              hidden
              disabled={busy}
              onChange={(e) => choose(e.target.files[0])}
            />
          </div>
          <p className="local-admin-guide">
            Moving to a new address? Choose your ZIP and restore here. Legacy
            encrypted API-key backups are not supported in server-only mode;
            export without keys from the old app first.
          </p>
        </div>
      </div>
      {pending && (
        <div className="local-admin-restore">
          <b>Ready to restore</b>
          <p>
            {pending.documents.length} materials · {pending.sessions.length}{" "}
            study sessions · {pending.histories?.length || 0} archived chats ·{" "}
            {pending.favorites?.length || 0} favorites · {pending.fonts.length}{" "}
            fonts
          </p>
          <p>
            Existing items are kept. Matching IDs are replaced. Profile and
            preferences are restored, then the page reloads. Server credentials
            remain unchanged.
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
              Restore workspace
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
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
