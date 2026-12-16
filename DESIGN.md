# Syntior design rules

The single source of truth for how syntior.com and /admin look and behave.
Every page, component, restyle and fix follows this file. If code and this
file disagree, this file wins, and the code is fixed (see section 17).

Contents: 0 How to use · 1 Principles · 2 Color · 3 Typography ·
4 Spacing · 5 Layout · 6 Radius, borders, elevation · 7 Buttons ·
8 Forms · 9 Cards and surfaces · 10 Icons and images · 11 Overlays and
notifications · 12 States · 13 Motion · 14 Accessibility · 15 Writing ·
16 Pre-ship checklist · 17 Known drift

---

## 0. How to use this file

- Read it before writing or changing any UI.
- **If a request goes against a rule here, or this file does not cover it,
  stop and ask the owner before building.** Do not guess, and do not invent
  a new pattern (a new color, a new button style, a new kind of popup). Say
  which rule is in question and suggest an option that fits these rules.
- Reuse first: `src/components/ui/*` (including `ArrowLink`),
  `src/components/forms/*`, `src/components/layout/*` (`Section`,
  `SectionHeading`, `PageHeader`, `Container`), the tokens in
  `src/app/globals.css`.
- The community pages (/community, /community/*) follow every rule here,
  the same as the company pages. No section of the site has its own style.
- Never restyle a shared component from the outside to make it look
  different (for example `<Button className="h-12 text-lg">`). If a variant
  is missing, add it to the component, and to this file, in the same change.
- If the owner agrees to a new rule or an exception, write it here in the
  same change so the next person follows it.

---

## 1. Principles

These decide every case the rules below do not spell out.

| Principle | What it means here |
| --- | --- |
| **Consistency** | The same thing looks and works the same everywhere. A button is a `<Button>`, a card is a card, a field is a `Field`. People learn the site once. |
| **Clear hierarchy** | Each view has one main message and **one primary action**. Size, weight and color show what matters most; everything else steps back. |
| **Proximity** | Things that belong together sit closer together than things that do not. Space inside a group is always smaller than space between groups. |
| **Fewer choices** | Every extra option slows people down. Cut, group or hide options before adding more (for example, put rare actions in a menu). |
| **Big, close targets** | Important actions are large and near where the eye already is. Small targets only for minor actions. |
| **Feedback** | Every action answers at once: hover, press, loading, success or error. Nothing happens silently. |
| **Forgiveness** | Hard-to-undo actions ask first. Errors keep what the person typed and say how to fix it. |
| **Show, don't make them remember** | Visible labels, visible navigation, current page marked. No placeholder-only fields. |
| **Familiar patterns** | People use other websites all day. Do what they expect (logo top-left goes home, links look like links, X closes). |
| **Accessible by default** | Keyboard, screen reader, contrast and reduced motion are part of "done", not extras. |

---

## 2. Color

- **Light theme only.** Do not add `dark:` styles.
- Use tokens, never raw hex or Tailwind palette colors in components.

| Token | Use for |
| --- | --- |
| `bg-background` / `text-foreground` | Page background and main text |
| `bg-card` / `text-card-foreground` | Cards and panels |
| `bg-popover` | Menus, popovers, dialogs |
| `text-muted-foreground` | Secondary text, hints, captions, meta |
| `bg-muted` / `bg-secondary` | Quiet fills: hover backgrounds, chips, secondary buttons |
| `bg-primary` / `text-primary` | The one accent: primary buttons, links, active states, key highlights |
| `border-border` | Dividers, card outlines |
| `border-input` | Form control outlines (darker than `border` so controls pass 3:1) |
| `ring-ring` | Focus rings |
| `text-destructive` | Errors and delete only |
| `text-success` | Done, healthy, sent |
| `bg-success/10 text-success-strong`, `bg-warning/10 text-warning-strong` | Status chips (the plain status colors fail contrast on a tint) |
| `text-warning` | Needs attention |

- **One accent color: blue `primary`.** No second brand color. Icon tiles,
  event banners and status dots are blue too; tell items apart by icon and
  name, not by color (owner decision, 2026-12-14).
- Status colors mean one thing each. Never use them for decoration.
- Tints: for a soft colored background use the token at 10%
  (`bg-primary/10 text-primary`). Check contrast before shipping.
- Use color with restraint: most of a page is white, near-black and grey.
  Blue marks what is important; if everything is blue, nothing is.
- Every text/background pair passes WCAG AA: **4.5:1** for normal text,
  **3:1** for large text (24px+, or 19px+ bold), icons and control borders.
- Agreed exceptions: email previews copy the email's own colors; charts and
  meters may use their own fills; the dark footer, text on photos and text on
  blue banners use `text-white` with opacity steps (`/90`, `/80`, `/70`);
  third-party brand logos keep their brand colors.

---

## 3. Typography

The whole public site uses one heading style: big Outfit headings in
medium weight that end in a blue full stop (owner decision, 2026-12-14).

### Fonts

| Font | Class | Use for |
| --- | --- | --- |
| Outfit | `font-brand` | Every heading on the public site (articles and legal pages too), lead paragraphs, card titles and card text, eyebrows, arrow links, `lg` buttons (built in), the wordmark |
| Inter | `font-sans` (default) | Body text of articles and legal pages, forms, /admin, nav, `default`/`sm` buttons (the header CTA too), badges, tables, chat, small UI |
| JetBrains Mono | `font-mono` | Tags, stat labels, footer column labels, code. Never paragraphs. |

### Type scale

Use only these. **No arbitrary sizes** (`text-[0.9375rem]`, `text-[2rem]`)
and no arbitrary line heights (`leading-[1.1]`).

| Role | Classes | Element |
| --- | --- | --- |
| Page title | `font-brand text-4xl sm:text-5xl lg:text-6xl font-medium leading-heading tracking-tight text-balance`. Inner pages get it from `PageHeader`; the home and community heroes use the same classes. | `h1` |
| Section title | `SectionHeading` (`font-brand text-3xl sm:text-4xl lg:text-5xl font-medium leading-heading`) | `h2` |
| Block title (CTA boxes, dialogs, thank-you panels) | `font-brand text-2xl sm:text-3xl font-semibold tracking-tight text-balance` | `h2`/`h3` |
| Article heading (blog, updates, legal pages) | `font-brand text-xl sm:text-2xl font-semibold tracking-tight` (`h3`: `text-lg sm:text-xl`) | `h2`/`h3` |
| Card title, grids of 1–3 | `font-brand text-xl sm:text-2xl font-medium leading-tight tracking-tight` | `h3` |
| Card title, grids of 4–5 | `font-brand text-xl font-medium leading-tight tracking-tight` | `h3` |
| Small card title (`FeatureCard`) | `font-brand text-lg font-semibold tracking-tight` | `h3` |
| Lead paragraph | `font-brand text-lg leading-relaxed text-foreground/80` (`sm:text-xl` under a page title) | `p` |
| Card text | `font-brand text-base leading-relaxed text-foreground/80` (`text-sm` in grids of 4–5) | `p` |
| Body (articles, forms, admin) | `text-base leading-relaxed` (16px), Inter | `p` |
| Small / UI | `text-sm` | labels, meta, table cells |
| Caption | `text-xs text-muted-foreground` | hints, timestamps, badges |
| Eyebrow | `Eyebrow` component (Outfit, uppercase, tracked) | `p` above a title |

### The blue full stop

- Every page title and section title ends in a blue full stop:
  `Pick your track.` with the "." in `text-primary`.
- `SectionHeading` and `PageHeader` add it for you: pass the title as
  plain text, with or without a final ".". Titles ending in "?" or "!"
  keep their mark and get no stop.
- If a title must be JSX, use `withBrandStop()` from
  `components/layout/section-heading` or add
  `<span className="text-primary">.</span>` yourself.
- Card titles, block titles and buttons do not get the stop.

### Rules

- **Never hand-write a section title.** Use `SectionHeading`, with
  `align="center"` for centered sections and `action` for a link or
  button beside the title (for example `<ArrowLink>`).
- **One `h1` per page.** Do not skip levels (`h2` then `h4`). Pick the level
  by structure, then pick the size from the table.
- Weights: Outfit headings `font-medium` at `text-xl` and up,
  `font-semibold` below that and for block titles. Inter labels
  `font-medium`. No `font-bold`/`font-black` except numbers in stats.
- Line length: paragraphs stay under about 70 characters (`max-w-2xl`;
  `max-w-prose` for long articles). Headings up to `max-w-4xl`.
- `leading-heading` (1.12) for Outfit titles, `leading-tight` for card
  titles, `leading-relaxed` for paragraphs.
- Headings use `text-balance`; paragraphs may use `text-pretty`.
- **Sentence case everywhere** ("Change password", not "Change Password").
  Only eyebrows are uppercase, and only through the `Eyebrow` component.
- Links in text are `text-primary` and underline on hover. "See more" links
  next to headings use `ArrowLink` (`components/ui/arrow-link`).

---

## 4. Spacing

- **4px grid.** Use the Tailwind scale only. No `mt-[13px]`.
- Allowed steps (in Tailwind units → px): `1`→4, `2`→8, `3`→12, `4`→16,
  `5`→20, `6`→24, `8`→32, `10`→40, `12`→48, `16`→64, `24`→96.
- **Inside a group < between groups.** For example: label to input 8px,
  field to field 24px, form to the next section 64px+.

| Where | Value |
| --- | --- |
| Icon to text (buttons, links, list items) | `gap-2` (built into `Button`) |
| Label to control | `space-y-2` (built into `Field`) |
| Between form fields | `space-y-6`, or `grid gap-6 sm:grid-cols-2` for paired fields |
| Title to its paragraph | `mt-3` (eyebrow → title), `mt-4` (title → description) |
| Section heading to section content | `mt-10 sm:mt-12` |
| Card padding | `p-6`; large panels `p-6 sm:p-8` |
| Card grid gap | `gap-6` |
| Two-column layout gap (text beside image/form) | `gap-12 lg:gap-16` |
| Between buttons in a group | `gap-3` |
| Section vertical padding | `Section` default: `py-12 sm:py-16 md:py-24`; `spacing="slim"`: `py-10 sm:py-14` for thin CTA bands |

---

## 5. Layout

- Wrap page content in `Container`: `max-w-6xl`, gutters
  `px-4 sm:px-6 lg:px-8`. Do not hand-write other page widths.
- Use `Section` for page sections, not a raw `<section>` with its own
  padding. Use `bordered` for a hairline divider, `className` for a
  background (`bg-hero`, `bg-secondary/50`), and `spacing="slim"` for a thin
  CTA band. Only heroes and full-bleed sections (the tech-stack marquee) may
  use a raw `<section>`.
- The header is `h-20` (80px) and sticky; `scroll-padding-top: 6rem`
  keeps anchors clear of it.
- Inner pages start with `PageHeader` (eyebrow, the page's `h1`,
  description). The home page starts with the hero.
- Breakpoints (Tailwind defaults): `sm` 640, `md` 768, `lg` 1024, `xl` 1280.
  The mobile menu shows below `lg`.
- **Mobile first.** Write the mobile classes, then add `sm:`/`md:`/`lg:`.
  Check every screen at **375px**, 768px, 1024px and 1440px.
- On mobile, columns stack; side-by-side buttons stack full width
  (`flex flex-col gap-3 sm:flex-row`).
- Grids: 1 column on mobile, 2 at `sm`/`md`, 3 at `lg`. Never more than 4.
- Alignment: text and section headings are left-aligned by default.
  Center only short, standalone blocks (hero, final call-to-action, empty
  states). Never center a paragraph longer than three lines.
- No horizontal scroll at any width (except deliberate carousels and
  tables, which scroll inside their own box).

---

## 6. Radius, borders and elevation

### Radius (`--radius` = 8px)

| Element | Class |
| --- | --- |
| Buttons, inputs, selects, small panels | `rounded-lg` (8px) |
| Menu items, tags, small icon squares, close/back icons, code, inner small elements | `rounded-sm` (about 5px). Do not use `rounded-md` outside `ui/button` (owner decision, 2026-12-14). |
| Cards, images in cards, popovers, menus | `rounded-xl` |
| Large panels, dialogs, sheets, hero media | `rounded-2xl` |
| Avatars, badges, chips, pills, dots | `rounded-full` |

Nested corners: an inner element's radius is smaller than its container's
(card `rounded-xl` → image inside `rounded-lg`, or flush with `rounded-t-xl`).

### Borders

- Cards and panels: `ring-1 ring-border` (a ring takes no layout space).
- Dividers: `border-t border-border` / `divide-y divide-border`.
- Empty states and drop zones: `border border-dashed border-border`.
- Form controls: `border-input`, built into the components.

### Elevation (shadows)

| Level | Class | Use for |
| --- | --- | --- |
| 0 Flat | none | Cards (ring only). The default. |
| 1 Lifted | `shadow-sm` | Small raised items: icon tiles, image frames, search box |
| 2 Raised panel | `shadow-panel` | Feature panels, CTA boxes, form panels, event cards, level cards |
| 3 Floating | `shadow-lg` | Menus, popovers, toasts, cookie banner |
| 4 Overlay | `shadow-2xl` | Dialogs, sheets, the chat panel |

No other shadows. Hover may move one level up (0 → 1), never more.

Note: `cn()` drops `shadow-panel` if a shadow color class (`shadow-primary/40`)
is merged after it. Put both in a plain `className` string, or skip the color.

### Layers (z-index)

| Layer | z |
| --- | --- |
| Local stacking inside a component | `z-10` |
| Sticky in-page bars (article tools, table toolbars) | `z-30` |
| Site header, admin sidebar | `z-40` |
| Menus, popovers, dialogs, sheets, chat | `z-50` |
| Cookie banner | `z-[60]` |
| Opening logo animation (`LogoSplash`) | `z-[90]` |
| Skip link (and Sonner toasts, which manage their own) | `z-[100]` |

---

## 7. Buttons

Always `<Button>` (or `buttonVariants()` on a `Link`). Never a styled
`<a>` or `<div>` pretending to be a button.

### Sizes

| Size | Height | Text | Use for |
| --- | --- | --- | --- |
| `lg` | 56px (`h-14`) | `text-lg`, Outfit (built into the size; do not add `font-brand` by hand) | Hero and CTA sections, public form submit (`SubmitButton`), dialog main action on public pages, mobile menu CTA, login |
| `default` | 44px (`h-11`) | `text-base` | Everything else: header CTA, card actions, admin forms, dialogs in /admin |
| `sm` | 36px (`h-9`) | `text-sm` | Dense admin places only: table rows, toolbars, filter bars |
| `xs` | 24px | `text-xs` | Do not use on the public site |
| `icon` | 40×40 | – | Icon-only actions: menu toggle, dialog close |
| `icon-sm` | 36×36 | – | Icon-only actions inside dense admin rows |
| `icon-lg` | 48×48 | – | Large standalone icon actions (chat launcher) |

- Buttons that sit in one row have the **same size**. A button beside an
  input uses the input's height (`default` with a 44px input, `lg` with the
  56px search box).
- Inputs (44px) and `default` buttons (44px) line up on purpose. Keep it so.
- Full width (`w-full`) only in narrow forms (login, dialogs) and in
  stacked mobile layouts.

### Variants

| Variant | Use for | Limit |
| --- | --- | --- |
| `default` (blue) | The main action | **One per view** (one per dialog, one per form, one per hero) |
| `outline` | Secondary actions next to a primary | Any number |
| `secondary` | Quiet actions on a white card | Any number |
| `ghost` | Icon-only buttons, tertiary actions in menus/toolbars | – |
| `destructive` | Delete, remove, revoke | Always behind a confirm step |
| `link` | Text-style action inside a sentence or card | – |

### Order and grouping

- Page and section CTAs: **primary first** (left on desktop, top when
  stacked), then secondary.
- Dialog and form footers: **primary on the right**, Cancel to its left.
  On mobile they stack full width with the primary on top.
- Group spacing `gap-3`. Never more than **3 buttons** in a group; move the
  rest into a menu.

### Labels

- Start with a verb and say what happens: "Send message", "Join the
  community", "Save changes". Not "Submit", "OK", "Click here".
- 1–4 words ("Book a 30-minute call"), sentence case, no full stop, no
  exclamation mark. Buttons do not wrap, so a long label breaks on phones.
- The same action has the same label everywhere.

### Icons in buttons

- Put `data-icon="inline-start"` or `data-icon="inline-end"` on the icon;
  the button adjusts its padding.
- `inline-end` arrow (`ArrowRight`) = goes to another page. `Send` = sends
  a form. `inline-start` icons for actions (`Plus` Add, `Trash2` Delete).
- Icon-only buttons need an `sr-only` label (and a `title` tooltip if the
  icon is not obvious).

### States

- Hover, focus ring, pressed (moves down 1px), disabled (50% opacity,
  `not-allowed` cursor) are built in. Do not override them.
- While sending: disable the button and change its label ("Save" →
  "Saving…") with a spinning `Loader2` at `inline-start`. `SubmitButton`
  does this for forms.

---

## 8. Forms

- Build fields with `Field` + `Input` / `Textarea` / `NativeSelect` /
  `SearchSelect` / `FileDrop`. Do not hand-roll label/error markup.
- **A visible label above every field.** A placeholder is an example, never
  the label. Required fields get the blue `*`; optional fields show
  "(optional)" (built into `Field`). Add the note "Fields marked * are
  required." above the first field.
- Control size: 44px tall (`h-11`), text 16px on mobile (stops iOS zoom),
  14px from `md`. Textareas start at `min-h-32` and grow.
- One column by default. Two columns (`sm:grid-cols-2`) only for short,
  related fields (first and last name, date and time).
- Form width: `max-w-xl` for standalone forms; inside a panel, the panel
  sets the width.
- Use the right `type`, `inputMode` and `autoComplete` on every input.
- Native `<select>` (`NativeSelect`) for short lists (under ~10 options);
  `SearchSelect` for long lists.
- Validate on the client with the same zod schema the server uses
  (`useValidatedForm`), and again on the server. Validate a field when it
  loses focus or on submit, not on every keystroke.
- Field errors go under the field in red, the field gets `aria-invalid`,
  and focus moves to the first wrong field.
- Form results (sent, failed) follow section 11.
- Keep what the person typed after an error. Never clear a form on failure.
- Every public form has the honeypot (`Honeypot`).

---

## 9. Cards and surfaces

| Surface | Classes | Use for |
| --- | --- | --- |
| Card | `rounded-xl bg-card p-6 ring-1 ring-border` (`ui/card`, `FeatureCard`) | Small items in a grid: values, services, house rules |
| Soft card | `rounded-2xl bg-secondary p-6 sm:p-8` | Big marketing cards on white: disciplines, audiences, tracks |
| Raised panel | `rounded-2xl bg-card p-6 sm:p-8 ring-1 ring-border shadow-panel` | CTA boxes, form panels, cards on a tinted band (levels, events) |
| Empty state box | `rounded-xl border border-dashed border-border p-8 text-center sm:p-12` | Nothing to show yet |
| Tinted band | `bg-hero` on a `Section` | Page headers, hero, one highlighted section |

- Clickable cards: the whole card is one link or button, with a focus
  ring, and do not nest other links inside. Hover: `hover:ring-primary/40`
  on Card, `hover:bg-accent` on Soft card, plus the title turning
  `text-primary` and an arrow sliding in.
- Cards in one grid have the same structure and height (`h-full` and
  `flex flex-col`, the last row pushed down with `mt-auto`).
- Card content order: media or icon tile → title → text → tags/meta →
  action.
- **Icon tile**: `grid size-12 place-items-center rounded-xl bg-primary
  text-primary-foreground shadow-sm` with a `size-6` icon
  (`strokeWidth={1.75}`). In Soft cards with `p-8`, `size-14` with a
  `size-7` icon. Quiet variant inside small Cards: `size-10 rounded-lg
  border border-border bg-muted text-primary` with a `size-5` icon.
- **Tag**: `rounded-sm border border-primary/70 px-2.5 py-1 font-brand
  text-xs font-medium text-primary` (`px-3 py-1.5 text-sm` in Soft cards).
  Tags that link fill blue on hover.
- Badges and chips: `rounded-full px-2.5 py-0.5 text-xs font-semibold`,
  always with a word (never color alone). Status chips use `StatusBadge`.

---

## 10. Icons and images

### Icons

- `lucide-react` only. Decorative icons get `aria-hidden="true"`.
- Default stroke width. Do not mix filled and outline icon styles.

| Context | Size |
| --- | --- |
| Inside text-sm text, badges, menu items | `size-4` (16px) |
| Inside buttons | built in (18px default, 20px `lg`) |
| Standalone in nav, lists, inputs | `size-5` (20px) |
| Inside an icon tile | see Icon tile in section 9 |

- One icon means one thing across the site (for example `Mail` is always
  email, `ArrowRight` always means "go to").

### Images

- Use `next/image` with `width`/`height` or `fill` + `sizes`. Add
  `priority` only to the first big image on the page.
- Fixed aspect ratios so nothing jumps while loading:
  covers and social images `aspect-[1200/630]`, project and post cards
  `aspect-[16/10]`, portraits `aspect-[4/5]`, avatars `aspect-square`.
- `object-cover`, and round the image to match its container.
- Every image has `alt`. Decorative images use `alt=""`.
- Text on a photo needs a dark overlay so it still passes contrast.

---

## 11. Overlays and notifications

### Notifications (toasts)

**Every notification appears in the top-right corner. No exceptions.**

- Use `notify` from `@/lib/notify`:
  `notify.success()`, `notify.error()`, `notify.warning()`, `notify.info()`.
- For a Server Action result, call `useActionNotification(state)` with the
  `state` from `useActionState`. It shows errors and successes for you.
- The single `<Toaster />` lives in `src/app/layout.tsx`. Never mount another
  one, never change its position, and never install a second toast library.
- Errors stay 8 seconds, successes 5 seconds. Both pause on hover and have a
  close button. At most 3 show at once.
- **Never** show a result as an inline banner, a colored line next to the
  button, or a browser `alert()`.

What is *not* a notification (these stay on the page):

| Situation | Where it goes |
| --- | --- |
| A single field is wrong ("Enter a valid email") | Under that field, in red, and the field gets `aria-invalid`. Focus moves to the first wrong field. |
| A public form was sent (contact, join, consultation) | The form is replaced by the `FormSuccess` thank-you panel. No success toast as well. |
| A lasting state ("Not sent yet", "Cloudinary not set up") | Plain text on the page, using `text-success` / `text-warning` / `text-muted-foreground`. |
| Asking before something destructive (delete) | A confirm step in the page or a dialog, never a toast. |

### Dialogs, sheets and menus

- Radix (`radix-ui`) only, never hand-made. They trap focus, close on Esc
  and return focus to the trigger.
- Dialog widths: `max-w-sm` for confirms, `max-w-lg` for short forms,
  `max-w-2xl` for long forms. Always `max-h-[calc(100dvh-2rem)]` with the
  body scrolling inside.
- Dialog layout: title (`text-xl font-semibold`) → short description →
  content → footer buttons (section 7 order). Padding `p-6 sm:p-8`.
- Close button: `Button variant="ghost" size="icon"` with an `X` icon,
  `absolute top-4 right-4`, and an `sr-only` "Close" label. Same place in
  every dialog and sheet.
- Backdrop: `bg-foreground/50` with a light blur, as in `join-dialog.tsx`.
- Do not open a dialog on page load (the cookie banner is the only
  exception), and never stack two dialogs.
- In a dropdown menu, run the action from the item's `onSelect`. Do not put
  a submit button inside a menu item: the menu closes before the click lands
  (this is why Sign out once did nothing).

---

## 12. States

Every interactive or data-driven piece is designed for all of these before
it ships:

| State | How it looks |
| --- | --- |
| Default | – |
| Hover | Subtle fill or ring change, `transition-colors`. Never the only clue (touch has no hover). |
| Focus | Visible 2px ring (`ring-ring`), never removed |
| Pressed | Button shifts 1px (built in) |
| Disabled | 50% opacity, `not-allowed` cursor; say why nearby if it is not obvious |
| Loading | Under 1s: nothing. 1s+: spinner in the button or skeletons in the shape of the content (`animate-pulse bg-muted rounded-sm`). Never a blank area. |
| Empty | Empty state box: an icon, one line on what goes here, and the action to fill it ("No messages yet.") |
| Error | Say what went wrong and what to do; offer a retry. Page-level errors use `app/error.tsx`, missing pages `app/not-found.tsx`. |
| Success | Section 11 |
| Current / selected | `text-primary` or `bg-primary/10 text-primary`, plus `aria-current` / `aria-selected` |

---

## 13. Motion

- Motion explains a change; it never decorates for its own sake.
- Animate only `opacity` and `transform`. Never width, height, top or left.

| What | Duration | Easing |
| --- | --- | --- |
| Hover, color, focus | 150ms (`duration-150`) | ease-out |
| Menus, popovers, small panels | 200ms (`duration-200`) | ease-out in, ease-in out |
| Dialogs, sheets | 200–300ms | ease-out |
| Scroll reveal (`Reveal`) | 500ms, 14px rise | built in |
| Opening logo animation (`LogoSplash`) | 1.5s in all, including a 300ms fade | built in |

- Scroll reveals: use `Reveal`. Stagger siblings with `delay` steps of
  0.05–0.1s, at most about 6 items. Above-the-fold content uses
  `immediate`.
- Opening animation: `LogoSplash` stacks up the logo when someone opens the
  site (owner decision, 2026-12-16). Once per browser tab, not on refresh,
  not between pages, not in /admin, and not under reduced motion. Keep it
  CSS only and never make it longer: people are waiting for the page.
- Hover lift: at most `-translate-y-0.5` or `scale-105` on icons.
- Looping animations (marquee, orbit, text flow, hero slides) are only for
  decoration, pause on hover where it makes sense, and **stop under
  `prefers-reduced-motion`** (add the class to the reduce block in
  `globals.css`).
- Nothing flashes more than 3 times a second.

---

## 14. Accessibility

Target: **WCAG 2.2 AA** on every page.

- Everything works with the keyboard in a logical order, with a visible
  focus ring. The skip link stays first in the page.
- Touch targets: **44×44px** for main controls, at least **24×24px** for
  anything clickable, with space between neighbours.
- Use real elements: `<button>` for actions, `<a>` for navigation, lists for
  lists, `<nav>`, `<main id="main">`, `<header>`, `<footer>`.
- Every section with a heading gets `aria-labelledby` pointing at it.
- Every image has `alt` (empty `alt=""` if decorative).
- Do not rely on color alone: pair color with an icon or text.
- Form fields: label, `aria-invalid`, `aria-describedby` (built into `Field`).
- Respect `prefers-reduced-motion`.
- Clickable things show the pointer cursor; disabled things show
  `not-allowed` (built into `globals.css`).
- Text can zoom to 200% without breaking the layout.

---

## 15. Writing

- Plain, professional English that a non-native speaker reads easily.
- Short sentences. Say what the person can do, not what the system did.
- Sentence case for everything, including titles, buttons and menu items.
- Use numbers as digits ("3 tracks", not "three tracks") in UI.
- Messages: say what happened and what to do next, in one short sentence:
  "The email could not be sent. Check that syntior.com is verified in Resend."
  No "Oops!", no exclamation marks, no error codes or stack traces.
- Login and security errors reveal nothing: "Incorrect email or password."
- No promises of jobs, payment or equity on the public site.

---

## 16. Pre-ship checklist

Run through this before calling any UI change done.

- [ ] Only tokens; no raw hex, no Tailwind palette colors, no `dark:`
- [ ] Only scale values; no `text-[...]`, `mt-[...]` or custom shadows
- [ ] Shared components used (`Button`, `Field`, `Section`, `Container`,
      `SectionHeading`, `PageHeader`), not restyled from outside
- [ ] One primary button per view; button sizes match section 7
- [ ] One `h1`; heading levels in order; sizes from the type scale
- [ ] Section titles come from `SectionHeading`/`PageHeader` and end in the blue full stop
- [ ] Icon tiles and accents are blue; no second accent color
- [ ] Hover, focus, disabled, loading, empty and error states exist
- [ ] Results shown as section 11 says (top-right toast or thank-you panel)
- [ ] Works at 375px, 768px, 1024px and 1440px; no sideways scroll
- [ ] Keyboard only: can reach and use everything; focus ring visible
- [ ] Contrast passes; images have `alt`; icon buttons have labels
- [ ] Reduced motion: nothing moves that should not
- [ ] Copy is sentence case, short and plain

---

## 17. Known drift (to fix)

Places where the code still breaks these rules. Fix them when touching the
file. Remove a line once fixed.

None known (last full audit 2026-12-14). When you find one, add it here.

Checked on 2026-12-14 and allowed as they are:

- Raw `<button>` in 12 files (chips, tabs, triggers, chat, menus). All have
  the global focus ring, a 24px+ target and the right `aria-*` state.
- Raw `<section>` in the home hero, community hero, service and technology
  page heroes, and the tech-stack marquee (full bleed).
- Fixed hex colors in the storage meter, activity chart, email previews,
  logo and Open Graph image (charts, meters, emails and brand art).
