---
name: Shapeshift
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#20201f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353535'
  on-surface: '#e5e2e1'
  on-surface-variant: '#b9cbb9'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#849584'
  outline-variant: '#3b4b3d'
  surface-tint: '#00e476'
  primary: '#f0ffee'
  on-primary: '#003919'
  primary-container: '#00ff85'
  on-primary-container: '#007137'
  inverse-primary: '#006d35'
  secondary: '#c9c6c5'
  on-secondary: '#313030'
  secondary-container: '#4a4949'
  on-secondary-container: '#bab8b7'
  tertiary: '#fffaf7'
  on-tertiary: '#3d2f00'
  tertiary-container: '#ffdb79'
  on-tertiary-container: '#795f01'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#61ff97'
  primary-fixed-dim: '#00e476'
  on-primary-fixed: '#00210c'
  on-primary-fixed-variant: '#005227'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c9c6c5'
  on-secondary-fixed: '#1c1b1b'
  on-secondary-fixed-variant: '#474646'
  tertiary-fixed: '#ffe08d'
  tertiary-fixed-dim: '#e5c364'
  on-tertiary-fixed: '#241a00'
  on-tertiary-fixed-variant: '#584400'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353535'
typography:
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.6'
    letterSpacing: 0.02em
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin: 16px
---

## Brand & Style
The design system is engineered for **Shapeshift**, a high-performance utility focused on interface transformation. The brand personality is technical, precise, and unapologetically digital. It adopts a **Technical Minimalism** aesthetic, drawing from developer tool interfaces and futuristic command centers.

The target audience consists of power users, developers, and designers who value speed and clarity. The UI evokes a sense of "under-the-hood" control, utilizing a high-contrast AMOLED-optimized palette to reduce eye strain and maximize the vibrancy of interactive states. Visual hierarchy is achieved through structural geometry and raw tonal shifts rather than organic depth.

## Colors
The palette is built on a foundation of **True Black (#000000)** to provide infinite depth on OLED displays. 

- **Primary (Electric Emerald):** Reserved strictly for active states, primary actions, and success indicators.
- **Surface (Tonal Black):** #0A0A0A is used for containers and input fills to differentiate from the background.
- **Structural Borders:** #1A1A1A defines the skeleton of the UI.
- **Interactive Borders:** #333333 indicates hoverable or editable regions.
- **Typography:** Pure White (#FFFFFF) for high legibility, and Grey (#888888) for secondary metadata.

## Typography
The typographic system creates a tension between geometric headlines and functional monospace data.

- **Headlines:** Use Space Grotesk for its technical, slightly "eccentric" geometric qualities. 
- **Body:** Inter provides a neutral, highly readable foundation for descriptions and long-form content.
- **Technical/Mono:** JetBrains Mono is used for labels, code snippets, and configuration values. Always apply 2% letter-spacing to monospace blocks to maintain legibility in dark mode.
- **Scaling:** On mobile/extension views, cap headlines at 24px (headline-md) to ensure layout integrity.

## Layout & Spacing
This design system adheres to a **Strict 8pt Grid**. All dimensions, padding, and margins must be multiples of 8px, with 4px used only for micro-adjustments in tight component internals.

- **Extension Layout:** Uses a fluid width with a minimum of 360px and a maximum of 420px. 
- **Website Layout:** A 12-column fixed grid (1200px max width) with 24px gutters.
- **Alignment:** Elements should be aligned to the grid to maintain a "brutalist" structural feel. Content is padded heavily to provide breathing room against the high-contrast black background.

## Elevation & Depth
Depth in this design system is **entirely flat**. 

- **Shadows:** Strictly forbidden. No ambient or drop shadows are to be used.
- **Tonal Layering:** Z-0 is the #000000 background. Z-1 (Panels/Cards) uses #0A0A0A. 
- **Stroke Definition:** Separation is achieved through 1px solid borders. 
    - Use #1A1A1A for layout-level containment.
    - Use #333333 for interactive components (buttons, inputs).
- **Selection:** Active selection or focus is indicated by a 2px solid Electric Emerald stroke or a solid 0px-radius vertical indicator stripe.

## Shapes
The shape language is "semi-sharp," avoiding the playfulness of large radii in favor of a precision-tool aesthetic.

- **Components:** 4px radius for buttons, inputs, and small UI widgets.
- **Containers:** 8px radius for large panels, modals, and extension popovers.
- **Pill:** Used exclusively for Toggles, Chips, and Tags to distinguish them from actionable buttons.
- **Indicators:** 0px (sharp) for side-navigation active bars or selection markers.

## Components
- **Primary Button:** Solid #00FF85 background with #000000 text (Bold). No border.
- **Secondary Button:** Transparent background, 1px #333333 border, #FFFFFF text.
- **Inputs:** #0A0A0A fill with 1px #333333 border. On focus, the border transitions to #00FF85.
- **Tabs:** Horizontal layout with no background. Active state is marked by a 2px #00FF85 bottom border (0px radius).
- **Toggles:** 32x16px pill-shaped track. Off state is #1A1A1A; On state is #00FF85. The knob is always white (#FFFFFF).
- **Icons:** Use 1.5px to 2px stroke weight. Avoid filled icons unless used as a status indicator.
- **Cards:** #0A0A0A background with a 1px #1A1A1A border. 8px corner radius.
- **Chips:** Pill-shaped, #1A1A1A background, #FFFFFF text, small JetBrains Mono font.