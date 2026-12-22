---
name: human-crafted-web-design
description: Use when building or redesigning websites, landing pages, portfolios, or UI components that must avoid generic AI-generated aesthetics, SaaS template clichés, gradient-blob hero sections, emoji-icon grids, or monotonous rounded card layouts.
---

# Human-Crafted Web Design

## Overview

Generic AI-generated websites fail in predictable ways: centered hero pills with pulsing dots, blue-to-purple gradient headings over `blur-3xl` glow blobs, emojis used as UI icons, fake English SaaS kickers, and identical 3-column `rounded-2xl` card grids stacked down the page.

**Core principle:** Restraint, domain-authentic structure, and typographic hierarchy beat decorative effects. Lock the color budget, type roles, and layout rhythm before writing JSX or CSS.

## Design-First Gate (Required Before Writing UI Code)

State these four decisions explicitly before creating or editing components:

1. **Domain Archetype:** Name the real-world print, architectural, or software medium the site belongs to (e.g., editorial ledger, technical datasheet, print catalog, independent studio archive).
2. **60-30-10 Named Color Tokens:** Declare semantic CSS custom properties (`--paper`, `--sheet`, `--ink`, `--ink-muted`, `--rule`, `--accent`) in `globals.css`. Limit the primary accent to **one color covering <= 10% of the viewport**. Scope third-party brand colors (e.g., LINE green) strictly to their own action button.
3. **3-Role Typography:** Assign distinct families to three roles instead of using one sans-serif everywhere:
   - **Display (`--font-serif` / `--font-display`):** Headings and pull-quotes.
   - **Body (`--font-sans`):** UI copy, navigation, and forms.
   - **Tabular Mono (`--font-mono`):** Prices, order codes, indices (`01–09`), dates, and file extensions, always paired with `font-variant-numeric: tabular-nums`.
   - **Thai Script Rule:** Thai vowels and tone marks sit above and below consonants. Body copy MUST use `line-height: 1.75–1.85` (`1.85` for long-form articles), headings `1.25–1.4`, and `letter-spacing: 0` on Thai body text. Never pair Thai body text with a Latin-only display font without a matched Thai font.
   - See [references/thai-editorial-tokens.md](references/thai-editorial-tokens.md) for vetted Thai + Latin Google Fonts pairings, type scale, and 4 non-AI palettes.
4. **Signature Domain Element:** Define one structural component native to the business (e.g., ruled service ledger, job tracking docket, exhibition caption plate, spec sheet) rather than defaulting to generic cards.

## Asymmetric Layout Rhythm Patterns

Never place two consecutive sections with the same 3-column rounded card grid. Alternate structural patterns down the page:

| Section Role | Human-Crafted Pattern | Avoid |
| :--- | :--- | :--- |
| **Hero** | Asymmetric 12-column split (e.g., 7-col left-aligned display H1 + CTA, 1px vertical hairline, 5-col live specification sheet or quick lookup) | Centered pill badge + gradient H1 + `blur-3xl` glow |
| **Services / Capabilities** | Full-width ruled ledger index (`grid-cols-12 border-b`) with monospace index (`01`), title, scope, and right-aligned action (`↗`) | 6–9 rounded cards with giant emoji icons |
| **Portfolio / Work** | Exhibition plates with crisp `rounded-[2px]`–`rounded-[4px]` frames and print-style caption plates below the image | Heavy dark gradients over thumbnails + floating pills |
| **Process / Standards** | Sticky editorial split: 4-col sticky heading on left, 8-col numbered hairline-divided steps on right | 4 identical vertical cards with colored icon circles |
| **Testimonials** | Paper quote slips (`1px` border, monochrome or muted brass stars, tabular date, plain attribution) | Rainbow gradient avatar circles (`from-violet-500 to-purple-600`) |
| **Forms / Tracking** | Project brief slip or job docket receipt with hairline inputs, dashed tear-lines (`border-dashed`), and monospace preview | Generic centered glassmorphism modal card |

## Strict Anti-AI Ban List

| Banned AI Slop Signal | Human-Crafted Replacement |
| :--- | :--- |
| `bg-clip-text text-transparent` gradient headings | Solid high-contrast ink (`var(--ink)`); create emphasis with scale, weight, or serif/sans contrast |
| Decorative `blur-3xl` glow blobs behind sections | Clean surface contrast (`--paper` vs `--paper-subtle`) and `1px` hairline rules |
| Default indigo/purple SaaS gradients (`from-blue-600 to-indigo-600`, `via-indigo-*`, `via-purple-*`) | Named semantic tokens adhering to the 60-30-10 color budget |
| UI emojis as icons in headings, nav, cards, or badges (`✨ 🚀 📊 📄 🎉`) | Monospace indices (`01`, `XLSX`, `SAV`), thin-stroke SVGs, or typography alone |
| Floating centered pill badges with `animate-pulse` above H1 | Left-aligned monospace kicker, hairline rule, or numbered chapter label |
| Fake English SaaS kickers above non-English copy (`WHY CHOOSE US`, `SIMPLE WORKFLOW`, `FEATURED SHOWCASE`) | Direct natural language in the site's primary language or numbered indices (`01 — บริการหลัก`) |
| Monotonous `rounded-2xl`/`rounded-3xl` card grids repeated across sections | Sharp or subtle radii (`0px`–`4px`) with alternating ledger, split, and plate layouts |
| Monogram-in-a-gradient-box logos (`JW` inside a blue-purple rounded square) | Typographic wordmark with a vertical hairline and concise descriptor |

## Common Rationalizations

| Excuse | Reality |
| :--- | :--- |
| "One subtle `blur-3xl` glow adds depth to the hero." | It immediately signals a default AI template. Use tonal surface shifts and crisp typography instead. |
| "Emojis help users scan service categories faster." | Emojis break visual authority and render inconsistently across OSes. Use monospace category codes (`01`, `XLSX`, `DOCX`) or clean stroke icons. |
| "English uppercase kickers look modern above Thai headings." | Boilerplate English kickers (`WHY CHOOSE US`) read like an untranslated SaaS template. Write concise Thai labels or numbered indices. |
| "A gradient headline makes the hero stand out." | Solid ink at generous scale with strong whitespace has higher contrast and far stronger editorial authority. |

## Automated Anti-AI Audit

Run the bundled Node.js scanner on the source directory before finishing any frontend task:

```bash
node scripts/audit-ai-slop.js src
```

To scan only customer-facing pages while excluding internal `/admin/` routes:

```bash
node scripts/audit-ai-slop.js src --public-only
```

- **Exit `0`:** Zero violations detected.
- **Exit `1`:** Prints exact `file:line [rule]` matches for gradient headings, `blur-3xl` blobs, indigo/purple SaaS gradients, UI emojis, and fake English SaaS kickers. Fix all reported lines before delivering.

## Pre-Delivery Self-Critique Checklist

- [ ] **Tokens locked:** Colors use named CSS custom properties with a single accent (<= 10% area).
- [ ] **Typography verified:** 3 distinct roles loaded; Thai body `line-height >= 1.75`; numbers/codes use `tabular-nums`.
- [ ] **Rhythm varied:** No two adjacent sections repeat the same card grid structure.
- [ ] **Zero AI slop:** `node scripts/audit-ai-slop.js src` exits `0`.
- [ ] **Real empty states:** Missing thumbnails render typographic specimen covers (index + label on subtle grid), never a giant emoji box.
- [ ] **Responsive check:** Inspected on both desktop (`1440px`) and mobile (`375px–390px`) with no horizontal overflow or clipped Thai diacritics.
