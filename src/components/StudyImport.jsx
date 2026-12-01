import ReadMore from "./ReadMore";
import { useEffect, useRef, useState } from "react";
import {
  X,
  Upload,
  Mic,
  Square,
  Video,
  FileText,
  Headphones,
  ExternalLink,
  Save,
  ShieldCheck,
} from "lucide-react";
import { subtitleFileText } from "../lib/captionText";
import { extractStudyFile } from "../lib/extract";
import { mediaRequest } from "../lib/media";
import { saveDocument } from "../lib/documents";
import { useAI } from "../ai";
const kinds = [
  ["file", "Document", FileText],
  ["youtube", "YouTube", Video],
  ["audio", "Audio", Headphones],
  ["record", "Record", Mic],
  ["text", "Text", FileText],
];
export default function StudyImport({
  initialKind,
  onClose,
  onAdded,
  saveLabel = "Use this material",
}) {
  const { config } = useAI();
  const [kind, setKind] = useState(initialKind),
    [title, setTitle] = useState(""),
    [text, setText] = useState(""),
    [url, setUrl] = useState(""),
    [file, setFile] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [progress, setProgress] = useState(0),
    [recording, setRecording] = useState(false),
    [requestingMic, setRequestingMic] = useState(false),
    [elapsed, setElapsed] = useState(0),
    [audioUrl, setAudioUrl] = useState(""),
    [audioFallback, setAudioFallback] = useState(false),
    [importNote, setImportNote] = useState(""),
    [extraction, setExtraction] = useState(null),
    [extractedText, setExtractedText] = useState("");
  const transcriptInput = useRef(null),
    dialog = useRef(null),
    recorder = useRef(null),
    stream = useRef(null),
    timer = useRef(null),
    abort = useRef(null),
    mounted = useRef(true),
    chunks = useRef([]);
  useEffect(() => {
    mounted.current = true;
    dialog.current.showModal();
    return () => {
      mounted.current = false;
      abort.current?.abort();
      clearInterval(timer.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(() => {
    if (!file || !["audio", "record"].includes(kind)) {
      setAudioUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setAudioUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, kind]);
  function choose(next) {
    setKind(next);
    setExtraction(null);
    setExtractedText("");
    setImportNote("");
    setText("");
    setFile(null);
    setError("");
    setTitle("");
    setProgress(0);
  }
  function selectFile(next) {
    if (!next) return;
    setFile(next);
    setExtraction(null);
    setExtractedText("");
    setText("");
    setError("");
    if (!title) setTitle(next.name.replace(/\.[^.]+$/, ""));
  }
  async function process() {
    setError("");
    setBusy(true);
    setProgress(0);
    setImportNote("");
    abort.current = new AbortController();
    try {
      let data;
      if (kind === "file") {
        data = await extractStudyFile(file, setProgress);
      } else if (kind === "youtube") {
        data = await mediaRequest("youtube", {
          url,
          audioFallback,
          signal: abort.current.signal,
        });
      } else {
        if (!file?.size) throw new Error("Choose or record audio first.");
        if (file.size > 25 * 1024 * 1024)
          throw new Error("Audio must be under 25 MB.");
        if (!config.transcriptionAvailable)
          throw new Error(
            "Configure Gemini or Groq on the server for transcription.",
          );
        data = await mediaRequest("transcribe", {
          file,
          signal: abort.current.signal,
        });
      }
      if (!data.text?.trim())
        throw new Error(
          "No study text was found. Paste text below or choose another source.",
        );
      if (mounted.current) {
        setText(data.text);
        setExtraction(data.extraction || null);
        setExtractedText(data.text);
        if (["youtube", "audio", "record"].includes(kind))
          setImportNote(
            kind !== "youtube" || data.method === "audio"
              ? `Transcribed with ${data.resolution?.providerName || "server AI"} · ${data.resolution?.modelName || "automatic model"}. Review before saving.`
              : "Captions imported. Review the text before saving.",
          );
        if (data.title) setTitle(data.title);
      }
    } catch (e) {
      if (mounted.current && e.name !== "AbortError") setError(e.message);
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  async function importTranscript(file) {
    if (!file || locked) return;
    setError("");
    setBusy(true);
    try {
      if (file.size > 2 * 1024 * 1024)
        throw new Error("Choose a transcript file under 2 MB.");
      const ext = file.name.split(".").pop().toLowerCase();
      if (!["txt", "md", "srt", "vtt"].includes(ext))
        throw new Error("Choose TXT, Markdown, SRT or VTT.");
      const content = subtitleFileText(await file.text(), ext);
      if (!content)
        throw new Error("No transcript text was found in this file.");
      if (content.length > 200000)
        throw new Error("Keep transcript text under 200,000 characters.");
      if (mounted.current) {
        setText(content);
        if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ""));
      }
    } catch (e) {
      if (mounted.current) setError(e.message);
    } finally {
      if (mounted.current) setBusy(false);
      if (transcriptInput.current) transcriptInput.current.value = "";
    }
  }
  let safeVideoURL = "";
  try {
    const parsed = new URL(url);
    if (
      parsed.protocol === "https:" &&
      ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(
        parsed.hostname,
      ) &&
      !parsed.username &&
      !parsed.password &&
      !parsed.port
    )
      safeVideoURL = parsed.href;
  } catch {}
  async function start() {
    setError("");
    setRequestingMic(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw new Error(
          "This browser does not support recording. Upload a voice note instead.",
        );
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find(
        (type) => MediaRecorder.isTypeSupported(type),
      );
      const rec = new MediaRecorder(
        media,
        mime ? { mimeType: mime } : undefined,
      );
      recorder.current = rec;
      chunks.current = [];
      setFile(null);
      setText("");
      setElapsed(0);
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.current.push(e.data);
      };
      rec.onstop = () => {
        clearInterval(timer.current);
        media.getTracks().forEach((t) => t.stop());
        if (mounted.current) {
          const type = rec.mimeType || "audio/webm";
          const saved = new File(
            chunks.current,
            `Lecture-${new Date().toISOString().slice(0, 10)}.${type.includes("mp4") ? "m4a" : "webm"}`,
            { type },
          );
          setFile(saved);
          if (!title) setTitle("Lecture recording");
          setRecording(false);
        }
      };
      rec.onerror = () => {
        media.getTracks().forEach((t) => t.stop());
        clearInterval(timer.current);
        if (mounted.current) {
          setError(
            "The recording stopped unexpectedly. Try again or upload audio.",
          );
          setRecording(false);
        }
      };
      rec.start(1000);
      setRecording(true);
      timer.current = setInterval(() => setElapsed((v) => v + 1), 1000);
    } catch (e) {
      setError(
        e.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow it in your browser or upload a recording."
          : e.message,
      );
    } finally {
      if (mounted.current) setRequestingMic(false);
    }
  }
  async function save() {
    setError("");
    if (text.length > 200000) {
      setError(
        "Keep study text under 200,000 characters. Split the document into smaller parts.",
      );
      return;
    }
    if (!title.trim() || !text.trim()) {
      setError("Add a title and study text before saving.");
      return;
    }
    if (kind === "youtube") {
      try {
        const link = new URL(url);
        if (
          link.protocol !== "https:" ||
          ![
            "youtube.com",
            "www.youtube.com",
            "m.youtube.com",
            "youtu.be",
          ].includes(link.hostname)
        )
          throw new Error();
      } catch {
        setError("Add a valid HTTPS YouTube link for this transcript.");
        return;
      }
    }
    setBusy(true);
    try {
      const doc = {
        id: crypto.randomUUID(),
        title: title.trim(),
        text: text.trim(),
        extraction: extraction
          ? { ...extraction, textEdited: text !== extractedText }
          : null,
        source: kind === "file" ? "file" : kind === "record" ? "audio" : kind,
        program: "BCA",
        semester: 1,
        course: "General study",
        unit: "",
        mime: file?.type || "text/plain",
        file: file || null,
        size: file?.size || 0,
        url: kind === "youtube" ? url : "",
        createdAt: Date.now(),
      };
      await saveDocument(doc);
      await onAdded(doc);
    } catch (e) {
      setError(
        "Could not save this material locally. Check browser storage and try again.",
      );
      setBusy(false);
    }
  }
  const locked = busy || recording || requestingMic;
  return (
    <dialog
      className="study-import-dialog"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) onClose();
      }}
      aria-labelledby="study-import-title"
    >
      <div className="study-import-head">
        <div>
          <h2 id="study-import-title">
            <FileText /> Add material
          </h2>
          <span
            className="import-local"
            title="Saved in this browser, not published to other users."
          >
            <ShieldCheck /> Local only
          </span>
        </div>
        <button
          type="button"
          className="study-icon"
          aria-label="Close import"
          disabled={locked}
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      <div className="study-import-kinds" aria-label="Source type">
        {kinds.map(([id, label, Icon]) => (
          <button
            type="button"
            aria-pressed={kind === id}
            className={kind === id ? "active" : ""}
            disabled={locked}
            key={id}
            onClick={() => choose(id)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
      <div className="study-import-body" key={kind}>
        <label className="study-field">
          Title
          <input
            value={title}
            disabled={locked}
            maxLength={160}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Material title"
          />
        </label>
        {kind === "file" && (
          <label
            className="study-drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!busy) selectFile(e.dataTransfer.files[0]);
            }}
          >
            <Upload />
            <b>{file?.name || "Choose file"}</b>
            <span>PDF · DOCX · PPTX · Image · Text · 25 MB</span>
            <input
              type="file"
              aria-label="Study document"
              accept=".pdf,.docx,.pptx,.txt,.md,image/*"
              disabled={busy}
              onChange={(e) => selectFile(e.target.files[0])}
            />
          </label>
        )}
        {kind === "youtube" && (
          <>
            <label className="study-field">
              YouTube video URL
              <input
                type="url"
                value={url}
                disabled={busy}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=…"
              />
            </label>
            <div className="youtube-transcript-actions">
              <button
                type="button"
                className="text-button"
                disabled={locked}
                data-hover-activate="false"
                onClick={() => transcriptInput.current?.click()}
              >
                <Upload />
                Import transcript
              </button>
              {safeVideoURL && (
                <a
                  className="text-button"
                  href={safeVideoURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-hover-activate="false"
                >
                  <ExternalLink />
                  Open video
                </a>
              )}
              <input
                ref={transcriptInput}
                type="file"
                accept=".txt,.md,.srt,.vtt"
                aria-label="YouTube transcript file"
                hidden
                disabled={locked}
                onChange={(e) => importTranscript(e.target.files[0])}
              />
            </div>
            <label className="youtube-audio-choice">
              <input
                type="checkbox"
                checked={audioFallback}
                disabled={locked || !config.transcriptionAvailable}
                data-hover-activate="false"
                onChange={(e) => setAudioFallback(e.target.checked)}
              />
              <Mic />
              <span>Audio fallback</span>
            </label>
            <p className="youtube-audio-hint">
              {config.transcriptionAvailable
                ? "If captions fail, try accessible audio with server AI. Up to 10 minutes; quota/charges may apply. Use material you have permission to process."
                : "Configure Gemini or Groq on the server to enable audio fallback. You can still paste or import a transcript."}
            </p>
            <ReadMore
              className="study-muted"
              preview="Public captions · paste or import when blocked."
              text="YouTube may restrict automated caption access even when captions play in your browser. Open the video, expand its description, and use Show transcript if available. Paste the text below, or import TXT, SRT or VTT. Review automatic captions before saving. No paid transcription or video download runs automatically."
            />
          </>
        )}
        {kind === "audio" && (
          <label className="study-field">
            Audio file
            <input
              type="file"
              aria-label="Voice note file"
              accept="audio/*,.mp4,.m4a,.webm"
              disabled={busy}
              onChange={(e) => selectFile(e.target.files[0])}
            />
          </label>
        )}
        {kind === "record" && (
          <div className={`study-recorder ${recording ? "is-recording" : ""}`}>
            <div className="recorder-wave" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <i key={i} style={{ animationDelay: `${i * 90}ms` }} />
              ))}
            </div>
            <span className={recording ? "recording" : ""}>
              {recording && <i />}
              {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
              {String(elapsed % 60).padStart(2, "0")}
            </span>
            {recording ? (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => recorder.current?.stop()}
              >
                <Square />
                Stop recording
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-outline"
                disabled={busy || requestingMic}
                onClick={start}
              >
                <Mic />
                {requestingMic
                  ? "Requesting microphone…"
                  : file
                    ? "Record again"
                    : "Start recording"}
              </button>
            )}
            <p className="study-muted">
              Recording stays local until you choose Transcribe. Stop first to
              review the audio.
            </p>
          </div>
        )}
        {audioUrl && (
          <audio controls src={audioUrl} aria-label="Preview recording" />
        )}
        {["audio", "record"].includes(kind) && (
          <details className="import-help">
            <summary>Audio privacy</summary>
            <p>
              Transcribe sends the audio to the configured server AI provider.
              Up to 25 MB; hosting limits, provider quota or charges may apply.
              Recording stays local until you choose Transcribe.
            </p>
          </details>
        )}
        {extraction && (
          <details className="core-note">
            <summary>Page report · {extraction.pageCount}</summary>
            <p>
              Source pages are preserved below. Imported text is not a reviewed
              assessment bank.
            </p>
            {extraction.warnings.map((w, i) => (
              <p key={i}>{w}</p>
            ))}
            <ul>
              {extraction.pages.map((p) => (
                <li key={p.page}>
                  Page {p.page} · {p.method} · {p.characters} characters
                </li>
              ))}
            </ul>
            {text !== extractedText && (
              <p>
                Text was edited. Original page extracts remain stored
                separately; check question locations manually.
              </p>
            )}
          </details>
        )}
        {kind !== "text" && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={process}
            disabled={locked || (kind === "youtube" ? !url.trim() : !file)}
          >
            <Upload aria-hidden="true" />
            {busy
              ? "Processing…"
              : kind === "file"
                ? "Extract text"
                : kind === "youtube"
                  ? "Fetch captions"
                  : "Transcribe audio"}
          </button>
        )}
        {busy && (
          <div className="study-running" role="status">
            <span>
              {progress
                ? `Extracting ${progress}%…`
                : "Processing your source…"}
            </span>
            {kind !== "file" && (
              <button
                type="button"
                className="text-button"
                onClick={() => abort.current?.abort()}
              >
                Cancel request
              </button>
            )}
          </div>
        )}
        {(kind !== "file" || text || extraction) && (
          <label className="study-field import-text-field">
            {kind === "file"
              ? "Extracted text"
              : kind === "text"
                ? "Study text"
                : "Transcript"}
            <textarea
              aria-label="Extracted study text"
              rows={4}
              maxLength={200000}
              value={text}
              disabled={locked}
              onChange={(e) => setText(e.target.value)}
              placeholder="Review or paste text…"
            />
          </label>
        )}
        {importNote && (
          <p className="study-feedback" role="status">
            {importNote}
          </p>
        )}
        {error && (
          <p className="study-feedback" role="alert">
            {error}
          </p>
        )}
        <div className="study-import-footer">
          <span className="study-muted">Review before saving.</span>
          <button
            type="button"
            className="btn btn-primary"
            disabled={locked || !text.trim() || !title.trim()}
            onClick={save}
            aria-label={saveLabel}
          >
            <Save /> Save
          </button>
        </div>
      </div>
    </dialog>
  );
}
