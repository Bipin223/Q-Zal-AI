import GlassSelect from "./GlassSelect";
import FavoriteButton from "./FavoriteButton";
import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  CircleStop,
  X,
  Volume2,
  SlidersHorizontal,
} from "lucide-react";
let speechOwner = null,
  speechLease = 0;
export function stopReadAloud() {
  speechOwner?.displaced();
  speechLease++;
  window.speechSynthesis?.cancel();
  speechOwner = null;
}
export default function SpeechReader({
  text,
  title,
  onClose,
  autoScroll = true,
  favoriteItem,
}) {
  const [voices, setVoices] = useState([]),
    [voice, setVoice] = useState(""),
    [rate, setRate] = useState(1),
    [state, setState] = useState("idle"),
    [error, setError] = useState(""),
    [progress, setProgress] = useState(0),
    [settings, setSettings] = useState(false);
  const generation = useRef(0),
    panel = useRef(null),
    owner = useRef(Symbol("reader")),
    cursor = useRef(0),
    rateRef = useRef(1),
    voiceRef = useRef(""),
    voicesRef = useRef([]),
    stateRef = useRef("idle"),
    clean = useRef(""),
    timer = useRef(null);
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;
  function changeState(next) {
    stateRef.current = next;
    setState(next);
  }
  function stopOwned() {
    generation.current++;
    clearTimeout(timer.current);
    if (speechOwner?.token === owner.current) {
      speechLease++;
      window.speechSynthesis?.cancel();
      speechOwner = null;
    }
  }
  function stop() {
    stopOwned();
    cursor.current = 0;
    setProgress(0);
    changeState("idle");
  }
  useEffect(() => {
    if (!supported) return;
    const load = () => {
      voicesRef.current = speechSynthesis.getVoices();
      setVoices(voicesRef.current);
    };
    load();
    speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", load);
      stopOwned();
    };
  }, []);
  useEffect(() => {
    stopOwned();
    cursor.current = 0;
    setProgress(0);
    clean.current = text.replace(/[#*_`]/g, "");
    changeState("idle");
    setError("");
    if (autoScroll)
      panel.current?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [text]);
  function startAt(position) {
    if (!supported) return;
    setError("");
    stopOwned();
    if (speechOwner && speechOwner.token !== owner.current)
      speechOwner.displaced();
    speechSynthesis.cancel();
    speechSynthesis.resume();
    speechOwner = {
      token: owner.current,
      displaced: () => {
        generation.current++;
        clearTimeout(timer.current);
        changeState("idle");
      },
    };
    const current = ++generation.current,
      lease = ++speechLease;
    const currentRun = () =>
      current === generation.current &&
      lease === speechLease &&
      speechOwner?.token === owner.current;
    cursor.current = Math.max(0, Math.min(position, clean.current.length));
    changeState("playing");
    function next(offset) {
      if (!currentRun()) return;
      if (offset >= clean.current.length) {
        cursor.current = 0;
        setProgress(0);
        changeState("idle");
        speechOwner = null;
        return;
      }
      const chunk =
        clean.current
          .slice(offset)
          .match(/^.{1,210}(?:\s|$)|^.{1,210}/s)?.[0] || "";
      if (!chunk) {
        cursor.current = 0;
        setProgress(0);
        changeState("idle");
        speechOwner = null;
        return;
      }
      cursor.current = offset;
      setProgress(offset / Math.max(1, clean.current.length));
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.rate = rateRef.current;
      utterance.voice =
        voicesRef.current.find((v) => v.voiceURI === voiceRef.current) ||
        voicesRef.current.find((v) => v.lang.startsWith("en")) ||
        null;
      utterance.onboundary = (e) => {
        if (currentRun() && Number.isFinite(e.charIndex)) {
          cursor.current =
            offset + Math.max(0, Math.min(chunk.length, e.charIndex));
          setProgress(cursor.current / Math.max(1, clean.current.length));
        }
      };
      utterance.onend = () => {
        if (currentRun()) {
          cursor.current = offset + chunk.length;
          next(cursor.current);
        }
      };
      utterance.onerror = (e) => {
        if (currentRun()) {
          speechOwner = null;
          changeState("idle");
          if (e.error !== "interrupted" && e.error !== "canceled")
            setError(
              "This voice could not play. Choose another voice or use a supported browser.",
            );
        }
      };
      timer.current = setTimeout(() => {
        if (currentRun()) speechSynthesis.speak(utterance);
      }, 0);
    }
    next(cursor.current);
  }
  function play() {
    if (stateRef.current === "paused" && speechOwner?.token === owner.current) {
      speechSynthesis.resume();
      changeState("playing");
    } else startAt(cursor.current);
  }
  function pause() {
    if (speechOwner?.token === owner.current) {
      speechSynthesis.pause();
      changeState("paused");
    } else changeState("idle");
  }
  function updatePlayback(kind, value) {
    const previous = stateRef.current;
    if (kind === "rate") {
      const number = Number(value);
      rateRef.current = number;
      setRate(number);
    } else {
      voiceRef.current = value;
      setVoice(value);
    }
    if (previous === "playing" && speechOwner?.token === owner.current)
      startAt(cursor.current);
    else if (previous === "paused" && speechOwner?.token === owner.current) {
      stopOwned();
      changeState("paused");
    }
  }
  function seek(value) {
    let position = Math.round(Number(value) * clean.current.length);
    while (
      position > 0 &&
      position < clean.current.length &&
      !/\s/.test(clean.current[position - 1])
    )
      position--;
    const previous = stateRef.current;
    stopOwned();
    cursor.current = position;
    setProgress(position / Math.max(1, clean.current.length));
    if (previous === "playing") startAt(position);
    else changeState(previous === "paused" ? "paused" : "idle");
  }
  return (
    <section
      ref={panel}
      className={`study-reader reader-modern ${state === "playing" ? "is-playing" : ""}`}
      aria-label="Read aloud"
    >
      <div className="reader-modern-heading">
        <Volume2 aria-hidden="true" />
        <span>
          <b>Read aloud</b>
          <small>{title}</small>
        </span>
        {favoriteItem && (
          <FavoriteButton
            item={favoriteItem}
            label="Reading"
            onError={setError}
          />
        )}
        <button
          type="button"
          className="study-icon"
          aria-label="Close reader"
          data-hover-activate="false"
          onClick={() => {
            stop();
            onClose();
          }}
        >
          <X />
        </button>
      </div>
      {!supported ? (
        <p>Your browser does not support read-aloud.</p>
      ) : (
        <>
          <div className="reader-modern-controls">
            <button
              type="button"
              className="reader-play"
              aria-label={
                state === "playing"
                  ? "Pause"
                  : state === "paused"
                    ? "Resume"
                    : "Play"
              }
              title={
                state === "playing"
                  ? "Pause"
                  : state === "paused"
                    ? "Resume"
                    : "Play"
              }
              onClick={state === "playing" ? pause : play}
              data-hover-activate="false"
            >
              {state === "playing" ? <Pause /> : <Play />}
            </button>
            <button
              type="button"
              className="study-icon"
              onClick={stop}
              aria-label="Stop read aloud"
              title="Stop and return to the beginning"
              data-hover-activate="false"
            >
              <CircleStop />
            </button>
            <label className="reader-progress">
              <span>Text progress · {Math.round(progress * 100)}%</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.001"
                aria-label="Reading position"
                value={progress}
                onChange={(e) => seek(e.target.value)}
              />
            </label>
            <GlassSelect
              aria-label="Reading speed"
              value={rate}
              onChange={(e) => updatePlayback("rate", e.target.value)}
            >
              {[0.8, 1, 1.2, 1.3, 1.4, 1.5, 1.75, 2].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </GlassSelect>
            <button
              type="button"
              className="study-icon"
              aria-label="Voice settings"
              aria-expanded={settings}
              onClick={() => setSettings(!settings)}
              data-hover-activate="false"
            >
              <SlidersHorizontal />
            </button>
          </div>
          <div
            className={`reader-voice-panel ${settings ? "is-open" : ""}`}
            inert={!settings}
            aria-hidden={!settings}
          >
            <div>
              <GlassSelect
                aria-label="Reader voice"
                value={voice}
                onChange={(e) => updatePlayback("voice", e.target.value)}
              >
                <option value="">Browser default voice</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} · {v.lang}
                  </option>
                ))}
              </GlassSelect>
            </div>
          </div>
          {error && <p role="alert">{error}</p>}
        </>
      )}
    </section>
  );
}
