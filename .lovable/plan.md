
User wants a fade/shadow in the middle (vertical) of the hero — currently has only side fades (left/right). Looking at the screenshot, the hero banner shows a hard bottom edge where it meets the dark page background. The "middle" likely refers to the bottom transition zone between hero and the category banner section below.

Plan: Add a bottom vertical fade gradient to HeroSection so it blends smoothly into the page below, matching the side-fade treatment already in place.

## Change
File: `src/components/landing/HeroSection.tsx`

Add a bottom gradient overlay (similar pattern to the side fades):
```tsx
<div className="absolute inset-x-0 bottom-0 h-24 md:h-32 bg-gradient-to-t from-background dark:from-[#050208] via-black/40 to-transparent pointer-events-none z-[1]" />
```

This sits above the background image but below content (z-[1]), fading the bottom of the hero into the page background color so the seam disappears.

Keeps existing side fades and the thin primary-colored divider line intact.
