import { ImageResponse } from "next/og";
import { SealArt } from "./_brand/seal-art";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS rounds the corners itself and shows transparency as black, so this one is
// opaque and full-bleed.
export default function AppleIcon() {
  return new ImageResponse(
    <SealArt size={180} variant="full" contentScale={0.78} />,
    size,
  );
}
