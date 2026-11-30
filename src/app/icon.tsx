import { ImageResponse } from "next/og";
import { SealArt } from "./_brand/seal-art";

// Served at /icon/<id>. The manifest (app/manifest.ts) points at these URLs.
const ICONS = {
  "32": { size: 32, variant: "any" },
  "192": { size: 192, variant: "any" },
  "512": { size: 512, variant: "any" },
  // Android crops maskable icons to a circle or squircle: full-bleed ink, and the
  // cross kept well inside the 80% safe zone.
  maskable: { size: 512, variant: "full" },
} as const;

type IconId = keyof typeof ICONS;

export function generateImageMetadata() {
  return (Object.keys(ICONS) as IconId[]).map((id) => ({
    id,
    contentType: "image/png",
    size: { width: ICONS[id].size, height: ICONS[id].size },
  }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const key = String(await id);
  const icon = key in ICONS ? ICONS[key as IconId] : ICONS["512"];
  return new ImageResponse(
    <SealArt
      size={icon.size}
      variant={icon.variant}
      contentScale={icon.variant === "full" ? 0.62 : undefined}
    />,
    { width: icon.size, height: icon.size },
  );
}
