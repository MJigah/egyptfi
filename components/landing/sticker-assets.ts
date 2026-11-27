/**
 * Hero stickers: pre-rendered 3D-style art from the Figma design, trimmed to their
 * visible pixels and shrunk to 440px WebP (see public/landing/stickers).
 * width/height are the sprite's natural pixels; `shape` is the physics body to use.
 * Sources: public/landing/hero-coin-*.png and step-*.png (kept as originals).
 */
export interface StickerAsset {
  src: string
  width: number
  height: number
  shape: "circle" | "rect"
}

export const stickerAssets: StickerAsset[] = [
  { src: "/landing/stickers/coin-left.webp", width: 423, height: 440, shape: "circle" },
  { src: "/landing/stickers/coin-right.webp", width: 408, height: 440, shape: "circle" },
  { src: "/landing/stickers/coin-usdc.webp", width: 436, height: 440, shape: "circle" },
  { src: "/landing/stickers/phone.webp", width: 337, height: 440, shape: "rect" },
  { src: "/landing/stickers/wallet.webp", width: 350, height: 440, shape: "rect" },
  { src: "/landing/stickers/growth.webp", width: 440, height: 433, shape: "rect" },
]
