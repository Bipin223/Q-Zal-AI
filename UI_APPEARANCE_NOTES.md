# Workspace UI and appearance updates

## Shared interface cleanup
- Consistent workspace typography, form fonts, spacing, and heading scale.
- Borderless shared notification/theme controls and clickable profile avatar.
- Notification popover with an honest local-preview empty state; no live notification backend.
- Separator-led Settings and Assistant layouts.
- Settings provider component moved to module scope to prevent API-key input remounts.
- Existing cropper and browser-local data retained.

## Appearance
- Settings > Appearance contains Default, Caffeine, Tokyo Night, AMOLED, Breeze, and Yellow Whiskey.
- All presets include a light and dark palette, with no layout or typography changes.
- Browser-local persistence uses qzal-color-theme for the palette and the existing qzal-theme for the mode.
- Early index.html initialization prevents the wrong palette appearing at first paint.
- Shared state synchronizes all theme toggles and other browser tabs.
- Mode changes reveal the new page in a 900ms circle from the clicked button's centre, using the View Transition API.
- Reduced-motion users and browsers without View Transition support receive a normal mode change.
- Rapid toggles are locked during the reveal.

## Implementation locations
- src/lib/appearance.js: preset metadata, persisted shared store, and circular reveal.
- src/components/AppearanceSettings.jsx: native keyboard-accessible radio selection.
- src/components/ThemeToggle.jsx: synchronized sun/moon control.
- src/appearance.css: preset tokens, legacy-color overrides, and transition layers.
- src/workspace.css: shared workspace typography/layout refinements.
- index.html: pre-render appearance initialization.

## Palette references
Caffeine is a warm-brown Q-Zal adaptation inspired by tweakcn's Caffeine preset:
https://github.com/jnsahaj/tweakcn/blob/main/utils/theme-presets.ts
Tokyo Night is adapted from its original editor palette:
https://github.com/tokyo-night/tokyo-night-vscode-theme
Breeze and Yellow Whiskey are custom Q-Zal palettes; AMOLED uses a monochrome palette.

## Verification
- 252 workspace checks: six presets x two modes x seven routes x three viewport widths.
- No runtime errors or horizontal overflow in these checks.
- Verified selection persistence across navigation/reload, synchronized controls, reduced motion, unsupported-browser fallback, and keyboard radio navigation.
- Verified circular animation origin and duration, plus visual light/dark and mobile previews.
- Verified crop save, top-bar avatar display, and removal after the shared UI changes.
- Production build passes; existing large-JavaScript-chunk warning remains.

## Existing limitations
Authentication, profiles, documents, and learning records remain prototype/browser-local systems.
Notifications are not connected to a live service. Themes are saved per browser, not cloud-synced user preferences.

## Circular transition smoothing
- Gentler acceleration/deceleration instead of the previous abrupt ease-out.
- Explicit first-frame mask prevents a complete new-theme snapshot flashing before the reveal starts.
- Disabled the browser’s default root-group animation and cross-fade; normalized image-pair isolation.
- Temporary clip-path layer hint is limited to the transition lifetime.
- Mode preference writes are deferred until after the reveal rather than executed during snapshot capture.
- Local headless desktop frame measurements showed fewer slow frames on repeat toggles; performance still depends on the user's browser and graphics hardware.
- References: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using and https://web.dev/articles/animations-guide

## Repeat-toggle lifecycle fix
The earlier easing update did not release the WAAPI effect with fill: both. After
completion, that effect remained attached to the root's generated new-view
pseudo-element. Direct snapshot inspection showed the first toggle starting at
circle(0px), but subsequent toggles starting fully revealed (1694px in the test
viewport) before the new animation restarted.

The reveal is now explicitly canceled after the transition overlay finishes.
Any finished stale reveal effect is also canceled before the next snapshot,
including effects left by an older hot-reloaded version. This fixes the repeat
flash rather than merely slowing the easing curve.

Verified 48 switches across six palettes on desktop and mobile: every initial
mask was circle(0px), no reveal effects remained after completion, and no runtime
errors occurred. Separate repeated-toggle timing checks distinguish native
snapshot-capture overhead from stalls during the running animation; browser and
hardware differences can still affect frame timing.
Reference: https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel

## Manual palettes, profile menu and local fonts
- Appearance supports Presets or Manual. Six compact, Android-inspired wavy
  native range controls tint surfaces gently and strengthen accents dynamically.
  Base palette, manual draft and light/dark mode remain independent and local.
  Mixing is contrast-adjusted; saves are debounced rather than blocking drag frames.
- Yellow Whiskey now uses barely-tinted light surfaces and neutral charcoal dark
  surfaces. Marketing CTA and auth panels no longer have large saturated gold fills.
- Avatar opens a small anchored, theme-aware menu with user information. Settings
  and Log out are in a two-column icon grid. Outside click, Escape and arrow keys
  work; only selecting Settings navigates there. Logout keeps its confirmation flow.
- Fonts section preserves Poppins or accepts one local .ttf/.otf, up to 10 MB.
  Font bytes are validated and loaded with FontFace, then stored in a dedicated
  IndexedDB database. Selection is saved locally; no font file is uploaded to a
  server. Replace, default selection, removal, preview and inline errors included.
  Browser storage clearing removes the font. Fonts are not synced between devices.
- QA: 456 manual palette/mode combinations passed contrast checks; 42 route and
  viewport checks passed. Grid menus verified at 1440px and 390px in both modes.
  TTF and OTF upload, reload persistence, default restore, invalid file rejection
  and removal passed without page errors. Light/dark font section screenshots
  inspected on desktop/mobile. Production build passes (existing bundle-size warning).

## API diagnostics and single scrollbar repair
- Previously all provider failures (including missing keys) became HTTP 502.
  The public Cloudflare preview substituted an HTML bad-gateway page for that
  origin status. Unconditional client JSON parsing then raised Unexpected token <.
- Shared server adapter now preserves actionable 400/401/403/404/429 errors,
  handles provider timeouts and unreadable responses, and never echoes upstream
  credential-bearing error text. Gemini keys use headers instead of query strings.
- Client checks malformed/non-JSON responses and explains missing deployment API
  vs gateway errors. Connection test is disabled in flight; editing a key/model
  resets status and invalidates outdated results. Both dev and built preview have
  the API middleware; production serverless function uses the same adapter.
- Font picker now uses actual hidden attribute. Visually hidden accessibility
  labels no longer inherit oversized input dimensions or escape shell clipping.
  Workspace has one scroll container; marketing document scrolling is untouched.
- QA: actual deliberately invalid Gemini/Groq keys return 401 JSON. Public tunnel
  missing key returns 400 JSON, invalid Groq key returns 401 JSON. Success/provider
  quota/model/permission error paths covered with mocked responses. User's real
  private key was not read or tested. Built preview endpoint confirmed 400 JSON.
  Eight sidebar/viewport checks (390/768/1440/1810px) have no outer/horizontal
  scrollbars and one inner content scroller. 42 route checks and 456 palette
  contrast cases pass; font persistence/removal passes. Build passes.

## Wider manual color intensity
Manual color channels now use vivid source colors and a progressive intensity
curve. Low values remain fine-grained soft tints; middle values are visibly
colored; 100% produces rich backgrounds, surfaces and accents. Dark mode uses a
deep saturated target so increasing intensity does not turn it into light mode.
Control boundaries and text contrast are adjusted against all three surfaces.
Zero restores the exact base palette. Preset palettes, including subtle Yellow
Whiskey, are unchanged. Existing saved percentages are preserved and their
palettes recomputed/saved using the updated range.
QA: Blue 0/15/50/100 produced distinct progressively colored backgrounds;
maximum persisted identically on reload. Light/dark desktop/mobile screenshots
inspected. 456 contrast combinations and 42 route/layout checks passed with no
runtime errors; production build passes.

## Restore the original quiet border styling
Supersedes the forced border-contrast adjustment above: decorative borders and
separators must not be darkened to text/control contrast. Manual color mixing now
keeps the base theme's faint edges, blending them toward the colored surfaces at
higher intensity. No new outlines or separator widths are added. Keyboard focus
indicators remain; text contrast protection and the full vivid color range remain.
At 11% red, default border stays near its original #e8e9f3 rather than becoming a
dark gray line. At maximum tint, edges blend quietly into the chosen palette.
Verified before/11%/100% snapshots, saved palette restoration, dark mobile,
456 contrast cases and 42 route/layout checks; production build passes.

## Minimal integrated study workspace
Compact source toolbar, recent material/sidebar, shared source summary and
Chat / Notes / Podcast / Quiz / Source tabs replace the older assistant layout.
No large import-card grid or new high-contrast outlines. On phones import
buttons use a compact three-column grid; source and response-style fields align.
Shared single content scroller, themes, custom fonts and circular transitions
remain intact. Import dialogs are native modal dialogs with focus management.
Recording is explicitly started/stopped; tracks are released. Transcript text
is reviewed before saving. Failed caption imports allow manual pasting.

QA: actual PDF text extraction, source isolation, notes/chat persistence, library
integration, quiz scoring/save and invalid-quiz rejection passed. AI generation,
Whisper success and caption parsing tested with controlled responses; real Groq
invalid-key audio request returned 401 JSON. Recorder tested with Chromium fake
microphone; permission denial tested. No user private key/audio was inspected.
Desktop/tablet/mobile light/dark screenshots inspected, including all tools and
recorder modal. Six workspace layouts had no outer/horizontal overflow. 456
palette contrast cases and 42 route/layout regressions passed. Request cancel,
keyboard tabs, privacy clearing passed. Production build passes, retaining the
existing bundle-size warning. Browser read-aloud availability varies by device.

## Dynamic model selection
Settings now loads models for the supplied provider/key instead of static select
options. Disabled placeholders explain the initial state. Counts, connection
verification, refresh, and separate Groq transcription selection stay within the
existing separator-led layout. No new model-selection cards or harsh borders.
Chat, Notes, Podcast, Quiz and legacy Assessments share the discovered selected
chat model. Voice note/Recorder share the discovered transcription model.
QA: Gemini pagination/capabilities, Groq task filtering, unknown new model IDs,
key replacement/clearing, session persistence, provider switching, stale fetch
races, rejected model removal, dynamic audio request model and chat request model
passed using controlled catalogue/generation responses. Public invalid Groq
key model discovery returns JSON 401. User's private key was not inspected.
Full source-to-study regression passes with discovered-model fixtures; no page
errors or horizontal/outer scrollbars at 1440/768/390px in both modes. Model
settings screenshots inspected in light/dark desktop/mobile. Build passes.

## Theme-led interactions
- `src/interactions.css` provides in-place sidebar icon/rounded-shape morphing, popup entrance/hover tinting, and profile/notification trigger feedback. Popup opening remains explicit click/keyboard, not hover, so touch behavior and dismissal stay consistent.
- Dashboard metrics are real Router links: mastery → Mastery; activity and quiz accuracy → Assessments; concepts reviewed → Mistake notebook. Destination hints are visible and links are keyboard-accessible.
- Dashboard card fills mix the active surface-2 and muted tokens for a soft neutral theme tint (Caffeine warm greige). Two transformed curved layers create a brief wave on hover/focus, not an infinite animation. No extra card borders or global border contrast changes.
- Reduced-motion users receive immediate color feedback without waves, scaling or icon motion.
- Build and local Chromium checks passed: four routes, keyboard card activation, popup actions/Escape, mobile/collapsed navigation, Caffeine light/dark at 1440/390, horizontal overflow and reduced motion. No page errors. QA: `/data/qzal-interactions-qa`.
