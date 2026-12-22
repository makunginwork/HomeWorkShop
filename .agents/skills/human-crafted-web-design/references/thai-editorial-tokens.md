# Thai Editorial Typography & Non-AI Color Tokens

Reference guide for pairing Thai + Latin Google Fonts, setting readable Thai type scales, and applying 60-30-10 semantic color palettes without falling back to default SaaS styles.

---

## 1. Google Fonts Pairings (Thai + Latin)

### Pairing A: Editorial Paper & Ledger (Publishing, Consulting, Academic, Finance)
- **Display / Headings:** `Noto Serif Thai` (`600`, `700`)
- **Body / UI:** `Anuphan` (`400`, `500`, `600`)
- **Tabular Data / Codes:** `JetBrains Mono` (`400`, `500`, `600`)

```tsx
import { Anuphan, Noto_Serif_Thai, JetBrains_Mono } from "next/font/google";

const anuphan = Anuphan({
  weight: ["400", "500", "600"],
  subsets: ["thai", "latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSerifThai = Noto_Serif_Thai({
  weight: ["600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});
```

### Pairing B: Swiss Technical Archive (Data Platforms, Engineering, Tools, Dashboards)
- **Display & Body:** `IBM Plex Sans Thai` (`400`, `500`, `600`, `700`)
- **Tabular Data / Codes:** `IBM Plex Mono` (`400`, `500`, `600`)
- **Why it works:** Crisp grotesque proportions designed specifically alongside Latin IBM Plex; holds alignment cleanly in dense tables and 12-column grids.

### Pairing C: Warm Craft Desk (Independent Studios, Long-Form Thai Blogs, Service Brands)
- **Display / Headings:** `Anuphan` (`500`, `600`, `700`)
- **Long-Form Body:** `Sarabun` (`400`, `500`, `600`)
- **Tabular Data / Codes:** `JetBrains Mono` (`400`, `500`)
- **Why it works:** `Anuphan` gives contemporary geometric warmth for headings and buttons while `Sarabun` maximizes reading comfort across multi-paragraph Thai prose.

---

## 2. Thai + Latin Type Scale & Vertical Rhythm

Thai script stacks vowels and tone marks above (`ิ ี ึ ื ั ่ ้ ๊ ๋`) and below (`ุ ู`) consonants. Tight Latin line-heights clip or collide diacritics.

| Role | Size | Line Height | Letter Spacing | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Display H1** | `clamp(2rem, 4.2vw, 3.5rem)` | `1.25 – 1.35` | `-0.01em` (Latin) / `0` (Thai) | Left-aligned in asymmetric heroes; solid ink only |
| **Section H2** | `clamp(1.5rem, 2.6vw, 2.25rem)` | `1.3 – 1.4` | `0` | Pair with numbered index or hairline rule |
| **Subsection H3** | `1.125rem – 1.25rem` | `1.45` | `0` | `font-weight: 600` |
| **Lead Paragraph** | `1.0625rem – 1.125rem` | `1.75` | `0` | Max width `58ch` |
| **Body Copy** | `0.9375rem – 1rem` (`15–16px`) | `1.75 – 1.85` | `0` | Never below `1.75` for Thai paragraphs; max width `65ch` |
| **Long-Form Article** | `1.0625rem` (`17px`) | `1.85 – 1.9` | `0` | Generous paragraph spacing (`1.25em` between `<p>`) |
| **Meta / Caption** | `0.75rem – 0.8125rem` | `1.6` | `0.02em` (uppercase Latin) / `0` (Thai) | Muted ink (`var(--ink-muted)`) |
| **Tabular Mono** | `0.75rem – 0.875rem` | `1.5` | `0.02em` | Always apply `font-variant-numeric: tabular-nums` |

### Core Typography Utilities

```css
.font-editorial {
  font-family: var(--font-serif), Georgia, serif;
}

.font-ledger {
  font-family: var(--font-mono), ui-monospace, SFMono-Regular, monospace;
  font-variant-numeric: tabular-nums;
}
```

---

## 3. Four Non-AI Color Palettes (60-30-10 Rule)

Each palette allocates **60% neutral ground/surface**, **30% ink & structural hairlines**, and **<= 10% single accent**.

### Palette 1: Editorial Paper & Ledger
*Best for consulting studios, academic services, accounting, publishing, legal/advisory.*

```css
:root {
  --paper: #F7F5F0;
  --sheet: #FCFBF8;
  --paper-subtle: #EFECE4;
  --ink: #161615;
  --ink-muted: #5C5852;
  --ink-faint: #8C867D;
  --rule: rgba(22, 22, 21, 0.14);
  --rule-strong: rgba(22, 22, 21, 0.45);
  --accent: #B83A2D; /* Vermilion seal red */
}
```

### Palette 2: Swiss Technical Archive
*Best for data engineering, analytics portfolios, developer documentation, B2B tools.*

```css
:root {
  --paper: #FAFAFA;
  --sheet: #FFFFFF;
  --paper-subtle: #F1F1F3;
  --ink: #111111;
  --ink-muted: #52525B;
  --ink-faint: #71717A;
  --rule: #E4E4E7;
  --rule-strong: #27272A;
  --accent: #0047AB; /* Industrial cobalt */
}
```

### Palette 3: Warm Craft Desk
*Best for independent makers, boutique agencies, wellness, hospitality, personal portfolios.*

```css
:root {
  --paper: #F4F1EA;
  --sheet: #FAF8F4;
  --paper-subtle: #EAE4D7;
  --ink: #1F1D1A;
  --ink-muted: #5E584F;
  --ink-faint: #8A8277;
  --rule: #E2DDD3;
  --rule-strong: #4A453D;
  --accent: #1F4E3D; /* Deep pine green */
}
```

### Palette 4: Dark Atelier
*Best for architecture, photography, film/audio studios, luxury product showcases.*

```css
:root {
  --paper: #121211;
  --sheet: #1A1A18;
  --paper-subtle: #222220;
  --ink: #F2EFE9;
  --ink-muted: #A8A298;
  --ink-faint: #736E66;
  --rule: rgba(242, 239, 233, 0.14);
  --rule-strong: rgba(242, 239, 233, 0.42);
  --accent: #C86D44; /* Terracotta copper */
}
```

---

## 4. Surface & Radius Discipline

- **Hairline borders over drop shadows:** Prefer `1px solid var(--rule)` over `shadow-lg` / `shadow-xl`.
- **Crisp geometry:** Use `0px`, `2px`, `3px`, or `4px` (`rounded-[3px]`) for cards, buttons, and inputs in editorial/technical interfaces. Reserve pill radii (`rounded-full`) strictly for tiny status dots or explicit toggle switches—never hero announcement banners.
- **Third-party brand accents:** If a site requires a branded messenger button (e.g., LINE `#06C755`), keep it confined to that button or a small indicator dot so it never hijacks the 60-30-10 palette.
