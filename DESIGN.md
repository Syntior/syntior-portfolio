# Syntior design rules

These are the rules for every screen on syntior.com and in /admin. Follow
them for all UI work: new pages, new components, restyles and fixes.

## 0. Before you build: ask when unsure

- Read this file before writing or changing any UI.
- **If a request goes against a rule here, or this file does not cover it,
  stop and ask the owner before building.** Do not guess, and do not invent
  a new pattern (a new color, a new kind of popup, a new button style). Say
  which rule is in question and suggest an option that fits these rules.
- Reuse what exists first: `src/components/ui/*`, `src/components/forms/*`,
  `Container`, the color tokens in `src/app/globals.css`.
- If the owner agrees to a new rule or an exception, add it to this file in
  the same change, so the next person follows it too.

## 1. Notifications (toasts)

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

Writing the message:

- Say what happened and what to do next, in one short sentence:
  "The email could not be sent. Check that syntior.com is verified in Resend."
- Plain English, sentence case, ends with a full stop. No "Oops!", no
  exclamation marks, no error codes or stack traces.
- Login and security errors reveal nothing: "Incorrect email or password."

## 2. Color

- Light theme only. Do not add `dark:` styles.
- Use tokens, never raw hex or Tailwind palette colors in components:
  `bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`,
  `bg-secondary`, `border-border`, `text-primary`, `bg-primary`,
  `text-destructive`, `text-success`, `text-warning`, `ring-ring`.
- One accent color: blue `primary`. Do not add another brand color.
- Status colors mean one thing each: `destructive` = error or delete,
  `success` = done or healthy, `warning` = needs attention. Never use them
  for decoration.
- Exceptions (already agreed): email previews copy the email's own colors;
  charts and meters may use their own fill colors; the dark footer.
- Every text/background pair must pass WCAG AA (4.5:1 for text).

## 3. Typography

- **Inter** (`font-sans`, the default) for body text and UI.
- **Outfit** (`font-brand`) for the wordmark, headings and big buttons.
- **JetBrains Mono** (`font-mono`) for small labels, tags and code only,
  never for paragraphs.
- Headings: `font-semibold tracking-tight text-balance`. Page titles scale
  up with breakpoints (for example `text-4xl sm:text-5xl`).
- Body text 16px (`text-base`); helper text `text-sm` or `text-xs` in
  `text-muted-foreground`.
- Sentence case everywhere ("Change password", not "Change Password").

## 4. Layout and spacing

- Wrap page content in `Container` (max width `6xl`, gutters
  `px-4 sm:px-6 lg:px-8`).
- Use the Tailwind spacing scale only (multiples of 4px). No `mt-[13px]`.
- Sections: `py-12 sm:py-16` is the default rhythm.
- Corners: `rounded-lg` for inputs and buttons, `rounded-xl` for cards,
  `rounded-2xl` for dialogs, `rounded-full` for avatars and pills.
- Cards: `rounded-xl bg-card p-6 ring-1 ring-border` (no heavy shadows;
  `shadow-lg` is for floating things only: menus, dialogs, toasts).
- Mobile first. Check every screen at 375px wide and at desktop width.

## 5. Components

- Buttons: use `<Button>`. `default` (blue) for the main action, **one per
  view**; `outline` or `secondary` for other actions; `destructive` for
  delete; `ghost` for icon-only buttons; `link` for text links.
- While a form is sending, disable its submit button and change its label
  ("Save" becomes "Saving…").
- Icons: `lucide-react` only, with `aria-hidden="true"`. In buttons, put
  `data-icon="inline-start"` on the icon. Icon-only buttons need an
  `sr-only` label.
- Dialogs, dropdown menus, sheets: Radix (`radix-ui`), never hand-made.
- In a dropdown menu, run the action from the item's `onSelect`. Do not put
  a submit button inside a menu item: the menu closes before the click lands
  (this is why Sign out once did nothing).

## 6. Forms

- A visible label above every field. Required fields marked with a blue `*`
  and a note "Fields marked * are required."
- Validate on the client with the same zod schema the server uses
  (`useValidatedForm`), and again on the server.
- Field errors go under the field (see section 1); form-level results go to
  a top-right notification.
- Keep what the person typed after an error. Never clear a form on failure.
- Use the right `type` and `autoComplete` on inputs.

## 7. Accessibility

- Everything works with the keyboard, with a visible focus ring.
- Every image has `alt` (empty `alt=""` if decorative).
- Do not rely on color alone: pair color with an icon or text.
- Respect `prefers-reduced-motion`; animations are short and subtle.
- Clickable things show the pointer cursor; disabled things show
  `not-allowed`.

## 8. Writing

- Plain, professional English that a non-native speaker reads easily.
- Short sentences. Say what the person can do, not what the system did.
- No promises of jobs, payment or equity on the public site.
