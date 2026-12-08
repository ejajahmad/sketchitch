// Copies the editor's fonts into public/ so the app never fetches them from a CDN.
import { cpSync, existsSync } from "node:fs";

const source = "node_modules/@excalidraw/excalidraw/dist/prod/fonts";
const target = "public/fonts";

if (!existsSync(source)) {
  console.error(`Fonts not found at ${source}. Run npm install first.`);
  process.exit(1);
}
cpSync(source, target, { recursive: true });
