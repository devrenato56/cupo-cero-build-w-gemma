---
name: Institutional Trust
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#454652'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#767683'
  outline-variant: '#c6c5d4'
  surface-tint: '#4c56af'
  primary: '#000666'
  on-primary: '#ffffff'
  primary-container: '#1a237e'
  on-primary-container: '#8690ee'
  inverse-primary: '#bdc2ff'
  secondary: '#7e5700'
  on-secondary: '#ffffff'
  secondary-container: '#feb300'
  on-secondary-container: '#6a4800'
  tertiary: '#071e27'
  on-tertiary: '#ffffff'
  tertiary-container: '#1e333c'
  on-tertiary-container: '#859ba6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e0e0ff'
  primary-fixed-dim: '#bdc2ff'
  on-primary-fixed: '#000767'
  on-primary-fixed-variant: '#343d96'
  secondary-fixed: '#ffdeac'
  secondary-fixed-dim: '#ffba38'
  on-secondary-fixed: '#281900'
  on-secondary-fixed-variant: '#604100'
  tertiary-fixed: '#cfe6f2'
  tertiary-fixed-dim: '#b4cad6'
  on-tertiary-fixed: '#071e27'
  on-tertiary-fixed-variant: '#354a53'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 30px
  body-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  label-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  margin-mobile: 20px
  gutter: 16px
  touch-target-min: 56px
  stack-lg: 32px
---

## Brand & Style

The design system is engineered for a demographic that values stability, authority, and ease of use. Targeting Peruvian merchants aged 40-60, the aesthetic avoids the frantic "emergency" visuals typical of safety apps. Instead, it adopts a **Corporate / Modern** style with a focus on institutional reliability. 

The emotional goal is "calm under pressure." The UI should feel like a digital extension of a trusted government office—sturdy, transparent, and non-threatening. High-contrast elements and generous negative space ensure that users experiencing stress can navigate the interface without cognitive overload. There are no decorative flourishes; every element serves a functional purpose in the reporting process.

## Colors

The palette is anchored by a deep **Institutional Blue**, chosen to evoke the presence of law enforcement and official state entities. 

- **Primary Blue (#1A237E):** Used for headers, primary actions, and branding to establish authority.
- **Amber Accent (#FFB300):** Reserved exclusively for warnings or items requiring attention. This replaces "Red" to avoid triggering panic.
- **Surface Neutrals (#F5F5F5):** The background is kept off-white to reduce screen glare and improve long-form reading comfort.
- **High-Contrast Text (#212121):** Essential for the target age group, ensuring maximum legibility against light backgrounds.

## Typography

This design system utilizes **Inter** for its systematic, utilitarian clarity. The type scale is intentionally oversized to accommodate age-related vision changes. 

- **Readability First:** The base body size is set to 20px for primary information.
- **Hierarchy:** Clear weight distinctions (700 for headlines, 400 for body) ensure that the user’s eye is led through the reporting flow step-by-step.
- **Line Height:** Tightening the leading is avoided; generous line height (1.5x) is used to ensure lines of text are easily trackable.

## Layout & Spacing

The layout follows a **Fluid Grid** model optimized for handheld mobile devices. 

- **Safe Margins:** A 20px horizontal margin is enforced to prevent content from touching device edges, which can be difficult for some users to interact with.
- **Rhythm:** An 8px base unit drives all spacing. For the target demographic, vertical spacing between disparate sections is increased (32px) to clearly separate distinct tasks.
- **Touch Targets:** All interactive elements (buttons, inputs, tabs) must have a minimum height of 56px to accommodate varying levels of manual dexterity.

## Elevation & Depth

To maintain an "institutional" feel, this design system avoids complex shadows or translucency. Instead, it uses **Tonal Layers** and **Low-Contrast Outlines**.

- **Cards:** Use a 1px border (#E0E0E0) instead of heavy shadows. This provides a clear "container" feel without looking like a "game" or "social media" app.
- **Primary Buttons:** May use a subtle, high-opacity bottom shadow to give a "physical" pressable quality (Skeuomorphic light-touch), reinforcing that the action is significant.
- **Depth:** The background is the lowest layer (#F5F5F5), cards sit on top in pure white (#FFFFFF), and active modal elements sit on top of a 40% black scrim.

## Shapes

The shape language uses **Rounded** corners (8px / 0.5rem) to strike a balance between friendly and formal. 

- **Standard Elements:** Buttons and input fields use 8px corners. This is enough to feel modern and "soft" without appearing overly youthful or playful.
- **Containers:** Large cards and notification banners follow the same 8px rule for consistency. 
- **Icons:** Icons should be enclosed in circular or rounded-square containers to emphasize their role as distinct touch points.

## Components

### Buttons
- **Primary:** Giant, full-width buttons with a minimum height of 56px. Background: #1A237E, Text: #FFFFFF.
- **Secondary:** Outlined buttons with a 2px stroke of #1A237E. Used for "Back" or "Cancel" actions.

### Cards
- Large, white containers with 24px internal padding. Used to group form sections (e.g., "Step 1: Contact Details"). They should feel heavy and stable.

### Form Fields
- Labels must always be visible (never floating placeholders only).
- Input boxes have a light gray background and a 2px bottom border that turns Primary Blue when focused.

### Navigation
- **Bottom Bar:** 3 large tabs (Report, My Cases, Help). Icons are 24px-30px with clear text labels underneath.

### Progress Indicators
- Linear bars that fill with Primary Blue. Accompanied by text such as: "Step 2 of 4: Your information is encrypted and safe."

### Icons
- Use thick, 2px stroke weights. Icons must be literal: a Shield for security, a Document for the report, a List for history, and a Question Mark for help.