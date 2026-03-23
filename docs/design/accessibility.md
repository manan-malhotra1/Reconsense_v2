# Accessibility

ReconSense aims to be usable by people with disabilities. This doc states targets and patterns for accessibility (a11y). Implementation should follow WCAG and support keyboard and assistive technologies.

---

## 1. Target: WCAG 2.1 Level AA

- **Target compliance:** WCAG 2.1 Level AA for all user-facing UI (dashboard, exception resolution, config, audit, CFO view).
- **Scope:** All critical user flows: login, dashboard, batch and exception list/detail, propose/approve, config (partner, rules, tolerance), audit log, CFO dashboard. Content that is generated dynamically (tables, toasts, modals) must meet the same level.
- **Exceptions:** Legacy or third-party content (e.g. embedded partner docs) may be documented as exceptions until remediated.

---

## 2. Keyboard navigation

- **Full keyboard access:** All interactive elements (links, buttons, form controls, tabs, modals) reachable and operable via keyboard (Tab, Shift+Tab, Enter, Space, Arrow keys where appropriate).
- **Focus order:** Logical focus order (e.g. top bar → filters → main content → sidebar). No focus traps except inside modals (trap focus until modal is closed; return focus to trigger on close).
- **Focus visible:** Clear focus indicator (e.g. 2px outline or ring) on all focusable elements. Do not remove focus outline without a visible replacement.
- **Shortcuts (optional):** Document global shortcuts (e.g. “/” for search) in help or settings; ensure they don’t conflict with assistive tech or browser.

---

## 3. Screen reader support

- **Semantic HTML:** Use correct elements (e.g. `<button>`, `<a>`, `<nav>`, `<main>`, `<table>` with `<th>`/`<td>`). Avoid div/span for buttons or links.
- **Labels:** Every form control has a visible or programmatic label (`<label>`, `aria-label`, or `aria-labelledby`). No placeholder-only labels.
- **Live regions:** Use `aria-live="polite"` (or `assertive` for urgent) for dynamic content: success toasts, error messages, loading completion. Keep announcements concise.
- **Tables:** Tables have `<th>` with `scope`; complex tables use `aria-describedby` or caption. Sortable columns announce sort state.
- **Modals:** Modal has `role="dialog"`, `aria-modal="true"`, and `aria-labelledby` (title). Focus moves to dialog on open; focus trapped; focus returns to trigger on close.
- **Status and errors:** Error messages associated with fields (`aria-describedby` or `aria-errormessage`). Required fields use `aria-required="true"`.

---

## 4. Color and contrast

- **Contrast:** Text and UI components meet WCAG AA contrast (4.5:1 for normal text, 3:1 for large text and UI components). Use [Design system](design_system.md) tokens; verify contrast for primary, success, error, warning.
- **Not color alone:** Do not convey information by color only (e.g. state “open” vs “closed” uses icon or text as well as color).
- **Focus:** Focus indicator has sufficient contrast against background (3:1).

---

## 5. Motion and animation

- **Reduce motion:** Respect `prefers-reduced-motion: reduce` (e.g. disable or shorten non-essential animations). No auto-playing motion that cannot be paused.
- **No flashing:** Avoid content that flashes more than 3 times per second (seizure risk).

---

## 6. Testing and validation

- **Manual:** Test critical flows with keyboard only and with one screen reader (e.g. NVDA, VoiceOver).
- **Automated:** Run a11y checks in CI (e.g. axe-core, Lighthouse) on key pages; fix critical/serious issues before release.
- **Document:** Known limitations and roadmap for a11y fixes (e.g. in this doc or changelog).

---

## References

- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/) (quick reference)
- [Design system](design_system.md) (colors, components)
- [Error and empty states](error_and_empty_states.md) (announcing errors)
- [UI patterns](ui_patterns.md)
