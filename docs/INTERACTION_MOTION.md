# Motion and interaction

Motion is used to explain a change, point to an active control, or give the visual previews some life. It should not delay reading or make a control harder to use. The pages must remain understandable when motion is reduced or unavailable.

## Where motion is used

- `PageTransition` animates route changes with opacity and a small vertical shift.
- `ScrollMotion` watches sections marked for reveal and animates them into view.
- The home-page visual demo and gallery use their own decorative movement.
- The gallery includes a control to pause or resume its movement.
- Buttons, links, and the footer credit have hover and keyboard-focus states.
- The extension popup uses brief entrance and view-change transitions.

Decorative motion is not a required step in any user task. The page content and controls remain present if an animation does not run.

## Accessibility

- `MotionConfig` uses the operating system's reduced-motion preference.
- CSS and extension styles reduce or remove movement when `prefers-reduced-motion` is active.
- Interactive elements remain native buttons or links and should keep a visible focus style.
- Decorative graphics should not add duplicate screen-reader content.
- Animation must not be the only indication that a scan, connection, or rule changed.

## Performance

- Prefer opacity and transforms for animation; avoid continuous animation of layout dimensions.
- Keep ambient movement slow and limited to decorative elements.
- Do not add a smooth-scroll dependency or a custom cursor without a product need and a clear accessibility fallback.
- Test the gallery pause control and reduced-motion behavior on mobile and desktop.

## Review checklist

When changing motion:

1. Use the site with keyboard only and verify focus is visible.
2. Enable reduced motion in the operating system or browser and reload.
3. Check at a narrow viewport and at 200% zoom.
4. Confirm controls still work when animation is paused or has not yet started.
5. Watch for text overlap, clipped controls, or scroll jumps.

## Evidence

- `apps/web/src/app/layout.tsx`
- `apps/web/src/components/PageTransition.tsx`
- `apps/web/src/components/ScrollMotion.tsx`
- `apps/web/src/app/globals.css`
- `apps/web/src/app/(marketing)/page.tsx`
- `apps/web/src/app/(marketing)/gallery/page.tsx`
- `apps/extension/src/popup.tsx`
- `apps/extension/src/style.css`
