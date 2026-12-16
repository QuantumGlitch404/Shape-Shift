# Motion and interaction

Motion helps show where a page is going, what changed, and which controls can be used. The site keeps content readable when animation is disabled.

## What moves

- Page changes use a short fade and small vertical shift.
- Major sections reveal once as they enter the viewport.
- The home-page visual demo and gallery previews have slow, decorative movement.
- The gallery has a pause control. Buttons, links, and the footer credit respond to hover and keyboard focus.
- The extension popup uses short entrance and view-change animations.

## Accessibility and performance

- The web app follows the operating system's reduced-motion preference.
- The extension removes or shortens movement when reduced motion is enabled.
- Controls remain ordinary buttons or links and can be used with a keyboard.
- Decorative graphics are hidden from assistive technology where appropriate.
- Most motion uses opacity and transforms rather than changing layout dimensions.

Before changing these patterns, test keyboard focus, a narrow viewport, and the reduced-motion setting.

## Evidence

- `apps/web/src/app/layout.tsx`
- `apps/web/src/components/PageTransition.tsx`
- `apps/web/src/components/ScrollMotion.tsx`
- `apps/web/src/app/globals.css`
- `apps/web/src/app/(marketing)/page.tsx`
- `apps/web/src/app/(marketing)/gallery/page.tsx`
- `apps/extension/src/popup.tsx`
- `apps/extension/src/style.css`
