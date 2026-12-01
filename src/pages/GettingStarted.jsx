import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  FileText,
  Bot,
  NotebookPen,
  Star,
  FolderOpen,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";
import AppShell from "../components/AppShell";
import GuidePicture from "../components/GuidePicture";
import { useAuth } from "../auth";
import { useAI } from "../ai";
import {
  guideProgress,
  saveGuideProgress,
  GUIDE_STEPS,
} from "../lib/beginnerGuide";
const steps = [
  {
    label: "Welcome",
    icon: Compass,
    title: "Semester → subject → chapter.",
    intro:
      "Start in Library. Pick a semester, subject and chapter. Reading and reviewed practice work without AI.",
    items: [
      [
        "Choose a semester",
        "Open the semester dropdown, then pick a card. Sixth-semester resources are ready in the earlier TU curriculum.",
      ],
      [
        "Ask in plain language",
        "Try “Explain this simply” or “Give me an example.”",
      ],
      [
        "Build on what you learn",
        "Review questions, answer them, then see your next step.",
      ],
    ],
    hint: "You can skip this guide and return from Getting started in the sidebar or your profile menu.",
  },
  {
    label: "Your material",
    icon: FileText,
    title: "Your library is the starting point.",
    intro:
      "Open Library → subject → chapter. Choose Read, Practice or Original. Add imports your own material into the selected folder.",
    items: [
      [
        "Open a resource",
        "Read extracted text page by page, or open the original. Whole-subject files without a confirmed chapter mapping stay in General.",
      ],
      [
        "Review the extracted text",
        "Check names, formulas and important words before saving. Scanned pages and automatic transcripts can contain mistakes.",
      ],
      [
        "Save your place",
        "Select the saved material and choose Save your place. It opens chat with that source selected.",
      ],
    ],
    hint: "If a YouTube transcript is blocked, paste or import a transcript instead. Voice imports need an available transcription service.",
    action: ["Open Library", "/dashboard", FolderOpen],
  },
  {
    label: "Ask AI",
    icon: Bot,
    title: "Ask one question at a time.",
    intro:
      "In Study, choose a material using its name above the chat, or open Options. Use General conversation when you do not need a document.",
    items: [
      [
        "Let the app choose",
        "Auto chooses an available AI service. Provider, Model and response style are in Options if you want to change them.",
      ],
      [
        "Type your question",
        "Press Enter to send. Use Shift + Enter for a new line. The × clears only your unsent message.",
      ],
      [
        "Add an image or use your voice",
        "The picture icon adds PNG, JPG or WebP (up to 2 MB each); image questions use Gemini. The microphone records, transcribes and sends your message when you stop.",
      ],
    ],
    hint: "AI can make mistakes. Check important answers against your source. Image attachments are not kept in chat history.",
    action: ["Open Study", "/assistant", Bot],
  },
  {
    label: "Study tools",
    icon: NotebookPen,
    title: "One source. Several ways to learn.",
    intro:
      "Chat, Notes and Quiz share your material. Podcast, Favorites and Chat history are in More. Choose a material or discuss a topic first.",
    items: [
      ["Notes", "Generate a revision outline, then edit it in your own words."],
      [
        "Podcast and Read aloud",
        "Create a Host / Tutor recap, or listen to an answer. The player lets you pause and adjust speed.",
      ],
      [
        "Quiz",
        "AI quizzes save practice scores, not topic diagnoses. Current reviewed MCQs supply expert-system evidence. Chapter guidance stays separate from DBMS topic diagnosis.",
      ],
    ],
    hint: "Podcast creates a script, not a produced audio show. Read aloud uses your browser’s voices. Hover never records or generates content.",
  },
  {
    label: "Keep your work",
    icon: Star,
    title: "Save the useful parts. Keep a backup.",
    intro: "A little organization now makes your next study session easier.",
    items: [
      [
        "Star an answer or conversation",
        "Open Favorites in More to find it and read it again.",
      ],
      [
        "Return to chat history",
        "Clear chat archives the current conversation. Use History to reopen, rename or delete it.",
      ],
      [
        "Know where your work lives",
        "This prototype keeps material and chats in this browser. A new host, device or cleared browser storage will not automatically have your data.",
      ],
    ],
    hint: "Local admin can export a private ZIP in Settings → Workspace, then restore it on a new host. API keys stay on the server and are never included.",
  },
];
export default function GettingStarted() {
  const { user } = useAuth(),
    { catalog, loading, catalogError } = useAI(),
    nav = useNavigate();
  const [step, setStep] = useState(() => guideProgress(user).step),
    heading = useRef(null),
    previousStep = useRef(step);
  const item = steps[step],
    Icon = item.icon,
    ActionIcon = item.action?.[2],
    configured = catalog.providers.some((p) => p.configured);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [step]);
  function go(next) {
    saveGuideProgress(user, next);
    setStep(next);
  }
  function finish(status) {
    saveGuideProgress(user, step, status);
    nav("/dashboard");
  }
  return (
    <AppShell
      title="Getting started"
      subtitle="A few simple steps. No technical knowledge needed."
      className="beginner-guide"
      actions={
        <button
          type="button"
          className="guide-skip"
          data-hover-activate="false"
          onClick={() => finish("skipped")}
        >
          Skip for now <ArrowRight />
        </button>
      }
    >
      <nav className="guide-steps" aria-label="Guide steps">
        {steps.map((s, i) => {
          const StepIcon = s.icon;
          return (
            <button
              type="button"
              key={s.label}
              onClick={() => go(i)}
              aria-current={step === i ? "step" : undefined}
              data-hover-activate="false"
            >
              <span>{i < step ? <Check /> : <StepIcon />}</span>
              <b>{s.label}</b>
              <small>{i + 1}</small>
            </button>
          );
        })}
      </nav>
      <section
        className="guide-stage"
        aria-labelledby="guide-step-heading"
        key={step}
      >
        <div className="guide-copy">
          <p className="guide-eyebrow">
            <Icon /> Step {step + 1} of {GUIDE_STEPS}
          </p>
          <h2 id="guide-step-heading" ref={heading} tabIndex={-1}>
            {item.title}
          </h2>
          <p className="guide-intro">{item.intro}</p>
          <ol className="guide-checklist">
            {item.items.map(([title, copy], i) => (
              <li key={title}>
                <span>{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="guide-tip">
            <HelpCircle />
            <p>{item.hint}</p>
          </div>
          {step === 2 && (
            <div className="guide-availability" role="status">
              <ShieldCheck />
              <div>
                <b>
                  {loading
                    ? "Checking availability…"
                    : configured
                      ? "An AI service is configured"
                      : "AI setup may be needed"}
                </b>
                <p>
                  {catalogError
                    ? "We could not check AI availability. Try again from Settings → AI connections."
                    : configured
                      ? "You can try a question. Availability and usage limits still depend on the service."
                      : "If chat says “Server setup needed”, ask the workspace owner to connect an AI service. You can still add and review material without AI."}
                </p>
                <Link to="/settings?section=ai">
                  View AI status <ArrowRight />
                </Link>
              </div>
            </div>
          )}
          {item.action && (
            <Link
              to={item.action[1]}
              className="guide-try"
              data-hover-activate="false"
            >
              <ActionIcon />
              {item.action[0]}
              <ArrowRight />
            </Link>
          )}
        </div>
        <GuidePicture step={step} />
      </section>
      <footer className="guide-footer">
        <button
          type="button"
          className="guide-back"
          onClick={() => go(step - 1)}
          disabled={step === 0}
          data-hover-activate="false"
        >
          <ArrowLeft />
          Back
        </button>
        <span aria-live="polite">
          {step + 1} / {GUIDE_STEPS}
        </span>
        <button
          type="button"
          className="btn btn-primary"
          data-hover-activate="false"
          onClick={() =>
            step === GUIDE_STEPS - 1 ? finish("completed") : go(step + 1)
          }
        >
          {step === GUIDE_STEPS - 1 ? "Start learning" : "Next"}
          <ArrowRight />
        </button>
      </footer>
      <details className="guide-help">
        <summary>
          <HelpCircle /> A few helpful answers
        </summary>
        <div>
          <h3>Do I need my own API key?</h3>
          <p>
            Keys are managed by the workspace owner on the server—not entered
            here. An API key connects the app to an AI service. Free accounts
            have limits, and some usage may be charged.
          </p>
          <h3>What are Provider and Model?</h3>
          <p>
            Provider means the AI service, such as Gemini. Model means the
            version of AI used to answer. Leave both on Auto to let the app
            choose.
          </p>
          <h3>Can other people see my uploaded material?</h3>
          <p>
            Your library stays in this browser and is not publicly published.
            Anyone using this browser’s workspace can access it. When you ask AI
            about a source, its selected text or image is sent to the AI
            provider. Only upload information you have permission to share.
          </p>
          <h3>Can I reopen this guide?</h3>
          <p>
            Yes. Choose Getting started in the sidebar or your profile menu.
            Your guide progress is remembered for this profile in this browser.
          </p>
        </div>
      </details>
    </AppShell>
  );
}
