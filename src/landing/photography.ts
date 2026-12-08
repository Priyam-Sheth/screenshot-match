export const photoCredits = {
  "hero-person": {
    photographer: "The Lazy Artist Gallery",
    source: "https://www.pexels.com/photo/man-sitting-while-holding-mobile-phone-1432487/",
    size: [650, 433],
  },
  "dubai-street": {
    photographer: "Eslam Mohammed Abdelmaksoud",
    source: "https://www.pexels.com/photo/traditional-architecture-in-old-dubai-at-dusk-28528458/",
    size: [650, 975],
  },
  "plan-hands": {
    photographer: "Artem Podrez",
    source: "https://www.pexels.com/photo/person-holding-mobile-phone-with-blank-screen-6278749/",
    size: [650, 1156],
  },
  "send-hands": {
    photographer: "Towfiqu barbhuiya",
    source: "https://www.pexels.com/photo/person-holding-credit-card-and-payment-terminal-9810169/",
    size: [650, 433],
  },
  "grow-hands": {
    photographer: "Tima Miroshnichenko",
    source:
      "https://www.pexels.com/photo/a-person-holding-a-smartphone-with-a-blank-screen-6611933/",
    size: [650, 975],
  },
  "trust-person": {
    photographer: "Chinar Minar",
    source: "https://www.pexels.com/photo/contemplative-moment-in-dubai-cafe-36223961/",
    size: [650, 975],
  },
} as const;

export type PhotoSlot = keyof typeof photoCredits;

const stock = import.meta.glob<string>("../assets/landing/photography/*.avif", {
  eager: true,
  query: "?url&no-inline",
  import: "default",
});

const team = import.meta.glob<string>("../assets/landing/people/*.{avif,webp,jpg,jpeg,png}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function teamPhoto(slot: PhotoSlot) {
  return ["avif", "webp", "jpg", "jpeg", "png"]
    .map((extension) => team[`../assets/landing/people/${slot}.${extension}`])
    .find(Boolean);
}

export function photoSources(slot: PhotoSlot) {
  const replacement = teamPhoto(slot);
  const [width, height] = photoCredits[slot].size;
  const prefix = `../assets/landing/photography/${slot}`;
  const full = stock[`${prefix}-1200.avif`];
  const mobile = stock[`${prefix}-480.avif`];
  const medium = stock[`${prefix}-840.avif`];
  const candidates = [`${mobile} 480w`, ...(medium ? [`${medium} 840w`] : []), `${full} 1200w`];
  return {
    src: replacement ?? full,
    srcSet: replacement ? undefined : candidates.join(", "),
    size: [width, height] as const,
    team: Boolean(replacement),
    sizes: "(min-width: 90rem) 46rem, (min-width: 48rem) 50vw, 100vw",
  };
}
