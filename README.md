# Q-Zal AI — React prototype

A React + Vite implementation of the Q-Zal AI interface. The visual system is inspired by the supplied Trac-Q reference (Poppins typography, purple/blue gradient discipline, light/dark modes, hover and transition behavior) while the product identity and educational content are original.

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown by Vite (development is pinned to `http://localhost:5173`). If port 5173 is already taken, Vite stops with an error instead of silently starting on another port and leaving `localhost:5173` pointed at a different project. `public/dev-sw.js` retires stale service-worker registrations left on this origin by older projects; Q-Zal AI itself does not use a service worker.

Production build:

```bash
npm run build
npm run preview
```

## Routes
- `/` — landing page
- `/signup` — registration
- `/login` and `/signin` — sign in
- `/dashboard` — protected student dashboard
- `/logout` — clears the demo session

## Authentication
The included flow is a working front-end prototype: it stores a demo user in `localStorage` and protects the dashboard route. It does **not** create real accounts on a server.

For production, replace `src/auth.jsx` with Supabase Auth, Firebase Auth, Auth0, Clerk, or a custom API. Supabase fits the original blueprint well because it can also provide Postgres, file storage, and row-level security.

## Logo
The new Q-Zal AI logo is an original inline SVG mark: a rounded Q-shaped learning path with a baseline/book cue. It scales cleanly without image assets.

## AI endpoint and deployment
Both `npm run dev` and `npm run preview` install `/api/ai` using the same
`server/ai.js` provider adapter. The production function is `api/ai.js`; hosts
must support server functions for this route. Serving `dist/` alone is static-only
and cannot run AI requests. Keep the API route ahead of SPA fallback rewrites.
Keys are session-only in this prototype and are sent to the same-origin endpoint,
then to the selected provider in headers. Never put a user key in a URL or logs.
Connection testing sends a small generation request and may consume provider quota.
Models are discovered for the supplied key; no model is fixed by default. Existing choices are preserved only if they appear in the refreshed model list.

## Integrated study tools
The AI assistant now shares the document library with Chat, editable Notes,
Podcast-style scripts, browser Read-aloud, and Quizzes. Chat, Notes, Podcast,
and Quiz use the verified default provider/model and session key from Settings.
Chat also has a verified-model picker with a session-only override; choosing it
does not change the Settings default for Notes, Podcast, or Quiz. Assistant API
settings opens the API panel directly.
Imports: PDF/image/text/Markdown extraction, pasted text, public YouTube captions
with a paste-transcript fallback, audio uploads and microphone recordings.

- General Chat needs no upload. For general Notes, Podcast, or Quiz, enter a
  study topic or chat about it first. General material is labelled separately
  from document-grounded outputs. Notes, scripts, topics, and chat persist locally.
- Chat now uses a wider layout (up to 1680px content width), with a larger fixed
  conversation viewport: 620–1080px desktop and 580–820px mobile, scaled by screen
  height. Message history still scrolls without growing the page. The input is
  a bounded 70px textarea. Both the Assistant page and conversation use slim
  theme-colored floating scrollbars, fading in on hover, focus, or scrolling.
  Drag, click-track, wheel, keyboard, and native touch scrolling remain available;
  no scrollbar gutter or arrow buttons. Other pages/navigation are unchanged.
- Chat has a fixed-height, internally scrollable message viewport and a bounded
  textarea, so long drafts and conversations do not expand the page. Enter sends;
  Shift+Enter inserts a newline, and IME composition never accidentally sends.
  The composer stays outside the scrolling message history. Switching
  sources or changing the configured model cancels outstanding generation; late
  responses cannot overwrite another source’s session. Local session writes are
  serialized to preserve edits.
- `/api/transcribe` forwards selected audio to Groq Whisper with the session Groq
  key. `/api/youtube` attempts accessible public captions; unavailable captions
  are not fabricated. These routes work in dev and preview and have serverless
  handlers under `api/`. Some serverless hosts restrict uploads below 25 MB.
- The Chat microphone explicitly records a voice message, discovers/selects a
  Groq transcription model, then sends its transcript (plus any existing typed
  draft) to the selected verified chat model. Stop & send starts transcription;
  Cancel discards pending audio. Recordings stop and auto-send at 60 seconds.
  Transcription failures do not trigger generation. Recording and transcription
  cancel when leaving Chat or changing the source/model/key. Voice actions are
  click-only even with Hover mode on; keys remain session-only. Voice may consume
  transcription and generation quota.
- Recording requires HTTPS/localhost, MediaRecorder and microphone permission.
  Audio remains local until the user explicitly presses Transcribe. If no audio
  model is selected yet, that action discovers a Groq transcription model without
  changing the verified chat provider/model. Gemini-only configurations support
  text tools, not this Groq audio endpoint; pasted transcripts remain available.
- Podcast generates a script. Read-aloud uses browser voices with play, pause,
  resume, stop, voice and speed controls. It does not generate downloadable MP3s.
- Source-specific quizzes require a valid AI key. Malformed AI quiz responses
  are rejected; scores/mistakes reuse existing learning storage. The older
  Assessments page retains its explicitly labelled local practice fallback.
- Notes, chat and podcast drafts are stored by source in IndexedDB on this browser.
  This is not cloud sync or account-level isolation. Source text generation sends
  the first 24,000 source characters to the selected AI provider. Long sources
  should be split; the truncation notice is shown in the workspace.
- Existing documents can enter the workspace through “Study with AI”. Sources
  imported in the workspace appear in My documents. Original audio stays local.

## Key-scoped model discovery
`Test connection` now calls `/api/models` with the session key, fetches the
provider catalogue, selects a listed compatible model (preserving the previous
choice if still listed), and verifies it through a small generation request.
Gemini pagination and generateContent support are checked; Groq chat models are
separated from Whisper/transcription models, inactive/embedding/voice-only/guard
entries filtered. Model dropdowns have no hardcoded choices or default IDs.
The selected discovered chat model is shared by all study tools. Transcription
uses the separately selected discovered Groq audio model, not a fixed Whisper ID.
Changing or clearing a key invalidates its catalogues and selections. Lists are
session-only; failed/stale requests cannot populate another key's dropdown.
Provider listing does not guarantee quota/billing or task access. Generation
verification rejects unusable selections; quota errors remain actionable errors,
not silently substituted models. Discovery and a test request never log keys or
put them in URLs. Production hosting must include `api/models.js` as well.

### Verified model selection
The primary chat-model picker now contains only models that passed a generation test with the current session key. Model discovery does not report a dependable free/paid account tier; a model name containing Pro is not an account plan. Test connection discovers models and sends **one** small generation check. Other candidates are available in an explicit “Check another model” disclosure. Checks consume quota and may cost money on paid accounts; the app does not sweep the whole catalogue automatically. Successful checks are session-persisted and invalidated on key changes. Access/quota failures remove the affected model from the verified picker without pretending that a 429 means the account is paid. Transcription models are still verified only when actual audio is transcribed. Existing saved model catalogues without verification metadata require a new check.

### Optional Hover mode
The sidebar switch immediately above Log out enables mouse dwell activation after 100 ms. Default Off; preference is browser-local. Safe navigation, theme choices, study tabs/source selection/import dialogs and profile/notification controls can activate on hover. Moving away, clicking, Escape or window blur cancels a pending action. Selected/open toggles do not repeatedly toggle. Touch and keyboard/click behavior remain available.
Sensitive actions intentionally stay click-only: sending/generating/testing AI, fetching transcripts, file pickers/uploads, recording, playback, saving/clearing/deleting, downloads and logout. Native form fields still require ordinary input. This is a separate interaction feature; the existing morph and wave effects are untouched. Closed mobile drawers are also hidden from focus/hit testing.


### Compact helper text and hover timing
Long non-critical helpers in model settings, notes/podcast guidance, YouTube import and the browser reader use an accessible faded “Read more…” / “Read less” disclosure. Account-tier details remain available inside the model helper. Cost warnings, errors and audio-upload privacy notices stay visible. Hover mode’s tooltip is just “Hover on” or “Hover off”. No sidebar shortcut popup cards are rendered in either mode; ordinary sidebar navigation and the previous visual morph/wave effects remain.
Current timing: 100 ms dwell activation (explicit user preference); 200 ms state-icon/dot animation only on an actual switch change. Published menu-intent guidance recommends 300–500 ms, but the user explicitly chose faster activation. Guidance: https://www.nngroup.com/articles/timing-exposing-content/ and https://baymard.com/blog/dropdown-menu-flickering-issue . These sources concern hover content/menus, not a universal proof of optimal page-navigation timing; this app uses the recommendation conservatively to reduce accidental activation. Safe-action/click-only restrictions remain unchanged.


### Immediate sidebar highlight / shared day-night toggle
When Hover mode is On, SidebarNav renders one theme-tinted highlight behind navigation links. When Off, that moving layer and its listeners are inactive and the original static active-link styling is used. Pointer entry or focus updates its geometry immediately, with no transition delay; its 160 ms transform/rounded-shape transition makes it morph toward the target. Leaving returns it to the active route. Expanded, collapsed and mobile layouts are measured using ResizeObserver. No sidebar popup cards are introduced.
Hover mode state animation is now gated by a transient switch-changed class, set only by the user's toggle press and cleared after240ms. Route remounts show the saved On/Off state without replaying keyframes. Shared ThemeToggle styling uses the original landing-page44px rounded-square control on landing, login/signup, workspace header and appearance controls. The existing circular light/dark reveal remains unchanged.


### Hover indication across presets
The Hover mode state dot is hollow when Off and solid when On, so the state is distinguishable even in monochrome themes. Expanded-sidebar On badges use the active theme accent with contrasting ink; Off badges use muted/surface tokens. Dark themes use the deep background token for On badge text. Preset-specific collapsed active-link gradients are disabled only for the moving-highlight On mode so they cannot paint over the morph surface. Off keeps the original static theme selection. Verified all six presets in both light and dark modes (12 combinations): badge contrast5.35:1 minimum, immediate removal of moving highlight when switched Off, no page errors. QA `/data/qzal-hover-themes-qa`.


### Day/night toggle frame correction
The day/night control is now canonically44px circular, icon-only and borderless on landing, login/signup, workspace home/header and Appearance. Rest state is transparent; hover/focus uses a soft theme-surface circular fill. No square outline, shadow, lift or rotation. Earlier rounded-square shared-toggle CSS was removed. Circular mode-reveal behavior and accessible keyboard focus rings are preserved. QA `/data/qzal-toggle-qa`:72stylecases across5routes,6presets,light/dark (including extra Settings toggle); zero border/50%radius/no square hover; real toggle works; no page errors.

### Center-out text-link underlines
Landing navigation (Features / How it works / Mastery), footer links, login/signup account links, account-help links, workspace View all links and Read more controls now use a thin currentColor underline. It scales from center to both ends on hover or keyboard focus over260ms and retracts on leaving. No layout changes, no extra sidebar/card/button underlines, and no changes to hover activation or morph gating. Reduced-motion uses immediate feedback. QA `/data/qzal-underline-qa`:center origin, hover/focus, working anchors/routes, footer/auth/workspace links, reduced motion, mobile overflow and no page errors. Build passes.

### Focused settings interfaces
Settings now has an essential AI-status summary and six icon/label categories: AI connections, Profile, Appearance, Workspace, Google Drive, Data & privacy. Categories form a balanced3×2 desktop /2×3 mobile grid with transparent backgrounds and thin theme-colored center-out underlines, matching the study-tool navigation rather than large filled cards.
Only one settings panel is shown at a time. Default /settings opens AI connections; ?section=profile|appearance|workspace|ai|drive|privacy deep-links each interface. A second tap on the selected category closes it (?section=overview); clicking another category switches panels. Keyboard arrows/Home/End and optional safe-hover activation work. Manage AI remains outside other panels. Configuration/profile/appearance state stays in existing stores when panels close.
SettingsPanel keeps closing content mounted for a smooth260ms grid-height/opacity slide-up; new content slides down, with queued transitions cancelled/reversed safely on rapid toggles. Closing panels are inert and aria-hidden. Reduced-motion is immediate. No floating browser windows, new database or cloud integration was introduced. Existing Drive OAuth limitation and destructive-action confirmation remain.
QA `/data/qzal-settings-hub-qa`:profile save/reload, model discovery/verification through controlled fixtures, appearance/font controls and custom-slider state across panels, all categories, second-tap close/reopen, URLs/back, keyboard/hover tabs,1440/768/390 light/dark and no overflow/errors. Measured genuine intermediate slide heights and rapid reversal. Build passes existing chunk-size warning.

### Author-led Settings and portrait effects (latest)
Settings opens with Bipin Rizal’s supplied portrait and a staggered author introduction. Public BCA/location and project descriptions are sourced from https://github.com/Bipin223 and its public repositories; the displayed name follows the author’s explicit spelling. The supplied portrait is packaged locally at public/bipin-author.webp, separate from the editable account photo. Its round theme ring, floating wrapper, hover lift/zoom and one-pass shine do not reflow surrounding text. Click opens an accessible native dialog; Escape/backdrop/close restore focus. Hover mode does not auto-open the photo. Motion is disabled for reduced-motion users.
Navigation is one compact, borderless, horizontally scrollable row: Author, API, Profile, Appearance, Workspace, Drive, Privacy, About website. Theme-tinted wave hover, icon motion and center-out underline keep the study-tab aesthetic. The author introduction is always above the row; API is the first-session default panel. qzal-settings-section in sessionStorage remembers the last panel, including the closed state. Explicit section deep links still override the remembered state. About website explains actual features and current local-storage/auth/Drive/audio limitations.
SettingsPanel now animates measured pixel height continuously (420ms eased height, 280ms opening text/220ms closing text) instead of collapsing to zero between different categories. In-flight animations are cancelled safely; height returns to auto when settled. Stable scrollbar gutter and disabled scroll anchoring avoid text-column width jumps. Second tap still closes; reduced motion switches immediately. No database, cloud backup or real authentication was added.
QA /data/qzal-author-qa: desktop/tablet/mobile light/dark layouts, eight tabs, original model/profile/appearance controls, keyboard/hover navigation, source portrait loading, shine and zoom, popup/Escape/focus, session selection/closed-state persistence, measured slide heights and rapid reversal, reduced motion, no horizontal page overflow or page errors. Only controlled fixture keys were used. Build succeeds with the existing bundle-size warning.

### Image-bounded profile cropping (latest)
ProfileCropper.jsx replaces the old stage-cover preview and square-stage canvas assumptions. lib/profileCrop.js supplies one natural-image geometry for both preview and export: minimum zoom covers the circular frame, x/y limits derive from scaled image bounds, normalized slider/drag offsets cannot expose outside pixels, and each axis is independently calculated. ResizeObserver measures the actual responsive frame. Disabled axes indicate no spare image area at that zoom. PNG export retains original transparency rather than flattening it to black through JPEG. Blank canvas regions are never used as crop content. Neutral theme-colored workspace outside the frame is only editor UI. A round avatar still crops rectangular photos; it cannot preserve every rectangular corner while also filling the circle. Black bars already contained in the source pixels are not automatically removed; previously saved bad crops need re-uploading the original.
The cropper is a native modal with Escape/close/cancel, scoped focus and explicit click-only saving. Existing account photo source and author photo remain separate. No appearance feature was added without approval; suggested future options: saved custom palettes, density controls, and a per-app reduced-motion override.
QA /data/qzal-crop-qa: 10,000 randomized source-rectangle/coverage invariants; six image shapes (landscape, portrait, square, small, panoramic, transparent PNG) at desktop1440/mobile390; min/max/intermediate zoom and pan limits; exported400px decoded-pixel checks found no added opaque black pixels and no empty pixels for opaque originals, transparent originals retain alpha; Escape and page-error checks pass. Build succeeds with existing bundle-size warning. Latest archived author-led settings restored before applying this fix because workspace reverted between wakes.

### Caffeine default, coffee branding, and simplified preset list (latest)
Caffeine is the no-preference/invalid-preset fallback in both early index.html initialization and appearance.js, avoiding a purple startup flash. Saved valid selections remain untouched. The old internal ID default is intentionally preserved for compatibility, but its display name is Purple Sea. Monochrome adds soft silver/light surfaces and layered charcoal dark surfaces, separate from AMOLED's pure black. Tokyo Night and Breeze are removed from the registry, startup whitelist and CSS; their saved selections resolve to Caffeine. Five presets remain: Caffeine, Purple Sea, Monochrome, AMOLED, Yellow Whiskey.
Shared inline Q logo and public mark/wordmark SVGs now use espresso/brown/cream, with coffee shadow instead of purple glow. Shape is preserved; useId makes each inline SVG gradient/filter unique. The mark is also the SVG favicon. Wordmark accent continues using each current theme’s tokens.
QA /data/qzal-caffeine-qa: fresh Caffeine on public/auth/settings, logo stops, saved purple compatibility, invalid/removed preset fallback, light/dark mode persistence, Monochrome reload/mobile/nooverflow; build passes existing bundle-size warning. Reference-image replacement palettes are not yet added: theme names need confirmation. Current preview remains https://ave-colleges-cultural-catering.trycloudflare.com .

### Reference palettes: Sage and Eucalyptus (latest)
Added the two user-supplied five-color palettes as light/dark presets. Sage uses Eucalyptus #98AA9D, Mist #B3C9D6, Plaster #F2EFE2, Soot #2D3536 and Moss #697C70. The second theme was initially called Mellow, then renamed Eucalyptus at the user's correction; it uses Blood Orange #AB482D, Clay #CAA19C, Sand #EBD6BE, Sage #7B786B and Cedar #C17C3E. Preview swatches retain the source hex values; interface tokens include readable derived shades for text/buttons, without stronger borders or layout changes. Old saved mellow IDs migrate to eucalyptus, not an extra visible preset. Seven presets now: Caffeine (default), Purple Sea, Sage, Eucalyptus, Monochrome, AMOLED, Yellow Whiskey; Tokyo Night/Breeze remain removed.
QA /data/qzal-sage-mellow-qa/confirmed.mjs passed both modes, desktop1440/mobile390, persistence, manual-editor base labels, login/landing carryover, exact five source swatches and no page errors/overflow. Tested text/muted/button contrast across relevant tokens has minimum4.73:1. Earlier Mellow-script runs were superseded by the user's rename; theme selection test now matches exact theme names, not the word eucalyptus appearing in Sage's description.

### Polished appearance controls, two font roles, and Ko-fi (latest)
Appearance now uses compact, softly layered rows instead of a large preset-card grid. PalettePicker is a pill trigger with an accessible seven-option listbox, theme markers, selected check, keyboard arrows/Home/End/Enter/Escape, outside dismissal and proper Tab continuation. Its menu is portaled with viewport-aware positioning so the settings slide container cannot clip it. The selected palette keeps a small color strip and description; manual wavy color controls remain unchanged. No extra roundness/scale/background features were added from the reference without being requested.
Typography has independent Interface font (body/controls/navigation) and Heading font (h1–h6/role=heading) selectors, built-in Poppins/System/Arial/Georgia, a shared uploaded-font library, subtle remove controls and an honest live heading/body preview. Upload multiple TTF/OTF/WOFF/WOFF2 files (10 MB each, up to12 uploaded fonts). Files are parsed by FontFace and retained in the existing IndexedDB fonts store; preferences use qzal-font-roles. Adding fonts does not silently change either selected role. Removing a selected font resets only affected roles to Poppins. Invalid files preserve existing selections. Original single-font record/custom selection migrates to both roles so existing users do not lose their font. Role CSS is global; font sizes and existing heading weights stay unchanged. Appearance helper text is intentionally smaller than labels, with scoped selectors overriding the workspace's broad body-size rule.
SupportLink links to the user's supplied https://ko-fi.com/bipinrijal in the author hero, author-details section and landing footer. It opens externally on explicit click only, with noreferrer/noopener; it is not a donation checkout or auto-open hover action.
QA /data/qzal-appearance-polish-qa: complete palette keyboard/Escape/focus checks; independent font roles applied to real page headings and body; multi-TTF/WOFF uploads, WOFF2 fixture load, reload persistence, invalid file rejection, deletion fallback, legacy font migration; desktop1440/tablet768/mobile390/320 lightdark/no page overflow; menu viewport positioning; reduced motion; optional safe-hover palette selection (font upload/removal remain click-only); Ko-fi URL/author/footer placements. No user API keys or private data were used. Source fixtures are outside the project and not distributed. Build passes existing bundle-size warning.

### Automatic model/provider resolution (latest)
At the user's request, Test connection no longer stops after one inaccessible listed Gemini model. It discovers models with the supplied session key, prefers a still-listed selected model then dynamically ranks ordinary Flash candidates (newer stable versions before previews/aliases), and tries at most5 Gemini /3 Groq models. Only discovered IDs are used; image/audio/TTS/embedding/robotics-specific entries are excluded from general chat auto-selection. Unavailable/empty-response models can fall through; authentication, permission, quota, malformed-request and network failures stop retries for that provider. If the other provider has a configured key, it is then tested. The first successful answer selects that model and makes its provider default. No provider/key is invented, no free/pro plan is inferred, and no study document text is sent during verification (only a neutral OK prompt). Actual chat requests use the verified default; this does not silently reroute failed study requests across providers.
Checks are explicit-click only, cost/quota limits disclosed on each provider panel. Checking a named candidate remains single-model/single-provider. All model/default controls lock during resolution; Cancel, key edits and page unmount cancel the chain. Guards prevent stale responses from verifying or switching a changed key. Model failures are retained as diagnostics but never promoted as newly verified; only successful model IDs enter the main picker. Successful selections and proof stay session-only.
Backend classification no longer mistakes every 'not supported' parameter error for model unavailability. Connection tests omit optional temperature while keeping the existing1024 output-token bound (normal4096 unchanged). Gemma system instructions fold into user content rather than the unsupported systemInstruction field. Upstream errors remain sanitized and keys remain headers, not logs/body/error text.
QA /data/qzal-auto-ai-qa: pure ranked/capped discovered-only plans; backend payload/error sanitization; frontend same-provider fallback, Gemini→Groq and Groq→Gemini default switching, quota/auth stops, no-key-other-provider exclusion, capped exhaustion with no false verification, explicit candidate isolation, session persistence, key-change cancellation/stale-success suppression, mobile no overflow and no page errors. All provider responses/keys were fixtures; the user's actual account/key access was not tested. Build passes existing bundle-size warning. Current public preview https://enabling-bio-boundaries-pod.trycloudflare.com was verified reachable after this update.


## Latest chat and verification fixes
- The verified-only Model picker sits in the compact Assistant control strip.
  Its session-scoped selection applies to Chat, Notes, Podcast, and Quiz without
  changing the global Settings default.
- Restored the familiar chat proportions and put the empty-chat input first.
  Expand chat opens a screen-sized focused view without losing the conversation
  or draft; Restore/Escape closes it. Focus is trapped while expanded, background
  controls are inert, and focus returns to the trigger on closing. Message history
  remains scrollable and the input is bounded. Floating scrollbars remain.
- AI replies render safe basic Markdown: bold, italics, headings, lists, inline
  code, fenced code blocks, quotes, and safe links. React text rendering does not
  execute raw HTML; unsafe URL schemes are not linked. Copy retains source text.
- Connection tests now prefer discovered lightweight stable Flash models, while
  honoring explicit candidates and existing verified selections. Up to 3 Gemini
  and 2 Groq checks; no retry sweep for authentication/quota/network/timeout errors.
  Recently discovered catalogues are reused for 2 minutes, but verifying a model
  still sends a real generation request. Key changes clear the cached catalogue.
- Verification provider requests are capped at 8 seconds, client checks at 12
  seconds including transport, and the overall workflow at 30 seconds. Test output
  is capped at 128 tokens for Gemini (Groq retains 1024 for reasoning-model
  compatibility); normal chat retains 4096 tokens and its existing timeout.
  A timeout does not mean an invalid key and does not erase prior successful proof.


## Linked source library and spacious Assistant (latest)
- My documents owns the ordered import tools: Document, Paste text, YouTube,
  Voice note, Record, and Drive link. Review extracted text, adjust organization,
  and explicitly Save source before Study with AI. Original previews and text
  downloads remain available. Drive references require user-supplied source text;
  this does not grant private Drive access or invent a transcript.
- The Assistant has a full-width workspace with compact icon-labelled Source,
  Model, Style, and Library controls. Review links directly to the selected source;
  Back to chat restores its conversation. Chat, Notes, Podcast, and Quiz share
  the selected verified model. Source content remains the grounding context.
- Chat fits the available viewport, with internally scrollable messages and a
  bounded composer. Expand has been removed; the spacious inline view is standard. Unsent general/source drafts survive
  library navigation within the browser session. Documents persist locally in
  IndexedDB; no hosted database or permanent deployment has been added.
- Read aloud slides open immediately beneath its answer, not beneath the input.
  Speech is explicit-click only. Reader ownership guards prevent closing an old
  reader from stopping a newer one; reduced-motion preferences are respected.
- Hover mode keeps its 100ms dwell but requires genuine mouse movement. Merely
  rendering a new link under a stationary pointer cannot navigate or activate it.
  Generation, importing, recording, saving, deletion, and playback remain click-only.
- QA used controlled provider fixtures and simulated audio, not a private API key.
  Source imports, persistence, model selection across all four tools, draft return,
  inline speech ownership, hover On/Off, seven light/dark themes, mobile widths,
  reduced motion, and native fake-device recording were checked.


## Latest Assistant rail and dashboard behavior
- Source, Model, and Style are vertically stacked in a compact side panel with
  theme-aware icon and focus/hover animations. Chat, Notes, Podcast, and Quiz
  occupy the top row. Phones use a narrow vertical icon rail with one selector
  popover at a time; Escape or tapping outside closes it.
- The welcome message and suggested prompts stay inside the chat message viewport
  above the composer. The empty-chat input no longer jumps above the welcome text.
  No Expand/Restore action, modal, or background focus lock remains in Assistant.
- Dashboard layout, cards, styling, and section order are unchanged. Continue
  learning opens the exact saved source in Assistant (or its review editor if it
  has no source text). Recommended mistakes link to the exact notebook entry;
  mastered entries are excluded. Add material and the four statistic links retain
  their existing destinations.
- Dashboard document bars use recorded quiz accuracy, not fixed sample percentages.
  The progress area uses cumulative recorded accuracy. Activity points remain two
  per completed attempt without the former artificial cap; concepts count distinct
  topics in attempted assessments and mastered mistakes. Local learning/document
  events and browser focus/storage changes refresh dashboard data.

### Compact composer and welcome exit (latest)
The visible General chat/Source attached caption and permanent keyboard/voice
helper line have been removed from the composer. The placeholder is Ask anything…;
keyboard guidance stays screen-reader accessible, and the microphone tooltip and
accessible description explain Groq transcription, auto-send, and the 60s limit.
The welcome stays while drafting, then fades out over220ms after the first message
is committed. History appears after the exit, without changing overall chat height
or delaying the provider request. Saved chats do not redisplay it; clearing chat
restores it. Reduced motion skips the exit delay/animations.
The compact side controls now use larger13px labels,14px dropdown text and52px
minimum-height boxes. A slightly wider desktop rail keeps them readable; phones
retain the narrow icon rail with the larger selectors in popovers.

### Unified Assistant header and borderless inline composer (latest)
Chat/Notes/Podcast/Quiz now share the page-title row, separated from the title and
subtitle by a thin vertical rule. The existing Library link stays at the right.
The standard composer is one borderless surface: bounded text input on the left,
40px microphone and icon-only Send on the right. It is64px tall on desktop and60px
on phones, rather than a textarea followed by a second action row. Focus changes
its fill subtly; textarea borders/outlines are removed while action buttons retain
keyboard focus visibility. Enter/Shift+Enter, screen-reader help, voice disclosure,
and the welcome fade are preserved. During phone recording only, controls get the
space they need inside the same surface so Stop & send and Cancel remain usable.

### Softer Assistant surfaces and raised welcome (latest)
The heading now takes its natural width with a wider desktop minimum and extra
space after the one-line subtitle, Chat · revise · learn · practice. Its vertical
separator is a gentle fading accent instead of a hard rule. The horizontal header
rule is similarly softened; sidebar/provider dividers and resting selector
borders are removed. Selectors use theme-tinted fills, soft hover elevation, and
retain visible keyboard focus. The welcome and prompts are aligned near the top
of the message viewport rather than vertically centered. Compact input, first-send
fade, and all source/model/tool behaviors are unchanged.

## Glossy dropdown popups, borderless surfaces, and draft clearing (latest)
- GlassSelect replaces browser-owned select popups throughout Assistant, Settings,
  Documents, Assessments, Mistakes, reader controls, and font controls. Its floating
  theme-matched listbox has gloss/blur, selected checkmarks, keyboard arrows,
  Home/End, typeahead, Escape, outside dismissal, and viewport-aware placement.
  A hidden real select preserves names, FormData, disabled state, and required
  validation. Choosing options is explicit and never triggers AI generation.
- At the user's correction, Source/Model/Style closed button faces keep their
  prior quiet flat fill,10px radius,52px height, and original190px desktop width.
  Only their popup menus receive gloss; no sheen is applied to those faces.
- Decorative borders and hard focus outlines are invisible across the app;
  keyboard focus uses a soft palette glow. Checkbox/radio functionality remains.
  Functional photo-crop guides and OS forced-color accessibility cues are retained.
- The side-controls width follows the title group, aligning header and chat fading
  separators. Chat shifts right with that divider, while the welcome stays near top.
- Clear message appears left of the microphone only when a draft has characters.
  It clears only the unsent draft, persists that change, and returns input focus.
  Explicit-click only; the grid reserves its width so long text cannot overlap it.
- Chat/Notes/Podcast/Quiz share Settings'760ms curved hover wave and icon motion.
  Their center-out underline uses350ms eased motion with100ms hover-only delay;
  active/keyboard feedback has no added delay. Hover activation remains100ms and
  reduced-motion preferences disable the decorative animations.

## Compact floating scroll handle (latest)
The screenshot's tall scrollbar is replaced by a short floating handle, not a
navigation redesign. Both Assistant page and chat scroll areas use an invisible
18px hit target in a centered rail no taller than160px. The visible thumb stays
24–56px tall and3px wide, gently growing to5px near hover/keyboard focus/drag. It
appears on scroll or near-hover, fades200ms after800ms idle, and does not appear
merely because the pointer or text focus is elsewhere in the page. No rail fill
or gutter is shown. Native wheel/touch scrolling, dragging, keyboard/Home/End,
ARIA position, reduced motion, and forced colors remain supported. A shared
thumb geometry helper avoids press jumps or drag/indicator mismatch.

## Local admin testing and portable workspace (no hosted database)

On `/login`, **Continue as local admin** opens Bipin Rizal's test workspace with the fixed ID `bipin-rizal`. Display-name and avatar changes survive sign-out/re-entry on the same origin. This is a UI testing identity, **not real authentication or an authorization bypass**. All preview logins in the same browser origin use the same local study library; there is no account isolation.

**Settings → Workspace → Local admin workspace**:
1. Export a backup before leaving a preview address. The private ZIP contains original material bytes and extracted text, saved study conversations/notes/podcast scripts, assessments, attempts, mistakes, the local admin profile, palettes/preferences, and uploaded fonts.
2. On another address, choose Local admin, open the same settings section, and choose the ZIP.
3. Review the counts and click **Restore workspace**. Existing IDs are merged; collisions are replaced by the backup. Unrelated records stay. Profile/preferences restore and the page reloads. Keep another backup before replacing newer same-ID items.

By default, ZIP backups exclude AI configuration, provider keys, passwords, and sessionStorage/unsent drafts. The optional **Include API keys** choice exports an encrypted `.qzal` file with allowlisted provider keys and model settings; see the section below. Plain ZIP backups are not encrypted; store them privately. This is explicit transfer, not automatic syncing, publishing, or shared student access. It cannot recover storage from an old address that is no longer accessible. Browser storage may be cleared/evicted; the ZIP is the portable copy.

Limits: 25 MB per material; 250 MB total uncompressed backup; 500 materials, 1,000 study sessions, 12 fonts (10 MB each). Import validates manifest/record shapes, supported format/version, original attachments and declared ZIP sizes before writing. Failed writes attempt to roll back the prior local workspace and report recovery failure if browser storage prevents that. Close other workspace tabs during restore. Finish active edits/generations before export; unsaved work is not included.

For production, disable these test controls with `VITE_LOCAL_ADMIN=false` **and replace the prototype authentication** with real server authentication, admin authorization and private shared storage. The environment flag only hides testing entry/tools; it does not secure client-side roles or the existing demo login. This flag defaults on for this prototype.

### Word and PowerPoint study materials

Document imports accept PDF, DOCX, PPTX, images, TXT and Markdown. DOCX paragraphs/tables and PPTX slide text/speaker notes are extracted locally; original files remain in IndexedDB. Slide ordering is numeric. External Office resources/macros are not executed. Legacy `.doc` and `.ppt` should be saved as `.docx`, `.pptx`, or PDF first. Office previews use extracted text, not a full-fidelity slide renderer. Text embedded solely in slide images/charts is not automatically recognized: paste the missing content or import image/PDF for OCR. Review extraction before Study with AI. AI source prompts currently send at most the first 24,000 characters; this is not full-document retrieval for long files.

### Signed manual color adjustments

Each channel starts at zero in the center with a −100…+100 range. Negative reduces matching base-palette hue toward a luminance-preserving neutral; positive retains the previous additive mixer. Zero restores exact base tokens. Existing positive-only saved values keep their numerical meaning; signed values persist across reloads and backups. A neutral or unrelated hue may change very little when its absent channel is reduced. Text/button contrast correction still applies. No separate saturation control was added.


## Optional API keys in the same export/restore workflow

In **Settings → Workspace**, enable **Include API keys · encrypted backup**, enter and confirm a strong passphrase of at least 12 characters, then use the existing **Export backup** button. The entire workspace archive — original files, metadata, profile, study history and allowlisted AI configuration — is encrypted locally into a `.qzal` file. Export without this option remains the existing `.zip` format and excludes provider configuration. At least one configured provider key is required for a key-inclusive backup. No plaintext fallback is allowed on encryption failure.

Use the same **Choose backup** button for ZIP or QZAL. Encrypted files prompt for **Unlock passphrase**. Unlocking decrypts/validates the file in memory and shows the existing restore confirmation; it does not write keys or materials. **Restore workspace** imports both and reloads the page. Imported AI configuration replaces the current session's provider keys/model settings; ordinary ZIP imports leave the current session's AI configuration unchanged. API keys still live in `sessionStorage`, not `localStorage`, and may need another restore after that browser session ends. A restore preserves saved model selections/verification timestamps but does not perform a fresh provider test or guarantee the provider/model is still available. Test the connection if necessary. Export/restore/unlock never calls a provider.

Encryption envelope version 1: binary magic `QZALENC1`, random 16-byte salt, random 12-byte IV, PBKDF2-HMAC-SHA256 with 600,000 iterations, and non-extractable AES-256-GCM with a 128-bit authentication tag. The fixed 36-byte header is authenticated as additional data. HTTPS or localhost Web Crypto is required. Wrong passwords, damaged ciphertext and altered authenticated headers fail before archive inspection or any writes. Passphrase fields clear after export/unlock attempts, cancellation or leaving the settings component; passphrases are never stored in the backup, browser storage, logs or sent to a server. This does not promise secure memory erasure in JavaScript.

Keep the passphrase separately from the file. There is **no password recovery**. Encryption protects the exported file while locked; it does not turn the local-admin prototype into secure authentication, protect keys from malicious same-origin scripts after unlocking, or provide automatic cross-origin sync. Use only trusted backup files, keep them private, and restore intentionally. Existing unencrypted ZIP backups remain compatible; a plaintext manifest containing AI configuration is rejected. Restore failures also attempt to roll back the prior session AI configuration alongside local records/preferences.

## Compact API settings, conversation history and live read-aloud

API settings now use an inline section heading rather than the wide explanatory gutter. Gemini and Groq sit side by side on wide screens, then stack responsively. Eye/clear icons have explicit accessible labels; default selection, model selection and provider tests remain explicit click/keyboard actions. Optional catalogue checks and Groq transcription settings live under **Model options**. The tall default-provider stripe is gone; checks retain the quota/paid-account warning as a tooltip and inside candidate options. No testing algorithm, provider fallback policy or authentication behavior changed.

The composer keeps a single rounded focus glow; its textarea stays transparent without a second rectangular focus background. **Clear chat** no longer uses a browser confirmation: it first archives the current conversation locally, dissolves the messages with a short blur/fade, then clears only the active messages. **Undo** reopens that archive. Reduced-motion users get an immediate transition. Failed archive/save attempts keep the current conversation visible. Existing notes and podcast scripts are not deleted by clearing messages.

**History** beside Library opens a searchable local history browser with All chats / This source filters. Reopening a saved conversation archives any different active conversation before replacing its messages, returns to its original document when present, and preserves that document's saved notes/script. If the source is gone, it can reopen as general chat; no deleted source text is invented. Identical archived messages for the same source are deduplicated. Permanent history deletion uses an inline confirmation, not a browser popup. This is local history, not server account history or sync. Clear/new blank conversations are saved when cleared or replaced by a history selection; the active conversation still persists in the original study-session database. History is stored separately in `qzal-chat-history/conversations` with up to 500 archives.

Both plain ZIP and encrypted QZAL workspace backups now carry `histories` alongside study sessions. Older version-1 backups without that field remain supported. Restoration validates history records and merges IDs while retaining unrelated items. The existing privacy action that clears study sessions also clears archived chat history.

Read-aloud speed and voice selectors stay enabled while playing/paused. Rates: 0.8×, 1×, 1.2×, 1.3×, 1.4×, 1.5×, 1.75×, 2×. Browser speech cannot reliably mutate the current utterance: changes cancel/requeue its remaining text at the latest reported word boundary. If the browser/voice reports no boundary events, only the current short passage (up to about 210 characters) may repeat. Changing speed while paused does not start audio; Resume continues with the new setting. **Stop** is now visibly labelled, ends playback and resets position to the beginning; it is not a checkbox. Instance ownership and generation/lease guards prevent canceled or superseded chunks from starting again. Speech is still browser playback, not a downloadable audio file or a provider TTS feature.

Math display uses KaTeX with `trust:false`, bounded expansion/size and safe unsupported-expression fallbacks. Inline `$…$` / `\(…\)` and display `$$…$$` / `\[…\]` render as formulas. Escaped dollar signs render as currency, including cleanup for the demonstrated double-escaped currency artifact. Fenced/inline code stays untouched. Provider HTML is not executed; unsafe math link/HTML commands are disabled. Copies retain the original text rather than serializing rendered HTML.

Validated with isolated dummy provider keys/responses and simulated browser speech: seven provider-layout widths; hover does not reveal/clear keys or trigger testing; connection/candidate callbacks; live/paused speed changes; message fade/Undo; history search/reopen/delete/reload; cross-source grounding and preservation; failed clear recovery; plain-history and encrypted key backup portability; privacy clearing; formula/currency rendering and injection checks. Real user API keys and physical microphone/audio playback were not accessed for QA.

## Favorites, compact reader and history names

**Favorites** sits directly after Quiz. Star an assistant answer, an entire conversation, notes, or a recap to keep an independent local snapshot. Removing/clearing the original conversation does not remove its favorites. Saved chat snapshots can be reopened through the same source-aware restoration path as History. Favorites provides search, selection, explicit removal and browser read-aloud without any audio-generation API call. Both normal ZIP and encrypted QZAL backups carry an optional `favorites` field (maximum 500); older v1 backups remain compatible. The bulk privacy action for study sessions also clears Favorites. This is IndexedDB persistence in the current browser/origin, not guaranteed forever storage or cloud synchronization: export backups before changing host or clearing browser storage.

The reader now has icon-only play/pause/resume, stop and close controls, a text-position scrubber, an always-available speed selector, optional favorite star, and an expandable voice selector. Text progress is approximate and depends on browser word-boundary events; it is not an audio-duration measurement. Scrubbing while paused remains silent; Resume uses the chosen position. No paid provider speech generation, audio encoding or MP3 download was added. Favorites retain text to speak again, not an audio recording; available voices may change by browser/device. The old non-downloadable-audio paragraph has been removed from the UI.

History rows have adjacent pencil and trash icons. Pencil opens a bounded inline name editor: Enter/Save commits; Escape/Cancel discards; empty names cannot be saved. Names are saved on the archived record, searchable, and preserved by both backup formats. Renaming does not alter conversation text, source selection, ordering, or provider prompts.

Q-Zal AI's normal chat/study requests include application identity context on client and server: **Bipin Rizal created/authored/developed Q-Zal AI**. This is system context, not model-weight retraining. It distinguishes the app creator from Google (Gemini foundation models) and Groq (inference provider for third-party models). Connection tests are unchanged. Model replies are still probabilistic and application context does not authenticate who is currently using the app.

QA uses isolated dummy keys, mocked provider responses and simulated browser speech. Real keys, provider billing and physical sound output are not exercised.

### Full-width workspace backup layout

The local-admin backup panel spans both columns of the Workspace settings grid rather than occupying the narrow section-label column. On wide screens, explanatory content and transfer controls sit side by side, with Export/Choose actions in a horizontal row. Smaller screens stack content without horizontal overflow. Encryption, explicit restore confirmation, import validation, and session-only key handling are unchanged. Checked at 320, 390, 510, 768, 1100, and 1440px, including encryption fields and export/restore regressions.
