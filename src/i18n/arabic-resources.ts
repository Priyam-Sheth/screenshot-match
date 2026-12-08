import type { Translate } from "./language";

let resources: Promise<Translate> | undefined;

export function loadArabic() {
  resources ??= Promise.all([import("./ar"), import("./arabic-font.css")])
    .then(([copy]) => copy.arabic)
    .catch((error: unknown) => {
      resources = undefined;
      throw error;
    });
  return resources;
}
