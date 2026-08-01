---
name: CODISEC Governance System
colors:
  surface: '#f7f9fc'
  surface-dim: '#d8dadd'
  surface-bright: '#f7f9fc'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f7'
  surface-container: '#eceef1'
  surface-container-high: '#e6e8eb'
  surface-container-highest: '#e0e3e6'
  on-surface: '#191c1e'
  on-surface-variant: '#454652'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f4'
  outline: '#767683'
  outline-variant: '#c6c5d4'
  surface-tint: '#4c56af'
  primary: '#000666'
  on-primary: '#ffffff'
  primary-container: '#1a237e'
  on-primary-container: '#8690ee'
  inverse-primary: '#bdc2ff'
  secondary: '#4355b9'
  on-secondary: '#ffffff'
  secondary-container: '#8596ff'
  on-secondary-container: '#11278e'
  tertiary: '#001e24'
  on-tertiary: '#ffffff'
  tertiary-container: '#00353d'
  on-tertiary-container: '#00a6bc'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e0e0ff'
  primary-fixed-dim: '#bdc2ff'
  on-primary-fixed: '#000767'
  on-primary-fixed-variant: '#343d96'
  secondary-fixed: '#dee0ff'
  secondary-fixed-dim: '#bac3ff'
  on-secondary-fixed: '#00105c'
  on-secondary-fixed-variant: '#293ca0'
  tertiary-fixed: '#a1efff'
  tertiary-fixed-dim: '#44d8f1'
  on-tertiary-fixed: '#001f25'
  on-tertiary-fixed-variant: '#004e59'
  background: '#f7f9fc'
  on-background: '#191c1e'
  surface-variant: '#e0e3e6'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  headline-md-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 20px
  margin: 40px
---

## Brand & Style
The design system is engineered for civic responsibility, transparency, and administrative efficiency. It targets government officials and public safety analysts who require a high-reliability environment for decision-making. 

The aesthetic follows a **Corporate / Modern** approach with a focus on institutional authority. It prioritizes clarity over decoration, using a structured layout that feels secure and established. The visual language conveys stability through a deep indigo primary palette, while maintaining a clean, breathable interface through generous whitespace and subtle borders. The emotional response is one of trust, precision, and public service.

## Colors
The color strategy is anchored by "Institutional Indigo" (#1a237e), providing a foundation of seriousness and official weight. 

- **Primary & Secondary:** Used for navigation, primary actions, and branding elements. 
- **Neutrals:** A range of cool grays (from #F5F7FA to #212121) manages information density without fatigue.
- **Functional Palette:** Standardized status colors for alerts (Red), warnings (Amber), and successes (Green).
- **Heatmap Scale:** A specific 5-step gradient from pale amber to deep blood-red is reserved for data visualization and geographic risk mapping, ensuring immediate cognitive recognition of high-intensity areas.

## Typography
This design system utilizes **Inter** for all roles to ensure maximum legibility and a neutral, systematic tone. 

The type hierarchy is optimized for data-heavy desktop views. **Headlines** use semi-bold weights with slight negative letter spacing to feel compact and authoritative. **Body text** defaults to 14px (body-md) for data tables and sidebars to maximize information density, while using 16px (body-lg) for documentation or report reading. **Labels** are rendered in all-caps with increased letter spacing for clear categorization of metadata.

## Layout & Spacing
The layout follows a **Fixed-Fluid hybrid grid**. The sidebar is fixed at 280px, while the main content area utilizes a 12-column fluid system.

- **Desktop:** 12 columns, 20px gutters, 40px external margins.
- **Density:** Medium-high. Components use 8px (sm) or 16px (md) internal padding to maintain a professional "tightness" without feeling cluttered.
- **Alignment:** All elements must align to a 4px baseline grid to maintain vertical rhythm in complex data tables and dashboards.

## Elevation & Depth
Hierarchy is established through **Tonal Layers** and **Low-Contrast Outlines** rather than aggressive shadows.

- **Level 0 (Background):** The base canvas uses the Neutral surface (#F5F7FA).
- **Level 1 (Cards/Sections):** White surfaces (#FFFFFF) with a 1px border in a soft gray (#E0E0E0).
- **Level 2 (Popovers/Modals):** White surfaces with a very soft, diffused ambient shadow (0px 4px 20px rgba(0, 0, 0, 0.05)) to suggest focus.
- **Interactive States:** Hovering over clickable items produces a subtle fill change (Neutral-100) or a primary-colored hair-line border.

## Shapes
The design system adopts a **Soft** shape language. 

Standard components (inputs, buttons, cards) use a **0.25rem (4px)** corner radius. This choice strikes a balance between the rigid "sharp" corners of legacy government software and the overly "playful" roundedness of consumer apps. It maintains a serious, architectural feel while appearing modern and accessible. Large containers or modals may scale up to **0.5rem (8px)** to soften the visual impact of large layout shifts.

## Components
- **Buttons:** Primary buttons use the Institutional Indigo fill with white text. Secondary buttons use a ghost style with a 1px Indigo border. Padding is strictly horizontal (16px) to maintain a formal profile.
- **Data Tables:** High-density. Row height is fixed at 48px. Header cells use `label-md` typography with a subtle background tint (#F9FAFB).
- **Input Fields:** Outlined style. The border turns Primary Indigo on focus with a 2px stroke. Error states use Functional Red for both the border and the helper text.
- **Chips/Badges:** Used for status. They utilize a "Soft Fill" approach: a desaturated version of the functional color for the background with a high-contrast version for the text (e.g., Light Red background with Dark Red text for "High Alert").
- **Cards:** Used as containers for dashboard widgets. They feature a 1px stroke, no shadow, and a 16px padding. Titles inside cards always use `title-lg`.
- **Maps:** Geographic interfaces should use a "Silver" or "Light Gray" base map style to ensure the Amber-to-Red heatmaps and Primary Indigo markers remain the focal point.