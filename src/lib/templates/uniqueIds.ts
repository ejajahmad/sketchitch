import type { ArrowLink } from "../diagram/elements";
import type { Skeleton } from "./shapes";

/**
 * Prefixes every id (and every reference to one) so a template can be added
 * to the same drawing more than once without clashing.
 */
export function withUniqueIds(skeletons: readonly Skeleton[], prefix: string): Skeleton[] {
  const rename = (id: unknown) => (typeof id === "string" ? `${prefix}-${id}` : id);
  return skeletons.map((skeleton) => {
    const copy = { ...skeleton } as Record<string, unknown>;
    copy.id = rename(copy.id);
    for (const end of ["start", "end"] as const) {
      const bound = copy[end] as { id?: string } | undefined;
      if (bound?.id) copy[end] = { ...bound, id: rename(bound.id) };
    }
    const mindMap = (copy.customData as { mindMap?: { parentId: string | null } } | undefined)?.mindMap;
    if (mindMap?.parentId) {
      copy.customData = { ...(copy.customData as object), mindMap: { parentId: rename(mindMap.parentId) } };
    }
    if (Array.isArray(copy.children)) copy.children = copy.children.map(rename);
    return copy as Skeleton;
  });
}

/** Takes the start/end shape ids off arrows, returning them as separate links. */
export function splitArrowLinks(skeletons: readonly Skeleton[]): { skeletons: Skeleton[]; links: ArrowLink[] } {
  const links: ArrowLink[] = [];
  const stripped = skeletons.map((skeleton) => {
    if (skeleton.type !== "arrow") return skeleton;
    const { start, end, ...rest } = skeleton as Skeleton & { start?: { id?: string }; end?: { id?: string } };
    if (start?.id && end?.id && rest.id) links.push({ arrowId: rest.id, from: start.id, to: end.id });
    return rest as Skeleton;
  });
  return { skeletons: stripped, links };
}
