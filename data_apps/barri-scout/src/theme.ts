import type { MetabaseTheme } from "@metabase/embedding-sdk-react";

import { color, font } from "./styles";

// Styles the SDK's own components (charts, tables) to match the app. Colours come from src/styles.ts.
export const sdkTheme: MetabaseTheme = {
  colors: {
    brand: color.sea,
    "brand-hover": color.seaTint,
    "brand-hover-light": color.seaTintLight,
    positive: color.positive,
    negative: color.negative,
    charts: [
      color.sea,
      "#E07A1F",
      "#1E8A5A",
      "#7A4FC9",
      "#C8333A",
      "#138A9E",
      "#B8890F",
      "#3D4FC4",
    ],
    background: color.surface,
    "background-secondary": color.surface,
    "text-primary": color.ink,
    "text-secondary": color.slate,
    "text-tertiary": color.mist,
  },
  fontFamily: font.sans,
};
