import type { StickerScene } from "@/components/landing/sticker-engine"

/**
 * Falling art for the auth pages (Figma node 1898:1734). Coins are ~130px in the 655px design panel,
 * so sizeRatio is 0.2. One copy of each of the 11 pieces is dropped.
 * Sources: Figma "ChatGPT Image" renders, trimmed and shrunk to 440px WebP in public/auth/stickers.
 */
export const authScene: StickerScene = {
  copies: 1,
  sizeRatio: 0.2,
  minSize: 72,
  maxSize: 150,
  assets: [
    { src: "/auth/stickers/pyramid.webp", width: 440, height: 402, shape: "rect" },
    { src: "/auth/stickers/globe.webp", width: 432, height: 440, shape: "circle" },
    { src: "/auth/stickers/money-bag.webp", width: 345, height: 440, shape: "rect" },
    { src: "/auth/stickers/coin-euro-blue.webp", width: 413, height: 440, shape: "circle" },
    { src: "/auth/stickers/coin-eth.webp", width: 439, height: 440, shape: "circle" },
    { src: "/auth/stickers/coin-xrp.webp", width: 422, height: 440, shape: "circle" },
    { src: "/auth/stickers/coin-avax.webp", width: 417, height: 440, shape: "circle" },
    { src: "/auth/stickers/coin-btc.webp", width: 379, height: 440, shape: "circle" },
    { src: "/auth/stickers/coin-pound.webp", width: 405, height: 440, shape: "circle" },
    { src: "/auth/stickers/coin-usdt.webp", width: 408, height: 440, shape: "circle" },
    { src: "/auth/stickers/coin-euro-purple.webp", width: 411, height: 440, shape: "circle" },
  ],
}
