// Brings drawings from backups and synced folders into this browser.
import { decideMerge, metaFromFileInfo, type DrawingFile } from "./drawingFile";
import { saveFiles } from "./files";
import { ensureFolder } from "./folders";
import { listAllScenes, putScene } from "./scenes";
import type { SceneMeta } from "./types";

export type ImportSummary = { created: number; updated: number; skipped: number };

export type MakeThumbnail = (drawing: DrawingFile) => Promise<string | null>;

type ImportOptions = {
  /** Previews to use instead of rendering them (backups carry their own). */
  thumbnails?: ReadonlyMap<string, string | null>;
  /** Renders a preview for drawings without one; skipped in tests and on failure. */
  makeThumbnail?: MakeThumbnail;
};

/** Adds new drawings and replaces older local copies; never overwrites newer local work. */
export async function importDrawings(
  drawings: readonly DrawingFile[],
  options: ImportOptions = {},
): Promise<ImportSummary> {
  const local = new Map((await listAllScenes()).map((meta) => [meta.id, meta]));
  const summary: ImportSummary = { created: 0, updated: 0, skipped: 0 };

  for (const drawing of drawings) {
    const decision = decideMerge(local.get(drawing.info.id), drawing.info);
    if (decision === "skip") {
      summary.skipped++;
      continue;
    }
    await writeDrawing(drawing, await pickThumbnail(drawing, options));
    summary[decision === "create" ? "created" : "updated"]++;
  }
  return summary;
}

async function writeDrawing(drawing: DrawingFile, thumbnail: string | null): Promise<void> {
  if (drawing.info.folder) await ensureFolder(drawing.info.folder);
  await saveFiles(drawing.files);
  const meta: SceneMeta = metaFromFileInfo(drawing.info, thumbnail);
  await putScene(meta, drawing.content);
}

async function pickThumbnail(drawing: DrawingFile, options: ImportOptions): Promise<string | null> {
  const known = options.thumbnails?.get(drawing.info.id);
  if (known !== undefined) return known;
  if (!options.makeThumbnail) return null;
  try {
    return await options.makeThumbnail(drawing);
  } catch {
    return null;
  }
}

