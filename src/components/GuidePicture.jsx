import {
  FileText,
  Bot,
  NotebookPen,
  Headphones,
  ClipboardCheck,
  Star,
  FolderOpen,
  Check,
  Upload,
  MessageCircle,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
const modes = [
  {
    title: "A simple path from your material to understanding",
    cards: [
      ["Material", FileText],
      ["Ask AI", Bot],
      ["Practice", ClipboardCheck],
    ],
    caption: "One source. A clearer next step.",
  },
  {
    title: "Import a document, review its text, then study with AI",
    cards: [
      ["Add a file", Upload],
      ["Review text", FileText],
      ["Study with AI", Bot],
    ],
    caption: "Your library keeps everything together.",
  },
  {
    title: "Choose a source and ask your question in chat",
    cards: [
      ["Your source", FolderOpen],
      ["Your question", MessageCircle],
      ["Explanation", Sparkles],
    ],
    caption: "Start with Auto. Ask in your own words.",
  },
  {
    title: "Turn your source into notes, a listening recap and a quiz",
    cards: [
      ["Notes", NotebookPen],
      ["Listen", Headphones],
      ["Quiz", ClipboardCheck],
    ],
    caption: "Learn in the way that suits you.",
  },
  {
    title: "Save favorites and make a private workspace backup",
    cards: [
      ["Favorite", Star],
      ["Keep learning", Check],
      ["Back up", ShieldCheck],
    ],
    caption: "Keep the useful parts. Protect your progress.",
  },
];
export default function GuidePicture({ step }) {
  const mode = modes[step];
  return (
    <figure className="guide-picture">
      <svg viewBox="0 0 520 350" role="img" aria-label={mode.title}>
        <defs>
          <radialGradient id={`guide-glow-${step}`}>
            <stop offset="0%" stopColor="var(--primary)" stopOpacity=".17" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse
          cx="260"
          cy="168"
          rx="238"
          ry="164"
          fill={`url(#guide-glow-${step})`}
        />
        <circle cx="260" cy="72" r="27" fill="var(--surface)" />
        <Sparkles
          x="248"
          y="60"
          width="24"
          height="24"
          color="var(--primary)"
        />
        <text x="260" y="124" textAnchor="middle" className="guide-svg-title">
          {step === 0
            ? "Your next learning step"
            : [
                "",
                "Your study library",
                "A conversation that helps",
                "Understand. Revise. Practice.",
                "Make it yours",
              ][step]}
        </text>
        <path
          d="M116 202H404"
          fill="none"
          stroke="var(--primary)"
          strokeOpacity=".2"
          strokeWidth="2"
          strokeDasharray="4 7"
        />
        {mode.cards.map(([label, Icon], i) => (
          <g
            key={label}
            className="guide-picture-card"
            style={{ animationDelay: `${i * 75}ms` }}
          >
            <rect
              x={36 + i * 162}
              y="156"
              width="124"
              height="107"
              rx="24"
              fill="var(--surface)"
            />
            <circle cx={98 + i * 162} cy="191" r="22" fill="var(--surface-2)" />
            <Icon
              x={87 + i * 162}
              y="180"
              width="22"
              height="22"
              color="var(--primary)"
              strokeWidth="1.7"
            />
            <text
              x={98 + i * 162}
              y="240"
              textAnchor="middle"
              className="guide-svg-label"
            >
              {label}
            </text>
          </g>
        ))}
        <text x="260" y="310" textAnchor="middle" className="guide-svg-caption">
          {mode.caption}
        </text>
      </svg>
      <figcaption>
        Illustrated guide · nothing is uploaded or generated here.
      </figcaption>
    </figure>
  );
}
