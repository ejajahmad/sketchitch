// Browser-only: exports slides as an animated GIF or a video, using the
// chosen slide transition between slides.
import type { Transition } from "./presentation";
import type { RenderedImage } from "./rendering";
import { DEFAULT_TIMING, frameAt, gifFrames, movieDuration, type MovieFrame } from "./slideTimeline";
import { fitInside } from "./slides";

type Movie = { slides: readonly RenderedImage[]; background: string; transition: Transition };

const GIF_SIZE = { width: 960, height: 540 };
const VIDEO_SIZE = { width: 1280, height: 720 };
const VIDEO_FPS = 30;

export async function exportSlidesAsGif(movie: Movie): Promise<Blob> {
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const { canvas, context } = makeCanvas(GIF_SIZE);
  const images = await loadImages(movie.slides);
  const gif = GIFEncoder();
  for (const frame of gifFrames(images.length, movie.transition)) {
    drawFrame(context, images, frame, movie);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), canvas.width, canvas.height, { palette, delay: frame.delay });
    // Let the page breathe between frames; encoding is CPU heavy.
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  gif.finish();
  return new Blob([gif.bytes() as BlobPart], { type: "image/gif" });
}

/** Whether this browser can record a video of the slides. */
export function videoFormat(): { mimeType: string; extension: string } | null {
  if (typeof MediaRecorder === "undefined") return null;
  const options = [
    { mimeType: "video/mp4;codecs=avc1", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
  ];
  return options.find((option) => MediaRecorder.isTypeSupported(option.mimeType)) ?? null;
}

/** Records the slides in real time, so it takes as long as the video lasts. */
export async function exportSlidesAsVideo(movie: Movie): Promise<{ blob: Blob; extension: string }> {
  const format = videoFormat();
  if (!format) throw new Error("This browser can't record video.");
  const { canvas, context } = makeCanvas(VIDEO_SIZE);
  const images = await loadImages(movie.slides);
  const recorder = new MediaRecorder(canvas.captureStream(VIDEO_FPS), {
    mimeType: format.mimeType,
    videoBitsPerSecond: 6_000_000,
  });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => chunks.push(event.data);
  const stopped = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));

  const duration = movieDuration(images.length, movie.transition);
  drawFrame(context, images, frameAt(0, images.length, movie.transition), movie);
  recorder.start();
  const start = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const elapsed = performance.now() - start;
      drawFrame(context, images, frameAt(elapsed, images.length, movie.transition), movie);
      if (elapsed >= duration) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  recorder.stop();
  await stopped;
  return { blob: new Blob(chunks, { type: format.mimeType.split(";")[0] }), extension: format.extension };
}

export function movieSeconds(slideCount: number, transition: Transition): number {
  return Math.ceil(movieDuration(slideCount, transition, DEFAULT_TIMING) / 1000);
}

function makeCanvas(size: { width: number; height: number }) {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  return { canvas, context };
}

function loadImages(slides: readonly RenderedImage[]): Promise<HTMLImageElement[]> {
  return Promise.all(
    slides.map(
      (slide) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = slide.dataUrl;
        }),
    ),
  );
}

/** Draws one moment: the current slide, blended into the next one by the transition. */
function drawFrame(context: CanvasRenderingContext2D, images: readonly HTMLImageElement[], frame: MovieFrame, movie: Movie) {
  const { width, height } = context.canvas;
  context.globalAlpha = 1;
  context.fillStyle = movie.background;
  context.fillRect(0, 0, width, height);
  const t = easeInOut(frame.progress);
  const next = frame.next === null ? null : images[frame.next];

  switch (frame.next === null ? "none" : movie.transition) {
    case "fade":
      drawSlide(context, images[frame.index], { alpha: 1 - t });
      drawSlide(context, next!, { alpha: t });
      break;
    case "slide":
      drawSlide(context, images[frame.index], { offsetX: -t * width });
      drawSlide(context, next!, { offsetX: (1 - t) * width });
      break;
    case "zoom":
      drawSlide(context, images[frame.index], { alpha: 1 - t, scale: 1 + 0.1 * t });
      drawSlide(context, next!, { alpha: t, scale: 0.88 + 0.12 * t });
      break;
    default:
      drawSlide(context, images[frame.index], {});
  }
  context.globalAlpha = 1;
}

function drawSlide(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  { alpha = 1, offsetX = 0, scale = 1 }: { alpha?: number; offsetX?: number; scale?: number },
) {
  const { width, height } = context.canvas;
  const box = fitInside({ width: image.naturalWidth, height: image.naturalHeight }, { width, height });
  const w = box.width * scale;
  const h = box.height * scale;
  context.globalAlpha = alpha;
  context.drawImage(image, (width - w) / 2 + offsetX, (height - h) / 2, w, h);
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
