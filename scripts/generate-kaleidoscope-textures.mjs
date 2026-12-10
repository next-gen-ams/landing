// Draws the source textures that the hero kaleidoscope shader samples:
// a gradient swoosh seen through ribbed glass, with film grain on top.
// Run with: node scripts/generate-kaleidoscope-textures.mjs
import sharp from "sharp";

const WIDTH = 2400;
const HEIGHT = 1452;
const STRIPS = 76;

const BLUE = [58, 123, 255];
const VIOLET = [73, 18, 255];
const LAVENDER = [150, 100, 255];
const GLOW = [205, 195, 255];

const VARIANTS = {
  dark: { ground: [0, 0, 0], grain: 16, glow: 0.45 },
  // The light ground matches --page in light mode, so the hero blends into it.
  light: { ground: [246, 246, 249], grain: 22, glow: 0 },
};

const mix = (a, b, t) => a + (b - a) * t;
const mixColor = (a, b, t) => a.map((channel, i) => mix(channel, b[i], t));
const smoothstep = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

// Seeded so that regenerating gives the same grain.
function createRandom(seed) {
  let state = seed;
  return () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function render({ ground, grain, glow }) {
  const pixels = Buffer.alloc(WIDTH * HEIGHT * 3);
  const random = createRandom(7);

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const u = x / WIDTH;
      const v = y / HEIGHT;

      // Ribbed glass: each vertical strip shows the gradient flipped,
      // stretched and slightly slanted.
      const within = (u * STRIPS) % 1;
      const stripCentre = (Math.floor(u * STRIPS) + 0.5) / STRIPS;
      const su = stripCentre + ((0.5 - within) * 3.2) / STRIPS;
      const sv = v + (within - 0.5) * 0.05;

      // Swoosh: a band that starts wide at the top left and narrows as it
      // falls to the bottom right.
      const along = smoothstep(0.18, 0.96, su);
      const centre = 0.1 + 0.8 * smoothstep(0.22, 1.02, su) ** 1.7;
      const width = mix(0.4, 0.09, along);
      let strength = Math.exp(-(((sv - centre) / width) ** 2));

      // Fade to the ground colour at every edge so the texture tiles.
      strength *=
        smoothstep(0, 0.1, u) *
        smoothstep(1, 0.92, u) *
        smoothstep(-0.02, 0.1, v) *
        smoothstep(1, 0.9, v);
      strength **= 0.8;

      const band =
        along < 0.3
          ? mixColor(BLUE, VIOLET, along / 0.3)
          : mixColor(VIOLET, LAVENDER, smoothstep(0.55, 1, along));
      const colour = mixColor(band, GLOW, strength ** 5 * glow);
      const noise = (random() - 0.5) * grain;

      const offset = (y * WIDTH + x) * 3;
      for (let i = 0; i < 3; i++) {
        const value = mix(ground[i], colour[i], strength) + noise;
        pixels[offset + i] = Math.max(0, Math.min(255, value));
      }
    }
  }
  return pixels;
}

for (const [name, variant] of Object.entries(VARIANTS)) {
  const file = `public/kaleidoscope-${name}.jpg`;
  await sharp(render(variant), {
    raw: { width: WIDTH, height: HEIGHT, channels: 3 },
  })
    .jpeg({ quality: 90 })
    .toFile(file);
  console.log(`wrote ${file}`);
}
