
User wants the page background (around the hero) to have the same lateral fade/shadow effect, so the dark zones on left/right match the visual width/proportion of where the banners end. Looking at image-206: the hero ends but the page background on the sides looks flat/hard — they want the lateral edge-fade effect extended to the page body so left/right edges of the whole page feel "shadowed" matching the banner widths.

## Plan

Add a fixed lateral vignette/edge-fade to the page background (behind everything) on the landing page, so the left and right edges of the viewport have the same darkened gradient effect as the hero banner sides. Width matches the hero side-fades (`w-16 md:w-32`).

### Change
File: `src/pages/Index.tsx` — inside `LandingPage` component, wrap the `Layout` content with a fixed-position pair of gradient overlays:

```tsx
<Layout>
  {/* Lateral page vignette — matches hero side-fade proportions */}
  <div className="fixed inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-black/70 via-black/20 to-transparent pointer-events-none z-[5]" />
  <div className="fixed inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-black/70 via-black/20 to-transparent pointer-events-none z-[5]" />
  <PromoBannersCarousel />
  <HeroSection />
  <ServiceGrid />
  <BenefitsSection />
</Layout>
```

- `fixed inset-y-0` — covers full viewport height, persists on scroll
- `w-16 md:w-32` — same width as hero side fades (proportional match)
- `from-black/70 → transparent` — slightly softer than hero (70 vs 80) so it doesn't compete
- `z-[5]` — above page content background, below interactive elements (header z-50, modals higher)
- `pointer-events-none` — never blocks clicks

This creates a continuous lateral shadow framing the entire landing page, matching the banner edge proportions.
