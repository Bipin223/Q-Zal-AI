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
} from "lucide-react";
import { extractFile } from "../lib/extract";
import { mediaRequest } from "../lib/media";
import { saveDocument } from "../lib/documents";
import { useAI, fetchModels } from "../ai";
const kinds = [
  ["file", "Document", FileText],
  ["youtube", "YouTube", Video],
  ["audio", "Voice note", Headphones],
  ["record", "Recorder", Mic],
  ["text", "Text", FileText],
];
export default function StudyImport({
  initialKind,
  onClose,
  onAdded,
  saveLabel = "Use this material",
}) {
  const { config, setConfig } = useAI();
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
    [audioUrl, setAudioUrl] = useState("");
  const dialog = useRef(null),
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
    setText("");
    setFile(null);
    setError("");
    setTitle("");
    setProgress(0);
  }
  function selectFile(next) {
    if (!next) return;
    setFile(next);
    setText("");
    setError("");
    if (!title) setTitle(next.name.replace(/\.[^.]+$/, ""));
  }
  async function process() {
    setError("");
    setBusy(true);
    setProgress(0);
    abort.current = new AbortController();
    try {
      let data;
      if (kind === "file") {
        data = { text: await extractFile(file, setProgress) };
      } else if (kind === "youtube") {
        data = await mediaRequest("youtube", {
          url,
          signal: abort.current.signal,
        });
      } else {
        if (!file?.size) throw new Error("Choose or record audio first.");
        if (file.size > 25 * 1024 * 1024)
          throw new Error("Audio must be under 25 MB.");
        if (!config.groqKey?.trim())
          throw new Error(
            "Audio transcription needs a Groq key. A verified Gemini model can handle Chat, Notes, Podcast scripts, and Quiz. Add Groq or paste a transcript.",
          );
        let transcriptionModel = config.groqAudioModels?.some(
          (m) => m.id === config.groqTranscriptionModel,
        )
          ? config.groqTranscriptionModel
          : "";
        if (!transcriptionModel) {
          const discovered = await fetchModels({
            provider: "groq",
            key: config.groqKey,
            signal: abort.current.signal,
          });
          if (!mounted.current) return;
          transcriptionModel = discovered.audioModels[0]?.id || "";
          if (!transcriptionModel)
            throw new Error(
              "This Groq key lists no transcription models. Paste the transcript instead.",
            );
          setConfig((current) =>
            current.groqKey?.trim() !== config.groqKey.trim()
              ? current
              : {
                  ...current,
                  groqAudioModels: discovered.audioModels,
                  groqTranscriptionModel: transcriptionModel,
                },
          );
        }
        data = await mediaRequest("transcribe", {
          file,
          key: config.groqKey,
          model: transcriptionModel,
          signal: abort.current.signal,
        });
      }
      if (!data.text?.trim())
        throw new Error(
          "No study text was found. Paste text below or choose another source.",
        );
      if (mounted.current) {
        setText(data.text);
        if (data.title) setTitle(data.title);
      }
    } catch (e) {
      if (mounted.current && e.name !== "AbortError") setError(e.message);
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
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
          <h2 id="study-import-title">Add study material</h2>
          <p>
            Review the extracted text, then use it across your study tools.
            Saved in this browser, not published to other users.
          </p>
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
      <label className="study-field">
        Title
        <input
          value={title}
          disabled={locked}
          maxLength={160}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Name your study material"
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
          <b>{file?.name || "Choose or drop a document"}</b>
          <span>
            PDF, Word (.docx), PowerPoint (.pptx), image or text · up to 25 MB
          </span>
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
          <ReadMore
            className="study-muted"
            preview="Fetch public captions, or paste a transcript."
            text="Fetch accessible public captions, or paste text from YouTube’s “Show transcript” below. Some videos block caption access. No channel subscription is required."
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
        <div className="study-recorder">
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
        <p className="study-muted">
          Transcribe sends this audio to Groq Whisper using your session key. Up
          to 25 MB; smaller limits may apply on your hosting service.
        </p>
      )}
      {kind !== "text" && (
        <button
          type="button"
          className="btn btn-outline"
          onClick={process}
          disabled={locked || (kind === "youtube" ? !url.trim() : !file)}
        >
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
            {progress ? `Extracting ${progress}%…` : "Processing your source…"}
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
      <label className="study-field">
        {kind === "file"
          ? "Extracted text"
          : kind === "text"
            ? "Study text"
            : "Transcript"}
        <textarea
          rows={7}
          maxLength={200000}
          value={text}
          disabled={locked}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste text here, or import it above. Review and correct it before saving."
        />
      </label>
      {error && (
        <p className="study-feedback" role="alert">
          {error}
        </p>
      )}
      <div className="study-import-footer">
        <span className="study-muted">
          Saved to My documents in this browser.
        </span>
        <button
          type="button"
          className="btn btn-primary"
          disabled={locked || !text.trim() || !title.trim()}
          onClick={save}
        >
          {saveLabel}
        </button>
      </div>
    </dialog>
  );
}
