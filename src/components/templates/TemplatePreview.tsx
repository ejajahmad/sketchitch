import { getTemplate } from "@/lib/templates";
import { templatePreviewSvg } from "@/lib/templates/preview";
import styles from "./TemplatePreview.module.css";

/** A hand-drawn picture of a template, drawn on the server so it's part of the page's HTML. */
export function TemplatePreview({ templateId, caption }: { templateId: string; caption?: string }) {
  const template = getTemplate(templateId);
  if (!template) return null;
  return (
    <figure className={styles.figure}>
      <div
        className={styles.drawing}
        // Generated from our own template data, with all text escaped.
        dangerouslySetInnerHTML={{ __html: templatePreviewSvg(template) }}
      />
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
