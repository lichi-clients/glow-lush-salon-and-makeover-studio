import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const execFileAsync = (cmd, args) =>
  promisify(execFile)(cmd, args, { maxBuffer: 10 * 1024 * 1024 });

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "GLOW LUSH SALON & MAKEOVER STUDIO");
const PHOTOS_SRC = path.join(SOURCE_DIR, "Photos");
const VIDEOS_SRC = path.join(SOURCE_DIR, "Videos");

const OUT_PHOTOS = path.join(ROOT, "public", "media", "photos");
const OUT_VIDEOS = path.join(ROOT, "public", "media", "videos");
const MANIFEST_PATH = path.join(ROOT, "public", "media", "manifest.json");

/**
 * Audited unique photo map (4 duplicates intentionally excluded:
 * WA0020 <- WA0013, WA0021 <- WA0017, WA0025 <- WA0015, WA0029 <- WA0031)
 */
const PHOTO_JOBS = [
  {
    src: "IMG-20261212-WA0000.jpg",
    name: "logo",
    trimBottomRatio: 0,
    maxEdge: 1200,
    isLogo: true,
  },
  {
    src: "IMG-20261212-WA0010.jpg",
    name: "hair-curls",
    trimBottomRatio: 0,
    maxEdge: 1600,
  },
  {
    src: "IMG-20261212-WA0013.jpg",
    name: "bridal-gown-1",
    trimBottomRatio: 0.048,
    maxEdge: 1600,
  },
  {
    src: "IMG-20261212-WA0015.jpg",
    name: "bridal-gown-2",
    trimBottomRatio: 0.048,
    maxEdge: 1600,
  },
  {
    src: "IMG-20261212-WA0017.jpg",
    name: "haircut-neon-wall",
    trimBottomRatio: 0.048,
    maxEdge: 1600,
  },
  {
    src: "IMG-20261212-WA0026.jpg",
    name: "saree-half-saree",
    trimBottomRatio: 0.048,
    maxEdge: 1600,
  },
  {
    src: "IMG-20261212-WA0030.jpg",
    name: "bridal-saree-1",
    trimBottomRatio: 0.048,
    maxEdge: 1600,
  },
  {
    src: "IMG-20261212-WA0031.jpg",
    name: "bridal-saree-2",
    trimBottomRatio: 0.048,
    maxEdge: 1600,
  },
];

const VIDEO_JOBS = [
  { src: "VID-20261212-WA0005.mp4", name: "reel-bridal-feature", durationSec: 96, posterTime: "00:00:04" },
  { src: "VID-20261212-WA0006.mp4", name: "reel-glam-look-1", durationSec: 25, posterTime: "00:00:02" },
  { src: "VID-20261212-WA0007.mp4", name: "reel-glam-look-2", durationSec: 30, posterTime: "00:00:02" },
  { src: "VID-20261212-WA0008.mp4", name: "reel-glam-look-3", durationSec: 30, posterTime: "00:00:02" },
  { src: "VID-20261212-WA0009.mp4", name: "reel-glam-look-4", durationSec: 30, posterTime: "00:00:02" },
  { src: "VID-20261212-WA0032.mp4", name: "reel-studio-highlight", durationSec: 19, posterTime: "00:00:02" },
];

async function ensureDirs() {
  await fs.mkdir(OUT_PHOTOS, { recursive: true });
  await fs.mkdir(OUT_VIDEOS, { recursive: true });
}

async function generateBlurDataUrl(buffer) {
  const blurBuf = await sharp(buffer)
    .resize(20, 20, { fit: "inside" })
    .webp({ quality: 45 })
    .toBuffer();
  return `data:image/webp;base64,${blurBuf.toString("base64")}`;
}

async function processLogo(srcPath) {
  const raw = sharp(srcPath);
  const meta = await raw.metadata();
  const { data, info } = await raw
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Remove black background cleanly while preserving white text and gold flower
  const transparentPixels = Buffer.from(data);
  for (let i = 0; i < transparentPixels.length; i += 4) {
    const r = transparentPixels[i];
    const g = transparentPixels[i + 1];
    const b = transparentPixels[i + 2];
    const lum = Math.max(r, g, b);
    if (lum < 26) {
      transparentPixels[i + 3] = 0;
    } else if (lum < 72) {
      transparentPixels[i + 3] = Math.round(((lum - 26) / (72 - 26)) * 255);
    }
  }

  const transparentPngPath = path.join(OUT_PHOTOS, "logo-transparent.png");
  await sharp(transparentPixels, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 5 })
    .png({ compressionLevel: 9 })
    .toFile(transparentPngPath);

  const webpPath = path.join(OUT_PHOTOS, "logo.webp");
  await sharp(srcPath).webp({ quality: 92 }).toFile(webpPath);

  const avifPath = path.join(OUT_PHOTOS, "logo.avif");
  await sharp(srcPath).avif({ quality: 80 }).toFile(avifPath);

  const pngMeta = await sharp(transparentPngPath).metadata();
  const blurDataURL = await generateBlurDataUrl(await fs.readFile(webpPath));

  return {
    logo: {
      webp: "/media/photos/logo.webp",
      avif: "/media/photos/logo.avif",
      transparentPng: "/media/photos/logo-transparent.png",
      width: meta.width,
      height: meta.height,
      transparentWidth: pngMeta.width,
      transparentHeight: pngMeta.height,
      blurDataURL,
    },
  };
}

async function processPhoto(job) {
  const srcPath = path.join(PHOTOS_SRC, job.src);
  if (job.isLogo) {
    return processLogo(srcPath);
  }

  const meta = await sharp(srcPath).metadata();
  const width = meta.width ?? 1600;
  const height = meta.height ?? 1600;

  let pipeline = sharp(srcPath).rotate();
  if (job.trimBottomRatio > 0) {
    const cropHeight = Math.round(height * (1 - job.trimBottomRatio));
    pipeline = pipeline.extract({ left: 0, top: 0, width, height: cropHeight });
  }

  const croppedBuffer = await pipeline
    .resize({
      width: job.maxEdge,
      height: job.maxEdge,
      fit: "inside",
      withoutEnlargement: true,
    })
    .toBuffer();

  // Tune WebP quality so files stay crisp and around <= 200KB
  let webpQuality = 82;
  let webpBuffer = await sharp(croppedBuffer).webp({ quality: webpQuality }).toBuffer();
  while (webpBuffer.length > 210 * 1024 && webpQuality > 58) {
    webpQuality -= 6;
    webpBuffer = await sharp(croppedBuffer).webp({ quality: webpQuality }).toBuffer();
  }

  const avifBuffer = await sharp(croppedBuffer).avif({ quality: 58 }).toBuffer();

  const webpPath = path.join(OUT_PHOTOS, `${job.name}.webp`);
  const avifPath = path.join(OUT_PHOTOS, `${job.name}.avif`);
  await fs.writeFile(webpPath, webpBuffer);
  await fs.writeFile(avifPath, avifBuffer);

  const outMeta = await sharp(webpBuffer).metadata();
  const blurDataURL = await generateBlurDataUrl(webpBuffer);

  console.log(
    `[photo] ${job.name}: ${outMeta.width}x${outMeta.height} | WebP ${(webpBuffer.length / 1024).toFixed(1)}KB | AVIF ${(avifBuffer.length / 1024).toFixed(1)}KB`
  );

  return {
    [job.name]: {
      webp: `/media/photos/${job.name}.webp`,
      avif: `/media/photos/${job.name}.avif`,
      width: outMeta.width,
      height: outMeta.height,
      blurDataURL,
    },
  };
}

async function processVideo(job) {
  if (!ffmpegPath) {
    throw new Error("ffmpeg-static binary not found");
  }
  const srcPath = path.join(VIDEOS_SRC, job.src);
  const mp4Path = path.join(OUT_VIDEOS, `${job.name}.mp4`);
  const webmPath = path.join(OUT_VIDEOS, `${job.name}.webm`);
  const posterRawPath = path.join(OUT_VIDEOS, `${job.name}-poster-raw.png`);
  const posterWebpPath = path.join(OUT_VIDEOS, `${job.name}-poster.webp`);

  // Target <= 2.6 MB (20,800 kilobits) so every reel is strictly < 3 MB
  const targetKbps = Math.max(180, Math.min(950, Math.floor((2.5 * 8192) / job.durationSec)));
  const maxRate = `${Math.round(targetKbps * 1.2)}k`;
  const bufSize = `${Math.round(targetKbps * 2)}k`;

  // 1. Extract poster frame
  await execFileAsync(ffmpegPath, [
    "-nostdin",
    "-loglevel",
    "error",
    "-y",
    "-ss",
    job.posterTime,
    "-i",
    srcPath,
    "-frames:v",
    "1",
    "-vf",
    "scale='min(720,iw)':-2",
    posterRawPath,
  ]);

  const posterBuf = await sharp(posterRawPath)
    .webp({ quality: 80 })
    .toBuffer();
  await fs.writeFile(posterWebpPath, posterBuf);
  const posterMeta = await sharp(posterBuf).metadata();
  const blurDataURL = await generateBlurDataUrl(posterBuf);
  await fs.unlink(posterRawPath);

  // 2. Compress H.264 MP4 (muted, 720p max, faststart)
  await execFileAsync(ffmpegPath, [
    "-nostdin",
    "-loglevel",
    "error",
    "-y",
    "-i",
    srcPath,
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-b:v",
    `${targetKbps}k`,
    "-maxrate",
    maxRate,
    "-bufsize",
    bufSize,
    "-vf",
    "scale='min(720,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    mp4Path,
  ]);

  // 3. Compress WebM (VP8 fast constrained, muted, 540p wide max for speed & <3MB)
  await execFileAsync(ffmpegPath, [
    "-nostdin",
    "-loglevel",
    "error",
    "-y",
    "-i",
    srcPath,
    "-an",
    "-c:v",
    "libvpx",
    "-crf",
    "32",
    "-b:v",
    `${Math.round(targetKbps * 0.8)}k`,
    "-deadline",
    "realtime",
    "-cpu-used",
    "8",
    "-threads",
    "4",
    "-vf",
    "scale='min(540,iw)':'min(960,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2",
    webmPath,
  ]);

  const mp4Stat = await fs.stat(mp4Path);
  const webmStat = await fs.stat(webmPath);

  console.log(
    `[video] ${job.name}: MP4 ${(mp4Stat.size / (1024 * 1024)).toFixed(2)}MB | WebM ${(webmStat.size / (1024 * 1024)).toFixed(2)}MB | Poster ${(posterBuf.length / 1024).toFixed(1)}KB`
  );

  return {
    [job.name]: {
      mp4: `/media/videos/${job.name}.mp4`,
      webm: `/media/videos/${job.name}.webm`,
      poster: `/media/videos/${job.name}-poster.webp`,
      width: posterMeta.width,
      height: posterMeta.height,
      durationSec: job.durationSec,
      blurDataURL,
      mp4Bytes: mp4Stat.size,
      webmBytes: webmStat.size,
    },
  };
}

async function main() {
  await ensureDirs();
  const photos = {};
  for (const job of PHOTO_JOBS) {
    Object.assign(photos, await processPhoto(job));
  }

  const videos = {};
  for (const job of VIDEO_JOBS) {
    Object.assign(videos, await processVideo(job));
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify({ photos, videos }, null, 2));
  console.log("Media manifest written to", MANIFEST_PATH);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
