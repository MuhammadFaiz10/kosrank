# Brick — Real Estate & Architectural Webflow Template (`design.md`)

**Source Reference:** `https://brick-template.webflow.io/` (Designed by Nixar)  
**Archetype:** Clean Editorial Real Estate & Property Search Portal  
**Visual Signature:** Full-width top search navbar (`Search house, apartment, villa...`), full-bleed bedroom/interior hero background with dark gradient overlay, sharp-cornered (`0px` radius) white outlined CTA button (`Explore Properties ->`), floating sharp-cornered white search card with bright sky-blue (`#42B4FF`) `Search Property` button, and clean architectural cards.

---

## 1. Color Palette & Tokens

| Token Name | Hex Value | Usage & Role |
| :--- | :--- | :--- |
| `--bg-primary` | `#FFFFFF` | Navbar, floating hero search box, page background, property & review cards |
| `--bg-secondary` | `#F5F5F5` | Search input background in navbar, alternating subtle section surfaces |
| `--accent-sky` | `#42B4FF` | Primary `Search Property` CTA button inside the hero search card |
| `--accent-sky-hover` | `#2AA3F5` | Hover state for primary search CTA |
| `--bg-dark` | `#111111` | Footer background, dark construction banner, Sale tags |
| `--text-primary` | `#111111` | Brand wordmark `BRICK`, headings (H2–H3), phone number, menu text, card titles |
| `--text-secondary` | `#555555` | Body paragraphs, property descriptions, review text |
| `--text-muted` | `#888888` | Search placeholders (`Search house, apartment, villa...`), dates, read times |
| `--text-inverse` | `#FFFFFF` | Hero H1, hero subtitle, hero outlined button text, dark banner & footer text |
| `--border-hairline` | `#E5E5E5` | 1px crisp architectural dividers (navbar right border before `Menu`, inputs, cards) |

---

## 2. Typography

* **Primary Font Family:** `'Inter'`, sans-serif (`400`, `500`, `600`, `700`) — clean neo-grotesque with tight tracking on display headings and geometric uppercase wordmark (`BRICK` with three ascending vertical bars logo).

### Type Scale
| Role | Desktop Size | Mobile Size | Line Height | Weight |
| :--- | :--- | :--- | :--- | :--- |
| **Brand Wordmark** | `1.375rem` (22px) | `1.25rem` (20px) | `1.0` | `700` (Uppercase) |
| **Hero H1** | `3.75rem` (60px) | `2.25rem` (36px) | `1.12` | `500` / `600` |
| **Section H2** | `2.5rem` (40px) | `1.875rem` (30px) | `1.18` | `500` / `600` |
| **Card H3** | `1.25rem` (20px) | `1.125rem` (18px) | `1.3` | `600` |
| **Body & Inputs** | `0.875rem–1rem` (14–16px) | `0.875rem` (14px) | `1.6` | `400` |

---

## 3. Exact Layout & Component Blueprint (Matching Reference Screenshot)

1. **Top Navigation Bar (`height: 68px`, `border-bottom: 1px solid #E5E5E5`):**
   * **Left:** Vertical 3-bar ascending icon + bold uppercase **`BRICK`** logo.
   * **Center (Flex-1):** Wide rectangular search input (`#F5F5F5` background, `height: 40px`) with placeholder `Search house, apartment, villa...` and right-aligned magnifying glass icon.
   * **Right:** Phone link with handset outline icon `(808) 555-0111` separated by a full-height vertical `1px solid #E5E5E5` divider from the right-most `Menu` button (two horizontal lines icon + `Menu` label) that opens the full-width navigation drawer.
2. **Full-Bleed Interior Hero Section:**
   * Full-width background photograph of a sunlit modern bedroom with large windows overlooking greenery and city buildings, overlaid with a subtle left-to-right dark tint (`rgba(0,0,0,0.38)` to `rgba(0,0,0,0.12)`) for high white-text legibility.
   * **Left-Aligned Content Column:**
     * White H1 (`Building Excellence in Real Estate Dynamics`) on two lines.
     * White subtitle (`Where we redefine the essence of luxurious living through a seamless blend of masterful construction and architectural opulence.`).
     * Sharp-cornered (`0px` border-radius) transparent button with `1px solid rgba(255,255,255,0.65)` border: `Explore Properties  →`.
     * **Floating White Search Card (`background: #FFFFFF`, `border-radius: 0px`, `padding: 28px 32px`):**
       * Bottom-bordered input row with location pin icon + `Search house, apartment, villa...`.
       * Full-width sharp-cornered sky-blue button (`#42B4FF`) labeled `Search Property` in `#111111` medium text.
       * Bottom stat row with outline icons: `12k Listed Properties` and `20+ Years of Experience`.
3. **Subsequent Editorial & CMS Sections:**
   * **About Section:** Asymmetric two-row editorial layout (`Living well, loving comfort — Where every moment is crafted for ultimate well-being and joy.` + `About us` outlined button, followed by `Building excellence in real estate dynamics` + solar/engineering copy).
   * **Popular Properties (`Stylish Comfort`):** 2×2 grid (`Elysian Heights Residences` `$199,000`, `Elite Haven Estates` `$150,000`, `Azure Shores Retreat` `$189,990`, `Urban Vista Residences` `$650.00 /month`) + `View All Properties`.
   * **What We Do (`Inspiration`):** 3-column architectural pillars (`Innovative Design`, `Precision Construction`, `Future-Forward Living`).
   * **Latest Properties (`New Arrivals`):** 3×2 CMS grid with interactive live search filtering connected to both the navbar search bar and the hero `Search Property` card.
   * **Testimonials:** Featured sustainability quote (`I appreciate ComfortLux's commitment to sustainability.`) + 3×2 review grid (`Leslie Alexander`, `Cameron Williamson`, `Savannah Nguyen`, `Marvin McKinney`, `Darlene Robertson`, `Brooklyn Simmons`).
   * **Achievements & Construction Banner:** 4-column metrics + dark showcase banner (`Exploring Our Unparalleled Construction Achievements`).
   * **News & Articles (`New Update`):** 4-column editorial blog grid (`Dec 2, 2023` & `Nov 30, 2023`).
   * **FAQ (`Faq's`):** 2-column split with 5 expandable hairline accordion items.
   * **Contact & Dark Footer:** Agent cards (`Esther Howards`, `Bessie Cooper`, `Cameron`), inquiry form, and `#111111` footer.