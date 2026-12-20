# Handoff: Dark mode shipped; Ctrl+K command palette parked

**Generated**: 2026-10-10 18:56
**Branch**: master (in sync with origin/master)
**Status**: Ready for Review. Dark mode is committed and pushed. The command palette is committed, but on purpose it isn't mounted anywhere.

## Goal

Add extras to the portfolio. The user picked a **Ctrl+K command palette**, then asked for **dark mode**. After that they said to turn off Ctrl+K for now and ship only dark mode ("ปิดค้นหาแบบ ctrl+k ไปก่อน เอาแค่ dark mode ขึ้นไปก่อน").

## Completed

- [x] **Dark mode** (`05a5ad6`):
  - Google-style dark tokens on `.dark` in `app/globals.css`, using `@custom-variant dark`.
  - Inline head script so the page paints in the right theme from the start, with no flash.
  - Sun/moon toggle in the desktop navbar pill, and a "Light/Dark" tab in the mobile bottom bar.
  - A circular View Transition that grows out of the button.
  - Hardcoded `bg-white` replaced by `bg-card` or `bg-background`.
  - Near-black skill icons use `light-dark()`.
  - `pnpm build` and `tsc` passed.
  - Verified in Chrome: hero, About, Experience, Skills, GitHub graph, Listening, blog post.
- [x] **Command palette code** (`daf7ac2`, committed by the user): `components/CommandPalette.tsx`, `components/ui/command.tsx`, the `cmdk` dependency, and `lib/tools.ts`. `app/tools/index.tsx` now imports `TOOLS` from there. The section also gained `id="listening"`. Tested working in Chrome before it was unwired.

## Not Yet Done

- [ ] **Re-enable the palette when the user asks.** See "Resume Instructions". It is not mounted and has no navbar button.
- [ ] The mermaid diagram in `components/blog/BlogDiagram.tsx` has light colors hardcoded (`#FFFFFF`, `#E8F0FE`, …), so it stays light in dark mode. Not checked visually.
- [ ] Not reviewed for dark mode yet: `/tools`, `/qr`, `/urldecoder`, `/mc`, `/color`, `/event`, `/archive`, `/trade-gold`, `TiltedCard` tooltip, `review-year-2025` polaroids. They use tokens where they can, but some colors are hardcoded.
- [ ] `HANDOFF.md` was committed in `daf7ac2`. Ask the user before committing this updated version.

## Failed Approaches (Don't Repeat These)

- **`npx shadcn@latest add command` added bogus dependencies.** It imported `cn` from the npm package `"cn"` and installed `cn` and `radix-ui`. Fixed by changing the import to `@/lib/utils` and running `pnpm remove cn radix-ui`. Check `package.json` after any future `shadcn add`.
- **cmdk's default fuzzy filter**: typing "language" + Enter opened the Minecraft blog post, because the letters were spread through its title. Replaced it with a custom `filter`: every search word must be a substring of the keywords, and prefix matches score 1 vs 0.5.
- **The palette overflowed horizontally.** Long blog titles widened `DialogContent`, which is a `grid`, and clipped "Esc" and the footer. Fixed with `flex flex-col` on `DialogContent` and `min-w-0` on `Command`.
- **Installing packages while `pnpm dev` runs breaks the running server**: `Cannot find module '@tanstack/history' imported from …/@tanstack+start-server-core_<hash>/…`. pnpm renamed the hashed folder. Restart the dev server; nothing is wrong with the code.

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Theme stored in `localStorage` (`theme`) plus an inline script, not a cookie/SSR like locale | Simplest no-flash approach. `<html suppressHydrationWarning>` because the class differs from SSR. |
| No saved choice → follow OS `prefers-color-scheme`, and react live to OS changes | Respects the visitor's setting until they pick one. |
| `useTheme()` starts as `'light'` and corrects after mount | Avoids hydration mismatch in the toggle icon. |
| Mobile bottom bar: About / Work / Blog / Theme / Language | With the palette removed, mobile needed its own theme toggle. Max 5 tabs. |
| Palette kept in the repo but unmounted | The user wants it later. Only `app/__root.tsx` and `components/Navbar.tsx` wiring was removed. |
| Mermaid diagram left light | Hardcoded theme config. Fix separately if wanted. |

## Files to Know

| File | Why It Matters |
|------|----------------|
| `lib/theme.tsx` | `themeInitScript`, `setTheme(theme, origin?)`, `useTheme()` |
| `app/globals.css` | `@custom-variant dark`, `.dark { … }` tokens, `::view-transition-*` reset |
| `app/__root.tsx` | Inline theme `<script>` in `<head>`, `suppressHydrationWarning` |
| `components/Navbar.tsx` | `ThemeToggle` (desktop) and `MobileThemeToggle` |
| `components/CommandPalette.tsx` | Parked palette: `openCommandPalette()`, groups Navigate / Blog posts / Tools / Actions / Links |
| `lib/tools.ts` | Shared `TOOLS` list (used by `/tools` and the palette) |

## Code Context

```ts
// lib/theme.tsx
export type Theme = 'light' | 'dark'
export const themeInitScript: string            // inline <head> script
export function setTheme(theme: Theme, origin?: { x: number; y: number }): void
export function useTheme(): { theme: Theme; toggle: (origin?: { x: number; y: number }) => void }
// toggles fire window 'themechange' so every useTheme() instance stays in sync
```

```ts
// components/CommandPalette.tsx
export function openCommandPalette(): void      // dispatches window 'command-palette:open'
export default function CommandPalette()        // also binds Ctrl/⌘+K itself
```

Dark-only brand colours use CSS `light-dark()`. It needs `color-scheme`, which `.dark` sets:
```ts
{ name: 'Next.js', icon: SiNextdotjs, color: 'light-dark(#000000, #FFFFFF)' }
```

## Resume Instructions

**To re-enable the palette**, which was removed in `05a5ad6`:
1. `app/__root.tsx`: `import CommandPalette from '@/components/CommandPalette'`, then render `<CommandPalette />` right after `<Navbar />` inside `LocaleProvider`. It needs i18n and the router.
2. `components/Navbar.tsx`: add a `SearchButton` that calls `openCommandPalette()` and shows a `⌘K` / `Ctrl K` kbd. Detect the platform in `useEffect` to avoid a hydration mismatch. Put it before `<ThemeToggle className="mr-1" />` in the desktop pill.
   - Mobile: the bottom bar already has 5 tabs. Decide with the user before adding a 6th.
3. `pnpm dev`, then press Ctrl+K on `/`.
   - Expected: a dialog with a 4-colour strip and Navigate/Blog posts/Tools/Actions/Links. "language" + Enter switches the locale.
   - If Ctrl+K does nothing right after load: the page wasn't hydrated yet. Wait a few seconds and retry.

**To check dark mode:** `pnpm dev`, click the sun icon in the navbar.
- Expected: a dark circle grows from the button, and the choice survives a reload with no white flash.

## Warnings

- `CLAUDE.md` still describes Next.js. The app is **TanStack Start + Vite** (`app/__root.tsx`, `routeTree.gen.ts`, `vite dev`).
- The user often commits and pushes themselves. Don't commit or push without asking. A commit attempt this session was rejected and the user did it their own way.
- The user writes Thai and English mixed together. Reply in the same language they use.
- `localStorage` is per-origin, so a test server on :3001 does not share the theme with :3000. The `locale` cookie *is* shared across ports.
