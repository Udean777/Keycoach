# Design System: Keycoach ("Tactile Keycap Dojo")

Canonical visual, interaction, and gamification specification for **Keycoach**, a local-first 10-finger touch-typing web application built with SvelteKit 5, Tailwind CSS 4, and shadcn-svelte.

Every route, component, and token update references this document as the single source of truth. Extend or amend this specification when the product evolves rather than inventing one-off styles per page.

---

## 1. Design Read & Liveliness Dials

> **Design Read:** Gamified 10-finger touch-typing web app (Keycoach) for beginner-to-intermediate typists across 5 languages (`en`, `id`, `es`, `de`, `ru`) and 8 keyboard layouts (`qwerty`, `dvorak`, `colemak`, `azerty`, `qwertz`, `workman`, `qwerty-es`, `jcuken`), styled as a **Tactile Keycap Dojo** (mechanical hardware craft + competence-driven gamification), dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.

| Dial | Setting | Behavioral Meaning in Keycoach |
| :--- | :--- | :--- |
| **ENERGY** | `2` (Balanced-Playful) | Warm, physical, and encouraging like a well-crafted mechanical keyboard hobby tool. Neither sterile SaaS minimalism nor loud neon arcade clutter. |
| **RHYTHM** | `2` (Consistent with Deliberate Breaks) | App workspaces stay predictable for muscle memory; marketing sections vary composition purposefully instead of repeating centered titles with identical card grids. |
| **MOTION** | `2` (Purposeful Tactile Micro-interactions) | Motion communicates physical key depression, caret progression, focus dimming, and earned star reveals. Zero infinite idle loops. |

### Five Liveliness Levers

1. **One Focal Point per Screen:** Every route commits to a single primary task (`/` = live mini-drill + continue stage CTA; `/lessons` = next unlocked stage node; `/lessons/[id]` = active typing line; `/review` = weakest due SRS key; `/freestyle` = open typing canvas; `/settings` = configuration controls).
2. **Hierarchical Contrast:** Interactive controls carry physical 3D keycap thickness (bottom stem); non-interactive containers, navigation bars, and informational panels sit flat on the chassis surface.
3. **Whitespace as Structure:** The typing viewport maintains generous vertical and horizontal breathing room (minimum `48px` vertical clearance on desktop) so peripheral vision stays calm during high-WPM runs.
4. **One Deliberate Accent:** **Escape-Key Signal Amber** appears strictly at key moments (primary CTA keycap, active homing caret, active stage marker, earned star burst, and active streak indicator). It is never spread across borders, secondary links, and decorative icons simultaneously.
5. **Identity Motif (The Homing Bar):** Inspired by the tactile ridge molded onto physical `F` and `J` keycaps that anchors 10-finger placement without looking down, a rounded `16px x 2.5px` bar serves as Keycoach's recurring visual signature:
   - Active destination marker in desktop and mobile navigation (survives icon-only states),
   - Active character underline caret in the typing stage,
   - Stage mastery progress anchor on curriculum tiles.

### Anti-Clone Boundary

Keycoach takes behavioral and engineering inspiration from industry benchmarks without copying any single product's visual identity:
- Not a **Duolingo** clone (no cartoon mascot, no heavy comic outlines, no 6-color candy palette).
- Not a **Monkeytype** clone (keeps structured 13-stage curriculum, animated 10-finger hand poses, and SRS scaffolding).
- Not generic **AI SaaS** (no blue-purple gradients, no glassmorphism blur stack, no glowing buttons, no dot-grid wallpaper, no invented metrics).

---

## 2. Color System

### Palette Rules

- **Strict Cap:** Maximum **2 functional core colors** (`Mastery Pine`, `Error Vermilion`) + **1 deliberate accent** (`Escape-Key Signal Amber`) layered over a neutral hardware chassis base (`Warm PBT Ivory` in Light mode, `Anodized Graphite` in Dark mode).
- **Theme Policy:** Both Light and Dark modes are first-class themes controlled via `mode-watcher` and `ThemeToggle.svelte`. Default follows OS preference (`prefers-color-scheme`), with user override persisted locally.
- **Color Space:** Canonical tokens are authored in **OKLCH** for perceptual luminance stability across Light and Dark modes, paired with exact sRGB HEX equivalents.
- **WCAG 2.1 AA Verification:** Every text pair meets or exceeds `4.5:1` contrast; every interactive border and focus ring meets or exceeds `3.0:1`.

### 2.1 Light Mode: "Warm PBT Ivory"

| Token | HEX | Exact OKLCH | Verified Contrast (WCAG 2.1) | Purpose (One-Line Reason) |
| :--- | :--- | :--- | :--- | :--- |
| `--bg` | `#F6F3EC` | `oklch(96.45% 0.0098 87.5)` | Page canvas | Warm matte PBT ivory reduces eye strain versus harsh `#FFFFFF` during 15+ minute sessions. |
| `--surface` | `#EDE8DC` | `oklch(93.16% 0.0169 88.0)` | Recessed plate | Represents the recessed keyboard switch plate so elevated keycaps separate cleanly without blur shadows. |
| `--surface-elevated` | `#FFFDF8` | `oklch(99.42% 0.0069 88.6)` | Keycap & typing card | Highest-luminance surface reserved for the typing stage, virtual keycaps, and active stage tiles. |
| `--border-subtle` | `#D5CEC0` | `oklch(85.32% 0.0206 84.6)` | Hairline divider | Quiet structural seam for non-interactive dividers and locked slots. |
| `--border-control` | `#8A8375` | `oklch(61.21% 0.0222 84.6)` | `3.39:1` on `--bg` | Meets WCAG non-text `3:1` boundary contrast for buttons, inputs, and virtual keys. |
| `--ink` | `#1D1C1A` | `oklch(22.68% 0.0041 84.6)` | `15.37:1` on `--bg`, `16.75:1` on `--surface-elevated` | Crisp warm charcoal modeled after dye-sublimated keycap legends. |
| `--ink-muted` | `#57534A` | `oklch(44.32% 0.0153 86.9)` | `6.91:1` on `--bg`, `6.27:1` on `--surface` | Secondary metadata and untyped upcoming text remain comfortably above AA. |
| `--core-mastery` | `#166D40` | `oklch(47.36% 0.1076 155.1)` | `5.75:1` on `--bg`, `6.27:1` with `#FFFDF8` text | Preserves Keycoach's green heritage while fixing previous AA contrast failures. |
| `--core-mastery-stem` | `#0E4C2C` | `oklch(36.95% 0.0823 155.4)` | 3D lip | Hard-edged bottom stem for mastery keycaps and completed stage tiles. |
| `--core-mastery-soft` | `#E3F2EA` | `oklch(94.78% 0.0191 162.9)` | `5.51:1` with `--core-mastery`, `14.72:1` with `--ink` | Calm highlight surface for mastered keys and passed accuracy indicators. |
| `--core-error` | `#BE331B` | `oklch(53.24% 0.1795 32.2)` | `5.15:1` on `--bg`, `5.62:1` with `#FFFDF8` text | High-clarity vermilion for mistyped characters and overdue SRS alerts. |
| `--core-error-stem` | `#8D2311` | `oklch(42.69% 0.1444 32.1)` | 3D lip | Bottom stem for destructive actions (e.g., reset progress in `/settings`). |
| `--core-error-soft` | `#FCEAE6` | `oklch(95.03% 0.0204 32.5)` | `4.91:1` with `--core-error`, `14.64:1` with `--ink` | Soft tint behind mistyped characters paired with an error underline. |
| `--signal` | `#F2A116` | `oklch(77.07% 0.1607 72.3)` | `8.02:1` with `--ink` (`#1D1C1A`) | Single Escape-key amber accent for primary CTAs, active caret, and earned stars (named `--signal` to avoid colliding with shadcn-svelte's subtle `--accent` hover surface). |
| `--signal-stem` | `#B87300` | `oklch(61.52% 0.1343 68.7)` | 3D lip | Bottom stem for primary CTA keycaps. |
| `--signal-text` | `#A85200` | `oklch(53.53% 0.1360 52.9)` | `4.89:1` on `--bg`, `4.92:1` on `--signal-soft` | Darkened burnt-amber variant strictly for accent text and small icons on light surfaces. |
| `--signal-soft` | `#FDF3DF` | `oklch(96.67% 0.0284 84.6)` | `15.46:1` with `--ink` | Subtle tint for active stage callouts and combo milestones. |
| `--focus-ring` | `#005E96` | `oklch(46.56% 0.1171 245.0)` | `6.23:1` on `--bg` | Distinct cobalt keyboard focus outline separated from mastery and error hues. |

### 2.2 Dark Mode: "Anodized Graphite Desk"

| Token | HEX | Exact OKLCH | Verified Contrast (WCAG 2.1) | Purpose (One-Line Reason) |
| :--- | :--- | :--- | :--- | :--- |
| `--bg` | `#17171A` | `oklch(20.59% 0.0059 285.9)` | Page canvas | Matte anodized graphite prevents bright-on-pure-black halation during long typing sessions. |
| `--surface` | `#212126` | `oklch(24.99% 0.0094 285.7)` | Recessed plate | Separates keyboard plate and secondary panels without blurred glass layers. |
| `--surface-elevated` | `#2B2B32` | `oklch(29.19% 0.0126 285.6)` | Keycap & typing card | Elevates virtual keycaps and the active typing card cleanly above the chassis. |
| `--border-subtle` | `#3D3D47` | `oklch(36.39% 0.0171 285.5)` | Hairline divider | Clean edge seam for structural separators. |
| `--border-control` | `#6E6D7A` | `oklch(54.01% 0.0201 289.2)` | `3.52:1` on `--bg` | Ensures virtual keys and controls stay clearly delineated on low-brightness monitors. |
| `--ink` | `#F2EFE9` | `oklch(95.28% 0.0086 84.6)` | `15.59:1` on `--bg`, `12.25:1` on `--surface-elevated` | Warm off-white legends preserve crisp readability without stark glare. |
| `--ink-muted` | `#A8A399` | `oklch(71.68% 0.0154 84.6)` | `7.12:1` on `--bg`, `5.60:1` on `--surface-elevated` | Upcoming untyped characters and labels remain clearly legible in dim environments. |
| `--core-mastery` | `#4FD18B` | `oklch(77.12% 0.1529 156.2)` | `9.22:1` on `--bg`, `9.35:1` with `#121714` text | Bright balanced pine communicates correct keystrokes and completed stages instantly. |
| `--core-mastery-stem` | `#2A925B` | `oklch(58.73% 0.1263 155.6)` | 3D lip | Bottom stem for dark-mode mastery keycaps. |
| `--core-mastery-soft` | `#193326` | `oklch(29.56% 0.0403 160.8)` | `7.02:1` with `--core-mastery`, `11.86:1` with `--ink` | Dark-surface mastery highlight without harsh saturation bleed. |
| `--core-error` | `#F5745B` | `oklch(70.68% 0.1638 32.5)` | `6.42:1` on `--bg`, `6.42:1` with `#17171A` text | Warm vermilion-coral error cue avoids red-on-dark visual vibration. |
| `--core-error-stem` | `#B9442E` | `oklch(54.47% 0.1558 32.7)` | 3D lip | Bottom stem for destructive dark-mode buttons. |
| `--core-error-soft` | `#3A1F1B` | `oklch(27.43% 0.0431 29.2)` | `5.41:1` with `--core-error`, `13.15:1` with `--ink` | Dark tint behind error tokens paired with underline cue. |
| `--signal` | `#F5A623` | `oklch(78.37% 0.1587 73.0)` | `8.83:1` on `--bg` and with `#17171A` text | Signal amber stands out immediately as the single deliberate dark-mode accent. |
| `--signal-stem` | `#B57205` | `oklch(60.97% 0.1316 69.0)` | 3D lip | Bottom stem for primary CTA keycaps in Dark mode. |
| `--signal-text` | `#F5A623` | `oklch(78.37% 0.1587 73.0)` | `8.83:1` on `--bg`, `6.91:1` on `--signal-soft` | Reuses signal amber directly on dark backgrounds at AAA-level contrast. |
| `--signal-soft` | `#362A15` | `oklch(29.31% 0.0382 80.4)` | `12.21:1` with `--ink` | Low-glare highlight for active stage cards and milestones. |
| `--focus-ring` | `#F5A623` | `oklch(78.37% 0.1587 73.0)` | `8.83:1` on `--bg` | High-contrast instant keyboard focus ring in Dark mode. |

### 2.3 Scoped 10-Finger Learning Sub-Palette (`<Keyboard />` & `<HandGuide />` Only)

To honor the palette cap on general pages while preserving 10-finger ergonomics inside the virtual keyboard, finger zone colors are scoped strictly to keyboard learning overlays and reduced from 9 arbitrary rainbow hues to **4 mirrored left/right pairs + neutral thumb**, derived from the colorblind-safe **Okabe-Ito** palette:

| Finger Pair (Mirrored Left & Right) | Light Token (on `#FFFDF8`) | Dark Token (on `#2B2B32`) | Non-Color Cue (Accessibility) |
| :--- | :--- | :--- | :--- |
| **Pinky** (`left-pinky`, `right-pinky`) | `#B84C00` (`5.07:1`) | `#F28B50` (`5.74:1`) | Outer-corner micro-dot + finger label |
| **Ring** (`left-ring`, `right-ring`) | `#8F6000` (`5.38:1`) | `#F0B94D` (`7.86:1`) | Double short tick + hand overlay |
| **Middle** (`left-middle`, `right-middle`) | `#007355` (`5.76:1`) | `#4AC6A2` (`6.62:1`) | Center solid tick + hand overlay |
| **Index** (`left-index`, `right-index`) | `#005E96` (`6.79:1`) | `#66BCEB` (`6.66:1`) | Raised **Homing Bar** on `F` and `J` (or layout home index keys) |
| **Thumb** (`thumb` / Spacebar) | `#57534A` (`6.91:1`) | `#A8A399` (`5.60:1`) | Wide spacebar geometry |

Usage rule: On resting virtual keys, finger colors appear only as a `2.5px` bottom-edge legend stripe or when "Finger Zone Overlay" is toggled on. When a target key is active, its full keycap face highlights cleanly without stacking competing rainbow backgrounds across the entire page.

---

## 3. Typography System

### Font Stack & Multi-Script Coverage

Keycoach officially ships in **English (`en`), Indonesian (`id`), Spanish (`es`), German (`de`), and Russian (`ru`)**. Every font in the primary stack natively supports **Latin, Latin-Extended, and Cyrillic** on Google Fonts with zero mixed-font fallback glitches.

| Role | Font Family | Weights | Purpose (One-Line Reason) |
| :--- | :--- | :--- | :--- |
| **Display & UI Body** | `Onest` | `400`, `500`, `700`, `800` | Warm geometric-humanist shapes echo molded PBT keycaps, avoid AI default fonts, and cover all 5 supported scripts including Cyrillic. |
| **Typing Stage, Keycaps & Telemetry** | `IBM Plex Mono` | `400`, `500`, `600` | Rooted in the classic IBM Selectric typewriter, ships without misleading code ligatures (strict 1:1 character-to-keystroke mapping), differentiates `1/I/l` and `0/O`, and supports Cyrillic (`jcuken`). |
| **Optional Low-Vision Typing Font (`/settings`)** | `Atkinson Hyperlegible Mono` | `400`, `700` | Braille Institute typeface offered as an opt-in setting for Latin-script learners who want maximum character disambiguation (falls back to `IBM Plex Mono` for Cyrillic). |

### Type Scale & Rules

| Token | Value | Line Height | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `--text-display` | `clamp(2.25rem, 4.2vw + 0.75rem, 3.75rem)` | `1.06` | `-0.03em` | Home hero `<h1>` only (`Onest 800`). |
| `--text-h2` | `clamp(1.5rem, 2.4vw, 2.125rem)` | `1.15` | `-0.02em` | Page titles and section headings (`Onest 700`). |
| `--text-h3` | `1.125rem` (`18px`) | `1.3` | `-0.01em` | Zone headers, result panel titles (`Onest 700`). |
| `--text-body` | `1rem` (`16px`) | `1.6` | `0em` | Standard copy, descriptions, settings labels (`Onest 400/500`). |
| `--text-sm` | `0.875rem` (`14px`) | `1.5` | `0em` | Secondary labels, helper copy, keyboard hints (`Onest 500`). |
| `--text-xs` | `0.75rem` (`12px`) | `1.4` | `0.02em` | Compact telemetry labels, keycap sub-legends (`IBM Plex Mono 500`). Never smaller than `12px` for readable UI text. |
| `--text-typing` | `clamp(1.375rem, 2.2vw, 1.875rem)` | `1.75` | `0.02em` | Active typing stage text (`IBM Plex Mono 500`, max line width `52ch`). |
| `--text-telemetry` | `clamp(1.75rem, 3vw, 2.5rem)` | `1.0` | `-0.02em` | Live WPM, accuracy percentage, and result scores (`IBM Plex Mono 600` + `tabular-nums`). |

**Strict Typographic Prohibitions:**
- No giant monospace marketing headlines used purely for "developer/terminal" aesthetics.
- No tiny `10px-11px` uppercase eyebrow labels with wide tracking (`>= 0.1em`) and dimmed opacity.
- Every numeric metric (`WPM`, `Accuracy`, `Timer`, `Stars`, `Due Count`, `Streak`) enforces `font-variant-numeric: tabular-nums` to prevent horizontal jitter during live updates.

---

## 4. Spacing, Layout Rhythm & Responsive Breakpoints

### Spacing Scale (4px Base Unit)

| Token | Value | Typical Use |
| :--- | :--- | :--- |
| `--space-1` | `0.25rem` (`4px`) | Keycap grid gap, icon-to-label tight gap |
| `--space-2` | `0.5rem` (`8px`) | Inline badge padding, compact control spacing |
| `--space-3` | `0.75rem` (`12px`) | Button vertical padding, list row gaps |
| `--space-4` | `1rem` (`16px`) | Standard card padding on mobile, form field spacing |
| `--space-6` | `1.5rem` (`24px`) | Card internal padding on desktop, group spacing |
| `--space-8` | `2rem` (`32px`) | Column gutters, major workbench separation |
| `--space-12` | `3rem` (`48px`) | Typing viewport clearance, mobile section separation |
| `--space-18` | `4.5rem` (`72px`) | Marketing section rhythm separation on desktop |

### Breakpoints & Mobile Contract

- **Mobile (`< 640px`):** Single-column layout, zero horizontal overflow (`overflow-x: clip`), `16px` horizontal viewport padding, minimum `44px x 44px` tap targets on every button/nav item, accessible drawer/sheet menu closable via `Escape` with focus returned to the trigger. On typing routes (`/lessons/[id]`, `/review`, `/freestyle`), show a clear non-blocking note that 10-finger drills work best with a physical keyboard while keeping keycap preview and touch input functional.
- **Tablet (`640px - 1023px`):** Two-column stage grids; compact virtual keyboard scaled proportionally without clipping edge keys (`Tab`, `Shift`, `Enter`, `Backspace`).
- **Desktop (`>= 1024px`):** Marketing container max-width `1120px`; typing workbench container max-width `840px` centered vertically for natural sightlines.

---

## 5. Geometry, Elevation & Tactile Physics

### Border Radius Hierarchy (Anti-Uniform-Pill Rule)

Uniform `999px` pill styling on every element erases component distinction. Keycoach uses deliberate molded-plastic radii:

| Component Class | Token | Value | Reason |
| :--- | :--- | :--- | :--- |
| Status tags, keyboard shortcuts (`Tab`), progress tracks | `--radius-badge` | `6px` | Crisp hardware readout feel distinct from clickable buttons. |
| Buttons, virtual keycaps, text inputs, selects | `--radius-key` | `8px` | Mirrors physical sculpted PBT keycap corners. |
| Stage tiles, result panels, typing stage card, modals | `--radius-card` | `12px` | Frames grouped content gently without soft blob rounding. |
| Avatars or circular indicator dots (only when marking real state) | `--radius-full` | `9999px` | Reserved strictly for truly circular elements. |

### Elevation & Dose Caps

| Technique | Rule in Keycoach | Dose Cap |
| :--- | :--- | :--- |
| **Hard Tactile Stem (3D Lip)** | Applied ONLY to pressable surfaces: Primary CTA (`4px` stem), Secondary/Virtual Keycap (`3px` stem), Clickable Stage Tile (`3px` stem). | Pressable elements only; never on static text cards or headers. |
| **Soft Drop Shadow** | Used exclusively on transient floating overlays (`Select` popover, modal dialog, mobile drawer): `0 12px 28px -8px rgb(0 0 0 / 0.18)`. | Floating layers only. Zero ambient shadows on resting cards. |
| **Glassmorphism (`backdrop-filter`)** | **Not used (`0` elements).** Header uses solid `--bg` with a `1px solid var(--border-subtle)` bottom seam. | `0` elements. Matte hardware craft rejects frosted glass. |
| **Glow Shadows** | **Not used (`0` elements).** Attention uses high-contrast amber fill, Homing Bar, or solid `:focus-visible` ring. | `0` elements. |
| **Background Patterns / Grids** | **Not used.** Clean solid `--bg` and `--surface` planes keep character legibility spotless. | `0` patterns. |

### Tactile 3D Press Mechanics (60fps GPU-Composited)

Inspired by Duolingo's tactile push physics and Josh W. Comeau's 3D button architecture:
- **Resting state:** Keycap face sits at `translateY(0)` with a solid bottom stem (`box-shadow: 0 var(--stem-cta) 0 0 var(--stem-color)`).
- **Hover state (pointer devices only via `@media (hover: hover)`):** Lifts slightly (`translateY(-1px)`) with stem `+1px`, signaling readiness without causing sticky hover states on touchscreens.
- **Pressed / Physical Keydown state (`:active` or `.is-pressed`):** Depresses cleanly (`translateY(3px)`) while stem compresses to `1px` over `70ms` (`cubic-bezier(0.2, 0, 0, 1)`), synced with `playTick()` in `src/lib/engine/sound.ts`.
- **Disabled state:** Sits flat (`1px` stem), `opacity: 0.55`, `cursor: not-allowed`, no hover lift.

---

## 6. Iconography & Copywriting

### Icon System

- **Primary Library:** **`phosphor-svelte`** using `weight="bold"` for UI controls/navigation and `weight="duotone"` for empty-state anchors or stage-zone headers. Replacing thin-stroke default Lucide icons aligns icon stroke weight with tactile keycap borders.
- **Custom Keycoach SVGs:** Minimal geometric SVGs strictly for the **Homing Bar** mark, **3-Star mastery slots**, and the existing animated **10-finger hand overlay** (`KeyboardHands.svelte`).
- **Emoji Policy:** Zero decorative emoji in UI headings, buttons, badges, or bullet lists. Copy and purposeful icons carry all meaning.
- **Button Arrows:** Arrows are omitted by default. Use a directional icon only when an action literally advances to the next stage or opens an external destination.

### Voice & Copywriting Rules

- **No Em Dashes:** Never use the em dash character (`U+2014`) in UI copy, headings, labels, or documentation. Use commas, colons, periods, or parentheses.
- **No AI Marketing Buzzwords:** Ban vague hype terms (*Revolutionary, Seamless, Ultimate, Cutting Edge, Next Generation, Effortless, AI Powered*). State concrete mechanics (*13 progressive stages, spaced-repetition weak-key review, offline IndexedDB storage*).
- **Action-Specific CTAs:** Replace generic labels (*Get Started, Learn More, Try Now, Explore*) with exact product actions:
  - New user: `"Start Stage 1: Left Home Row"` / `"Mulai Stage 1: Home Row Kiri"`
  - Returning user: `"Continue: {stageTitle}"` / `"Lanjut: {stageTitle}"`
  - Due SRS keys exist: `"Review {dueCount} Due Keys"` / `"Latih {dueCount} Tombol Lemah"`
  - Post-session retry: `"Drill Missed Keys"` / `"Ulangi Stage"`
- **Honest Evidence Only:** Never display invented user counts, fake testimonials, or unverified claims. Every displayed percentage, WPM, star count, and due-key badge reads directly from IndexedDB (`progress.svelte.ts`, `srs.svelte.ts`).

---

## 7. Motion & Audio Choreography (`MOTION 2`)

Every animation has an explicit UX job and honors `@media (prefers-reduced-motion: reduce)`:

| Motion Event | Mechanism | Timing & Easing | UX Purpose | Reduced-Motion Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Keycap Press / Click** | `transform: translateY(3px)` | `70ms`, `cubic-bezier(0.2, 0, 0, 1)` | Mirrors physical switch travel distance. | Instant state color/border change (`0ms`). |
| **Active Typing Caret** | Smooth horizontal slide (`transform`) | `90ms`, `cubic-bezier(0.16, 1, 0.3, 1)` | Guides eye from current glyph to next glyph smoothly. | Instant snap to next character. |
| **Mistype Feedback** | Micro horizontal nudge `±4px` on word token + underline | `180ms`, `ease-out` (plays once per error) | Signals slip without blocking the next keystroke. | No shake; instant `--core-error` underline + soft tint. |
| **Focus Dimming (In-Session)** | Opacity transition on chrome (`1 -> 0.45`) after 3 valid keystrokes | `240ms`, `ease-out` | Removes peripheral noise during flow state; restores on `Esc` or pointer move. | Instant opacity switch (`0ms`). |
| **Post-Session Star Reveal** | Staggered scale `0.6 -> 1.0` per earned star (max 3) | `320ms`, `cubic-bezier(0.34, 1.56, 0.64, 1)`, `140ms` stagger | Rewards real stage completion with earned competence feedback. | Stars appear immediately at full opacity. |
| **Web Audio Sync** | `playTick()`, `playError()`, subtle rising triad on star earned | Synced to keypress / completion | Multi-sensory reinforcement (mute toggle always accessible in session bar & `/settings`). | Independent of visual motion; controlled by explicit audio toggle. |

**Strictly Forbidden Motion:**
- No infinite key bounce (`.animate-key-bounce` infinite loop MUST be removed; active target key uses high-contrast fill + Homing Bar + animated finger pose instead).
- No floating, pulsing status dots, or simultaneous Fade-Up + Scale + Bounce templates across entire pages.

---

## 8. Gamification Architecture (Self-Determination Theory)

Gamification serves long-term skill acquisition grounded in **Autonomy, Competence, and Relatedness/Pride** (Nielsen Norman Group / Deci & Ryan), wired 100% to Keycoach's real engines:

### 8.1 13-Stage "Keyboard Circuit Board" (`/lessons`)

Instead of 13 identical flat cards, stages from `src/lib/core/curriculum.ts` are organized into their **3 real biomechanical zones**:

1. **Zone 1: Left Hand Foundation (5 stages)**
   - `left-home` (`asdf`, drill) -> `left-top` (`qwer`, drill) -> `left-bottom` (`zxcv`, drill) -> `left-reach` (`tgb`, drill) -> `left-all` (word)
2. **Zone 2: Right Hand Foundation (5 stages)**
   - `right-home` (`jkl;`, drill) -> `right-top` (`uiop`, drill) -> `right-bottom` (`m,./`, drill) -> `right-reach` (`yhn`, drill) -> `right-all` (word)
3. **Zone 3: Full Keyboard Integration (3 stages)**
   - `home` (`asdfjkl;`, word) -> `home-full` (`asdfghjkl;`, word) -> `sentence` (full keyboard + punctuation, sentence)

**Stage Keycap Tile States:**
- **Locked:** Recessed flat `--surface` tile, dashed `--border-subtle`, Phosphor `Lock` (`bold`), muted key legend.
- **Current Next Stage:** Elevated `--surface-elevated` tile with `3px` stem, top **Homing Bar** in `--signal`, keycap chips showing new focus keys, and direct click-to-launch.
- **Completed (1 to 3 Stars):** Elevated tile with `--core-mastery` top indicator, 3 crisp geometric star slots (filled `--signal` for earned stars, recessed outline for unearned), plus real best WPM and accuracy from IndexedDB.

### 8.2 Real-Time Flow Mechanics (`/lessons/[id]`, `/review`, `/freestyle`)

- **Combo Rhythm Bar:** A quiet `4px` full-width track above the typing card. It fills smoothly with consecutive accurate keystrokes:
  - Neutral ink fill below 95% accuracy,
  - Shifts to `--core-mastery` when session accuracy is `>= 95%` (the real 3-star threshold),
  - Tips its leading edge in `--signal` once a clean streak reaches `25+` characters without error.
- **3-Star Objective Clarity:** Display the exact target thresholds (e.g., `>= 95% accuracy` + target WPM) calmly in the pre-start header so users know how competence is measured before typing.

### 8.3 Spaced-Repetition Key Mastery Heatmap (`/review`)

- Virtual keyboard overlays each learned key with its **real SRS mastery tier** from `src/lib/srs/srs.ts` using 4 contrast-safe states + pattern/icon cues:
  1. **Untrained:** `--surface` flat key.
  2. **Due / Weak:** `--core-error-soft` fill + `--core-error` bottom bar + dot cue.
  3. **Learning:** `--signal-soft` fill + `--signal-text` bottom bar.
  4. **Mastered:** `--core-mastery-soft` fill + `--core-mastery` bottom bar.

### 8.4 Post-Session Actionable Debrief

Every completed lesson/review answers one decision: *"What should I practice next?"*
- Shows real earned stars (1 to 3), Net WPM, Accuracy %, and **Top 3 Missed Keys** (if any) rendered as miniature keycaps.
- Primary keycap CTA adapts intelligently:
  - Passed stage -> `"Continue to {nextStage}"` (Amber primary keycap)
  - Missed keys `>= 3` -> Secondary keycap `"Drill Missed Keys"`
  - Did not pass 1 star -> `"Retry Stage"` (Amber primary keycap)

### 8.5 Healthy Local Daily Streak (Optional Enhancement)

- Derived strictly from real local session timestamps in IndexedDB (never fabricated).
- Displayed calmly as a small counter (`"4 day streak"`) only when `streak >= 1`. Missing a day resets neutrally without guilt messaging or punitive red alarms.

---

## 9. Page Blueprints & Navigation Shell

### 9.1 Navigation Shell (`src/routes/+layout.svelte`)

- **Destinations (Exact Match to Real Routes):**
  1. Brand wordmark (`/`): Sculpted `K` keycap icon (`--signal` fill, `#1D1C1A` ink, `2px` stem) + `Keycoach` in `Onest 800`.
  2. `Lessons` (`/lessons`)
  3. `Review` (`/review`, displays a compact numeric counter badge ONLY when `dueCount > 0`)
  4. `Freestyle` (`/freestyle`)
  5. `Settings` (`/settings`)
- **Active State Marker:** Bold `--ink` text + centered **Homing Bar** (`16px x 2.5px` in `--signal`) underneath the active link on desktop and alongside it in the mobile sheet. Never color alone.
- **Utility Controls (Right Cluster):** Language selector (`en`, `id`, `es`, `de`, `ru`) and Light/Dark `ThemeToggle`.
- **Footer:** Compact single-band horizontal utility bar listing only existing routes, active offline-storage status, and language/theme shortcuts. No 4-column template footer.

### 9.2 Per-Route Composition

| Route | Macrostructure | Composition Details |
| :--- | :--- | :--- |
| `/` (Home) | Split Hero + Asymmetric Proof | **1. Hero (60/40 Split):** Left = Direct H1 (no redundant pill badge above H1), 1-sentence value prop, Primary Keycap CTA (`Continue {next}` or `Start Stage 1: Left Home Row`) + conditional Review CTA if `dueCount > 0`. Right = **Live Interactive Mini-Drill** ready to type immediately (real product proof). **2. How Keycoach Trains Fingers (Asymmetric 2-Band):** Wide visual showing live 10-finger zone mapping + SRS key mastery paired with a hairline-ruled 3-item mechanic list (no identical feature cards). **3. Curriculum Strip:** Direct clickable preview of the 3 biomechanical zones linking into `/lessons/[id]`. |
| `/lessons` | Zone-Grouped Circuit Board | Compact real-progress header (real completed count `doneCount / 13` and real earned stars `earnedStars / 39`) followed by the 3 biomechanical zones (`Left Hand`, `Right Hand`, `Full Keyboard`) with tactile stage keycap tiles. |
| `/lessons/[id]` | Focused Workbench | Single centered column (`max-width: 840px`): Top thin telemetry bar (stage title, focus keys, live WPM, accuracy, sound toggle, hand-guide toggle, `Restart` button) -> Combo Rhythm Bar -> Elevated Typing Stage Card -> Virtual Keyboard + HandGuide. |
| `/review` | SRS Diagnostic + Workbench | Displays SRS Key Mastery Heatmap with due-key count and direct `"Start {dueCount}-Key Drill"` keycap CTA; transitions cleanly into the same focused typing workbench. |
| `/freestyle` | Sandbox Workbench | Compact mode bar (Word count or Time limit selector + keyboard layout switcher) directly above the typing stage and optional toggleable virtual keyboard. |
| `/settings` | Structured Control List | Single-column grouped settings (`max-width: 680px`): Language, Keyboard Layout & OS (`Windows` / `Mac`), Typing Font (`IBM Plex Mono` default / `Atkinson Hyperlegible Mono` accessibility option), Audio & Hand Guide defaults, Theme, Optional Cloud Sync status, and guarded Reset Progress modal. |
| `+error.svelte` | Centered Recovery Card | Clear error code, plain explanation, and a single keycap CTA returning to `/lessons` or `/`. |

---

## 10. Mandatory UI States & Accessibility Contract

### Data States (Required on Every Data View)

| View | Loading State | Empty State | Error State |
| :--- | :--- | :--- | :--- |
| **Home / Lessons** | Sized skeleton blocks matching exact hero/tile dimensions (zero CLS shift) with `aria-busy="true"`. | New user (`0/13` stages): displays honest `0%` progress and immediately highlights `left-home` as the first action. | IndexedDB failure: explains local progress could not load, offers `"Retry Load"` button, and allows offline practice in memory. |
| **SRS Review (`/review`)** | Skeleton matching keyboard heatmap aspect ratio. | Zero due keys: *"All practiced keys are fresh in memory."* + primary keycap CTA `"Continue Next Lesson"` and secondary `"Practice Freestyle"`. | Load failure: clear error alert + `"Reload Review Queue"` action. |
| **Typing Session** | Synchronous dictionary compile; fallback inline text `"Preparing drill..."` if async. | N/A (always seeded from curriculum or dictionary). | Missing stage ID: redirects or renders recovery message with `"Browse All 13 Stages"` CTA. |

### Accessibility Baseline

- **Keyboard Navigation:** Every interactive control is a native `<button>` or `<a href>` reachable via `Tab`/`Shift+Tab`, activated via `Enter`/`Space`, and modals/drawers close via `Escape` returning focus to the trigger. In active typing sessions, `Tab` followed by `Enter` restarts the drill and `Escape` exits focus dimming so keyboard-only users are never trapped.
- **Focus Indicator:** Instant `2px solid var(--focus-ring)` with `2px` offset on `:focus-visible`. Never suppress outlines without this replacement.
- **Pointer Affordances:** Global base CSS sets `cursor: pointer` on enabled interactive elements and `cursor: not-allowed` on disabled states.
- **Semantics & Landmarks:** One `<h1>` per page, sequential heading levels, `<header>`, `<nav>`, `<main>`, `<footer>` landmarks, `aria-label` on icon-only controls (`aria-hidden="true"` on decorative icons), visible `<label>` for every form input, and no zoom restrictions in `<meta name="viewport">`.

---

## 11. Implementation Exports

### 11.1 Google Fonts (`src/app.html`)

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Onest:wght@400;500;700;800&display=swap"
  rel="stylesheet"
/>
<!-- Load Atkinson Hyperlegible Mono lazily or conditionally when enabled in /settings -->
```

### 11.2 Canonical `tokens.css`

```css
/* Keycoach Design System: Tactile Keycap Dojo
 * Dial: ENERGY 2 / RHYTHM 2 / MOTION 2
 * Palette: Neutral PBT Ivory & Anodized Graphite + 2 Core (Mastery Pine, Error Vermilion) + 1 Accent (Escape-Key Amber) */

:root {
  /* Typography */
  --font-display: "Onest", system-ui, -apple-system, sans-serif;
  --font-body:    "Onest", system-ui, -apple-system, sans-serif;
  --font-mono:    "IBM Plex Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;

  /* Light Mode: Warm PBT Ivory */
  --bg:                 oklch(96.45% 0.0098 87.5);  /* #F6F3EC */
  --surface:            oklch(93.16% 0.0169 88.0);  /* #EDE8DC */
  --surface-elevated:   oklch(99.42% 0.0069 88.6);  /* #FFFDF8 */
  --border-subtle:      oklch(85.32% 0.0206 84.6);  /* #D5CEC0 */
  --border-control:     oklch(61.21% 0.0222 84.6);  /* #8A8375 */
  --ink:                oklch(22.68% 0.0041 84.6);  /* #1D1C1A */
  --ink-muted:          oklch(44.32% 0.0153 86.9);  /* #57534A */

  /* 2 Core Functional Colors */
  --core-mastery:       oklch(47.36% 0.1076 155.1); /* #166D40 */
  --core-mastery-stem:  oklch(36.95% 0.0823 155.4); /* #0E4C2C */
  --core-mastery-fg:    oklch(99.42% 0.0069 88.6);  /* #FFFDF8 */
  --core-mastery-soft:  oklch(94.78% 0.0191 162.9); /* #E3F2EA */

  --core-error:         oklch(53.24% 0.1795 32.2);  /* #BE331B */
  --core-error-stem:    oklch(42.69% 0.1444 32.1);  /* #8D2311 */
  --core-error-fg:      oklch(99.42% 0.0069 88.6);  /* #FFFDF8 */
  --core-error-soft:    oklch(95.03% 0.0204 32.5);  /* #FCEAE6 */

  /* 1 Deliberate Accent: Escape-Key Signal Amber */
  --signal:             oklch(77.07% 0.1607 72.3);  /* #F2A116 */
  --signal-stem:        oklch(61.52% 0.1343 68.7);  /* #B87300 */
  --signal-fg:          oklch(22.68% 0.0041 84.6);  /* #1D1C1A */
  --signal-text:        oklch(53.53% 0.1360 52.9);  /* #A85200 */
  --signal-soft:        oklch(96.67% 0.0284 84.6);  /* #FDF3DF */

  /* Focus Ring */
  --focus-ring:         oklch(46.56% 0.1171 245.0); /* #005E96 */

  /* Scoped 10-Finger Okabe-Ito Symmetric Sub-Palette (Keyboard Guide Only) */
  --finger-pinky:       oklch(55.09% 0.1561 45.5);  /* #B84C00 */
  --finger-ring:        oklch(52.63% 0.1107 75.6);  /* #8F6000 */
  --finger-middle:      oklch(49.30% 0.1010 167.0); /* #007355 */
  --finger-index:       oklch(46.56% 0.1171 245.0); /* #005E96 */
  --finger-thumb:       oklch(44.32% 0.0153 86.9);  /* #57534A */

  /* Spacing (4px Base) */
  --space-1:  0.25rem;
  --space-2:  0.5rem;
  --space-3:  0.75rem;
  --space-4:  1rem;
  --space-6:  1.5rem;
  --space-8:  2rem;
  --space-12: 3rem;
  --space-18: 4.5rem;

  /* Geometry & Tactile Keycap Depth */
  --radius-badge: 6px;
  --radius-key:   8px;
  --radius-card:  12px;
  --radius-full:  9999px;
  --stem-key:     3px;
  --stem-cta:     4px;

  /* Motion */
  --ease-press:  cubic-bezier(0.2, 0, 0, 1);
  --ease-settle: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-star:   cubic-bezier(0.34, 1.56, 0.64, 1);
  --dur-press:   70ms;
  --dur-ui:      160ms;
}

.dark {
  /* Dark Mode: Anodized Graphite Desk */
  --bg:                 oklch(20.59% 0.0059 285.9); /* #17171A */
  --surface:            oklch(24.99% 0.0094 285.7); /* #212126 */
  --surface-elevated:   oklch(29.19% 0.0126 285.6); /* #2B2B32 */
  --border-subtle:      oklch(36.39% 0.0171 285.5); /* #3D3D47 */
  --border-control:     oklch(54.01% 0.0201 289.2); /* #6E6D7A */
  --ink:                oklch(95.28% 0.0086 84.6);  /* #F2EFE9 */
  --ink-muted:          oklch(71.68% 0.0154 84.6);  /* #A8A399 */

  /* 2 Core Functional Colors */
  --core-mastery:       oklch(77.12% 0.1529 156.2); /* #4FD18B */
  --core-mastery-stem:  oklch(58.73% 0.1263 155.6); /* #2A925B */
  --core-mastery-fg:    oklch(19.81% 0.0097 159.1); /* #121714 */
  --core-mastery-soft:  oklch(29.56% 0.0403 160.8); /* #193326 */

  --core-error:         oklch(70.68% 0.1638 32.5);  /* #F5745B */
  --core-error-stem:    oklch(54.47% 0.1558 32.7);  /* #B9442E */
  --core-error-fg:      oklch(20.59% 0.0059 285.9); /* #17171A */
  --core-error-soft:    oklch(27.43% 0.0431 29.2);  /* #3A1F1B */

  /* 1 Deliberate Accent: Escape-Key Signal Amber */
  --signal:             oklch(78.37% 0.1587 73.0);  /* #F5A623 */
  --signal-stem:        oklch(60.97% 0.1316 69.0);  /* #B57205 */
  --signal-fg:          oklch(20.59% 0.0059 285.9); /* #17171A */
  --signal-text:        oklch(78.37% 0.1587 73.0);  /* #F5A623 */
  --signal-soft:        oklch(29.31% 0.0382 80.4);  /* #362A15 */

  /* Focus Ring */
  --focus-ring:         oklch(78.37% 0.1587 73.0);  /* #F5A623 */

  /* Scoped 10-Finger Okabe-Ito Symmetric Sub-Palette (Dark) */
  --finger-pinky:       oklch(73.66% 0.1456 48.9);  /* #F28B50 */
  --finger-ring:        oklch(81.65% 0.1379 81.3);  /* #F0B94D */
  --finger-middle:      oklch(74.79% 0.1221 170.4); /* #4AC6A2 */
  --finger-index:       oklch(75.96% 0.1072 234.5); /* #66BCEB */
  --finger-thumb:       oklch(71.68% 0.0154 84.6);  /* #A8A399 */
}
```

### 11.3 shadcn-svelte / Tailwind v4 Variable Mapping (`src/routes/layout.css`)

*Note: In shadcn-svelte (`bits-ui`), `--accent` drives subtle hover backgrounds on ghost buttons and Select dropdown rows. Mapping `--accent` to `var(--surface)` keeps UI chrome calm while `--primary` maps to `var(--signal)` (Escape-Key Amber) for true primary CTAs.*

```css
:root,
.dark {
  --background:             var(--bg);
  --foreground:             var(--ink);
  --card:                   var(--surface-elevated);
  --card-foreground:        var(--ink);
  --popover:                var(--surface-elevated);
  --popover-foreground:     var(--ink);
  --primary:                var(--signal);
  --primary-foreground:     var(--signal-fg);
  --secondary:              var(--surface);
  --secondary-foreground:   var(--ink);
  --muted:                  var(--surface);
  --muted-foreground:       var(--ink-muted);
  --accent:                 var(--surface);
  --accent-foreground:      var(--ink);
  --destructive:            var(--core-error);
  --destructive-foreground: var(--core-error-fg);
  --border:                 var(--border-subtle);
  --input:                  var(--border-control);
  --ring:                   var(--focus-ring);
  --radius:                 var(--radius-key);
}
```

### 11.4 Core Tactile Component Primitives

*Performance note: For high-frequency virtual keyboard keys inside `Keyboard.svelte` (typed at 80 to 120+ WPM), render the keycap stem as a static under-layer and animate only `transform: translateY()` on the keycap face so keystrokes stay strictly GPU-composited without repainting `box-shadow`.*

```css
/* Tactile Primary Keycap Button */
.keycap-cta {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.625rem 1.25rem;
  border-radius: var(--radius-key);
  background: var(--signal);
  color: var(--signal-fg);
  font-family: var(--font-display);
  font-weight: 700;
  border: 1.5px solid var(--signal-stem);
  box-shadow: 0 var(--stem-cta) 0 0 var(--signal-stem);
  transform: translateY(0);
  transition:
    transform var(--dur-press) var(--ease-press),
    box-shadow var(--dur-press) var(--ease-press);
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

@media (hover: hover) {
  .keycap-cta:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 calc(var(--stem-cta) + 1px) 0 0 var(--signal-stem);
  }
}

.keycap-cta:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow: 0 1px 0 0 var(--signal-stem);
}

.keycap-cta:disabled {
  cursor: not-allowed;
  opacity: 0.55;
  box-shadow: 0 1px 0 0 var(--border-control);
}

/* Identity Motif: Homing Bar (F/J Tactile Ridge) */
.homing-bar {
  display: inline-block;
  width: 16px;
  height: 2.5px;
  border-radius: 2px;
  background: var(--signal);
}
```

---

## 12. Research & Reference Sources

1. **Duolingo Design & Brand Guidelines** (Shape language, 3D tactile button depth, semantic color roles): https://design.duolingo.com
2. **Josh W. Comeau, *Building a Magical 3D Button with HTML and CSS*** (Layered 3D press physics, GPU-composited `transform`, touch hover guards): https://www.joshwcomeau.com/css/3d-button/
3. **Nielsen Norman Group, *Autonomy, Relatedness, and Competence in UX Design*** (Self-Determination Theory for sustainable gamification): https://www.nngroup.com/articles/autonomy-relatedness-competence-ux/
4. **Evil Martians, *OKLCH in CSS: why we quit RGB/HSL*** (Perceptual uniformity and predictable Light/Dark accessibility): https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl
5. **Paul Tol's Colour Schemes, SRON Technical Note** (Colorblind-safe categorical palettes and Okabe-Ito principles): https://sronpersonalpages.nl/~pault/ and https://sronpersonalpages.nl/~pault/data/colourschemes.pdf
6. **IBM Plex Mono & IBM Plex Sans on Google Fonts** (Typewriter heritage, zero code ligatures, full Latin + Cyrillic support): https://fonts.google.com/specimen/IBM+Plex+Mono and https://fonts.google.com/specimen/IBM+Plex+Sans
7. **Onest on Google Fonts** (Humanist-geometric display/UI font with full Latin + Cyrillic coverage): https://fonts.google.com/specimen/Onest
8. **Atkinson Hyperlegible Mono on Google Fonts** (Braille Institute high-disambiguation accessibility option): https://fonts.google.com/specimen/Atkinson+Hyperlegible+Mono
9. **Phosphor Icons & `phosphor-svelte`** (Bold and duotone icon weights suited to tactile hardware UI): https://phosphoricons.com/ and https://github.com/haruaki07/phosphor-svelte
10. **Touch-Typing UX Benchmarks Analyzed:** Monkeytype (https://monkeytype.com), Keybr (https://www.keybr.com), TypingClub (https://www.typingclub.com)

---

## 13. One-Line Decision Log (Intentionality Lock)

- **Why Warm PBT Ivory + Anodized Graphite + Amber Accent:** Reflects real sculpted mechanical keyboard hardware while keeping active page colors within 2 core hues + 1 accent and meeting WCAG AA in both themes.
- **Why Onest + IBM Plex Mono:** Avoids AI default fonts, provides typewriter-authentic 1:1 character mapping without ligatures, and natively supports all 5 Keycoach languages including Cyrillic (`ru`).
- **Why 3D Keycap Stems Instead of Soft Shadows or Glassmorphism:** Mirrors physical switch travel on interactive elements while keeping resting surfaces flat and clutter-free.
- **Why The Homing Bar Motif:** Anchors Keycoach's visual identity directly to the physical `F`/`J` tactile ridge every 10-finger typist learns on day one.
- **Why Mirrored Okabe-Ito Finger Zones:** Cuts visual decoding from 8 arbitrary colors to 4 symmetric left/right pairs while staying colorblind-safe and scoped strictly to keyboard learning overlays.
- **Why Competence-First Gamification:** Aligns 13-stage progression, SRS mastery heatmaps, and 3-star thresholds with Self-Determination Theory using real IndexedDB telemetry rather than empty badges or fabricated stats.
