import { useEffect, useId, useRef, useState } from "react";
import { Mic, Square, X, LoaderCircle } from "lucide-react";
import { fetchModels } from "../ai";
import { mediaRequest } from "../lib/media";

// Explicit recording/transcription only. Never activated by Hover mode.
export default function ChatVoice({
  config,
  setConfig,
  disabled,
  onBusy,
  onTranscript,
  onError,
}) {
  const helpId = useId();
  const [phase, setPhase] = useState("idle"),
    [seconds, setSeconds] = useState(0);
  const alive = useRef(true),
    recorder = useRef(null),
    stream = useRef(null),
    timer = useRef(null),
    abort = useRef(null),
    discard = useRef(false),
    version = useRef(0);
  const callbacks = useRef({ onBusy, onTranscript, onError });
  callbacks.current = { onBusy, onTranscript, onError };
  const occupied = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      version.current++;
      discard.current = true;
      abort.current?.abort();
      clearInterval(timer.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((t) => t.stop());
      if (occupied.current) callbacks.current.onBusy(false);
    };
  }, []);
  function finish(expectedVersion = version.current) {
    if (!alive.current || version.current !== expectedVersion) return;
    occupied.current = false;
    setPhase("idle");
    callbacks.current.onBusy(false);
  }
  function cancel() {
    version.current++;
    discard.current = true;
    abort.current?.abort();
    clearInterval(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach((t) => t.stop());
    finish();
  }
  async function transcribe(blob, mime, expectedVersion) {
    const current = () =>
      alive.current && !discard.current && version.current === expectedVersion;
    if (!current()) return;
    setPhase("transcribing");
    abort.current = new AbortController();
    try {
      if (!blob.size)
        throw new Error("No audio was recorded. Please try again.");
      if (blob.size > 25 * 1024 * 1024)
        throw new Error("This recording is too large. Try a shorter message.");
      let model = config.groqAudioModels?.some(
        (m) => m.id === config.groqTranscriptionModel,
      )
        ? config.groqTranscriptionModel
        : "";
      if (!model) {
        const catalogue = await fetchModels({
          provider: "groq",
          key: config.groqKey,
          signal: abort.current.signal,
        });
        if (!current()) return;
        model = catalogue.audioModels[0]?.id;
        if (!model)
          throw new Error(
            "No transcription model is available for this Groq key. Type your message instead.",
          );
        setConfig((current) =>
          current.groqKey?.trim() === config.groqKey.trim()
            ? {
                ...current,
                groqAudioModels: catalogue.audioModels,
                groqTranscriptionModel: model,
              }
            : current,
        );
      }
      const file = new File(
        [blob],
        `voice-message.${mime.includes("mp4") ? "m4a" : "webm"}`,
        { type: mime },
      );
      const data = await mediaRequest("transcribe", {
        file,
        key: config.groqKey,
        model,
        signal: abort.current.signal,
      });
      if (!current()) return;
      if (!data.text?.trim())
        throw new Error("No speech was detected. Please try again.");
      finish(expectedVersion);
      await callbacks.current.onTranscript(data.text.trim());
    } catch (e) {
      if (current() && e.name !== "AbortError")
        callbacks.current.onError(e.message);
    } finally {
      finish(expectedVersion);
    }
  }
  async function start() {
    if (disabled || occupied.current) return;
    if (!config.groqKey?.trim()) {
      callbacks.current.onError(
        "Voice input needs a Groq key in API settings. Text chat remains available with your selected verified model.",
      );
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      callbacks.current.onError(
        "Recording is unavailable in this browser. Type your message or upload a voice note.",
      );
      return;
    }
    callbacks.current.onError("");
    const expectedVersion = ++version.current;
    occupied.current = true;
    discard.current = false;
    setSeconds(0);
    setPhase("permission");
    callbacks.current.onBusy(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (
        !alive.current ||
        discard.current ||
        version.current !== expectedVersion
      ) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find(
        (t) => MediaRecorder.isTypeSupported(t),
      );
      const rec = new MediaRecorder(
          media,
          mime ? { mimeType: mime } : undefined,
        ),
        chunks = [];
      recorder.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = () => {
        media.getTracks().forEach((t) => t.stop());
        if (version.current !== expectedVersion) return;
        clearInterval(timer.current);
        if (alive.current && !discard.current)
          transcribe(
            new Blob(chunks, { type: rec.mimeType || "audio/webm" }),
            rec.mimeType || "audio/webm",
            expectedVersion,
          );
      };
      rec.onerror = () => {
        if (version.current !== expectedVersion) return;
        discard.current = true;
        media.getTracks().forEach((t) => t.stop());
        clearInterval(timer.current);
        if (alive.current) {
          callbacks.current.onError("Recording failed. Please try again.");
          finish(expectedVersion);
        }
      };
      rec.start(1000);
      setPhase("recording");
      let elapsed = 0;
      timer.current = setInterval(() => {
        elapsed++;
        setSeconds(elapsed);
        if (elapsed >= 60) {
          clearInterval(timer.current);
          if (rec.state === "recording") rec.stop();
        }
      }, 1000);
    } catch (e) {
      if (
        alive.current &&
        !discard.current &&
        version.current === expectedVersion
      )
        callbacks.current.onError(
          e.name === "NotAllowedError"
            ? "Microphone access was denied. Allow it in your browser or type your message."
            : "Could not start the microphone. Check your device and try again.",
        );
      finish(expectedVersion);
    }
  }
  return (
    <div className={`chat-voice ${phase}`}>
      <span id={helpId} className="visually-hidden">
        Uses Groq to transcribe, then sends the transcript to your selected chat
        model. Recording stops and sends automatically after 60 seconds. Cancel
        discards the recording.
      </span>
      {phase === "idle" ? (
        <button
          type="button"
          className="chat-voice-start"
          aria-label="Record voice message"
          aria-describedby={helpId}
          title="Voice: Groq → auto-send (60s max)"
          disabled={disabled}
          data-hover-activate="false"
          onClick={start}
        >
          <Mic />
        </button>
      ) : (
        <>
          <span className="chat-voice-status" role="status">
            {phase === "recording" ? (
              <>
                <span className="chat-voice-wave" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                {String(seconds % 60).padStart(2, "0")}
              </>
            ) : (
              <>
                <LoaderCircle className="chat-voice-spinner" />
                {phase === "permission" ? "Allow mic…" : "Transcribing…"}
              </>
            )}
          </span>
          {phase === "recording" && (
            <button
              type="button"
              className="chat-voice-stop"
              aria-describedby={helpId}
              data-hover-activate="false"
              onClick={() => {
                if (recorder.current?.state === "recording")
                  recorder.current.stop();
              }}
            >
              <Square />
              Stop & send
            </button>
          )}
          <button
            type="button"
            className="study-icon"
            aria-label="Cancel voice message"
            data-hover-activate="false"
            onClick={cancel}
          >
            <X />
          </button>
        </>
      )}
    </div>
  );
}
