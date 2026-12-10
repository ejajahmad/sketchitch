import type { MetadataRoute } from "next";
import { robotsRules } from "@/lib/seo";

// App pages aren't blocked here on purpose: crawlers must be able to load
// them to see their noindex tag, which is what keeps them out of results.
export default function robots(): MetadataRoute.Robots {
  return robotsRules();
}
