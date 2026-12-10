import { serializeJsonLd } from "@/lib/seo";

/** Structured data for search engines, rendered as a JSON-LD script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
