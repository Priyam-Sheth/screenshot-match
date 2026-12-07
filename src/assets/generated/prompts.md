# Generated artwork

These are built-in Codex ImageGen prompts. The app preserves the original marks used for company identification.

## Card material

Generate a single seamless-looking 3:2 material texture swatch for a premium black payment card UI. Full bleed macro of real matte black anodised brushed aluminum, with extremely fine horizontal grain, soft low-key studio illumination and one faint warm dusk reflection. The material should remain near black throughout and work under overlaid white accessible UI text. Straight-on orthographic view, no card silhouette, no borders, no text, no marks, no objects, no logos, no gradients with stark highlights. Photorealistic material.

Stored as `card-metal.webp`, 768 × 512. The interactive card adds the marks, type, reflection and freeze state in HTML and CSS.

## App icon substrate

Create an app icon substrate only for a premium finance prototype app at square 1024px target. Solid perfectly flat deep black square field, full bleed edge to edge, no lighting, no gradient, no text, no shading, no bevel, no border, no symbol and no logo. The existing authentic white brand mark will be composited above the substrate by code, so keep its center perfectly empty. No transparent inset. The UI adds the iOS squircle clipping.

Stored as `app-icon.webp`, 1024 × 1024, with the publisher's authentic mark composited from its [App Store listing](https://apps.apple.com/de/app/trade-republic-broker-bank/id1410703839).

## Launch wallpaper

Abstract iPhone wallpaper, portrait 9:19.5. Soft-focus atmospheric studio-light gradient, charcoal black fading into a quiet, muted warm dusk brown across the lower third, subtly lit top left. Premium and calm, no shapes identifiable as objects, no camera or lens effects, no people, no text, no icons, no logos. Full bleed, seamless cropping.

The earlier `launch-wallpaper.webp` export was replaced in the landing rebuild. The springboard icons are CSS shapes.

## January recap backgrounds

Portrait 9:19.5 background for a premium UAE finance app's month recap. Abstract warm Dubai dusk gradient, deep smoky charcoal and muted terracotta, a soft broad light band sweeping from the lower left into the centre, microscopically fine natural grain, extremely soft focus. Preserve dark quiet areas where white interface text can be overlaid. Full bleed. No skyline, objects, shapes identifiable as objects, text, marks, logos or people.

Portrait 9:19.5 companion background for a UAE finance app's month recap. Abstract Dubai evening colour, deep plum-black and a muted rosy clay gradient with two very soft horizontal dusk light bands near the lower half and gentle photographic grain. Leave the top and centre dark and quiet for white typography over the background. Full bleed. No skyline, objects, shapes identifiable as objects, text, marks, logos or people.

Stored as `recap-dusk.webp` and `recap-evening.webp`. The app adds an overlay for text contrast.
## Desert Gold and Pearl

The original Black surface remains the Black option. The two new photographs are stored as 768 × 512 WebP textures.

- **Desert Gold**. Generate only a seamless photorealistic macro material photograph, landscape 3:2, full bleed edge to edge, of warm champagne anodised metal for a premium UAE debit card surface. Soft studio light and very fine horizontal brushed grain. Smooth satin finish, subdued warm champagne highlights in the upper half and moderately deep champagne bronze shading as a base for white typography. Never saturated yellow, glittery, glossy or shiny-cheap. Completely abstract material crop. No objects, outlines, physical edges, lettering, numerals, words, logos, icons, network marks, debit card markings, or mock-up. No huge colour changes. Photo-grade tactile metal.
- **Pearl**. Generate only a seamless photorealistic macro material photograph, landscape 3:2, full bleed edge to edge, of real soft white pearl anodised metal for a premium UAE debit card surface. Fine horizontal brushed grain, satin soft studio light, subdued white ivory and very subtle iridescent reflections of pale lilac, warm grey and light blue. Keep the whole material pale and clean for black overlaid typography. Completely abstract close-up material crop with no card silhouette, no borders, no shadows of a physical object, no letters, words, numerals, icons, branding, logos or network marks. Photo-grade tactile metal, no glitter.
# Landing rebuild materials

The [source brief](../../../docs/prompts/prompt-6-landing.md#part-10-images-photographic-quality-or-nothing) contains the full shot lists. ImageGen returned four independent candidates on each contact sheet. Positions below read left to right, then top to bottom. Candidate selection and WebP export happened locally.

| Plate and prompt | Chosen candidate | Rejected candidates | Output |
|---|---|---|---|
| A. View through a Dubai Marina apartment window at blue hour. Full-frame 85 mm at f/1.4. Defocus the whole city, with warm white and sodium bokeh in the lower right, deep shadow left, an amber horizon and fine film grain. Keep people, text, brands, window reflections, recognizable buildings and sharp light streaks out. | 3. It keeps both the text area and the centre dark while retaining visible city light across the bottom. | 1 has a distracting bright disc along the right edge. 2 is too blue and has stronger highlights under the type. 4 puts a broad amber horizon across the dark central area. | `../landing/dubai-dusk.webp` · 1120 × 630 · 8,108 bytes |
| B. Macro photo of heavy matte silk, with wide soft folds. Warm window light from the upper left, muted sand and apricot, 100 mm at f/5.6, a shallower focus near the edges. Keep text, objects, obvious weave and shiny hotspots out. | 2. Clear folds, subdued highlights and a dark background for the springboard. | 1 has harsh light from the top left. 3 is too even to read as deep folds. 4 puts a bright fold behind the dock. | `../landing/desert-silk.webp` · 432 × 936 · 6,716 bytes |
| C. Existing Black, Desert Gold and Pearl card textures. Brushed anodised aluminium or soft ceramic-like metal, front-on, soft studio light. | Reused all three existing materials. Card lettering, payment marks and shape come from the original application renderer. | No new variants. Existing source notes are below. | `card-metal.webp`, `card-desert-gold.webp`, `card-pearl.webp` |
| D. Overhead pale travertine in late-afternoon Dubai apartment light. Soft diagonal blind shadows, visible natural pores and a restrained vignette. 50 mm at f/4. Leave the centre clear. Keep objects, text and figures out. | 2. There is warm light, a clear centre, and enough texture for the card scene. | 1 has a darker stripe in the centre. 3 has stronger texture and a stained-looking dark edge. 4 groups the stripes at the bottom right and makes the scene too regular. | `../landing/travertine.webp` · 1120 × 630 · 58,238 bytes |
| E. Documentary photograph of Business Bay at blue hour. | Shahbaz Khan’s photograph of Dubai Canal, taken from between Twisted Bridge and Tolerance Bridge. Locally stored and credited on the page. | The candidate with architectural glass balconies lacked the brief’s dusk lighting. | `../landing/business-bay.webp` · 1040 × 780 · 96,366 bytes. [Source photograph](https://unsplash.com/photos/city-with-high-rise-buildings-during-night-time-gd3Qa4i6USo), [Unsplash licence](https://unsplash.com/license) |

The three contact sheets are retained as local ImageGen originals. Original suffixes are `93366cce-e526-4570-882f-44f6e8b58e36` (A), `941f9f77-af85-418e-9fef-0715ee88219e` (B) and `37be5d99-7cc1-45e1-8b28-f0917f78ef74` (D). Local 200% material-detail comparisons are in `.gstack/landing-{A,B,D}-200.png`. Exports use the selected crops, mild desaturation and the grain in the selected plate. The product crops and source routes are in the [screen manifest](../landing/screens/manifest.md).
