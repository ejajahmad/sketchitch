import Link from "next/link";
import { routes } from "@/lib/routes";
import { TEMPLATE_GUIDES } from "@/lib/templateGuides";
import { getTemplate } from "@/lib/templates";
import { templatePreviewSvg } from "@/lib/templates/preview";
import styles from "./TemplateGallery.module.css";

/** Every template as a card: a hand-drawn picture, what it's for and links to open or read about it. */
export function TemplateGallery() {
  return (
    <>
      <ul className={styles.grid}>
        {TEMPLATE_GUIDES.map((guide) => {
          const template = guide.templateId ? getTemplate(guide.templateId) : undefined;
          if (!template) return null;
          return (
            <li key={guide.path} className={styles.card}>
              <Link href={guide.path} className={styles.picture} aria-label={guide.title}>
                <span
                  // Generated from our own template data, with all text escaped.
                  dangerouslySetInnerHTML={{ __html: templatePreviewSvg(template, { title: guide.title }) }}
                />
              </Link>
              <h2>
                <Link href={guide.path}>{guide.title}</Link>
              </h2>
              <p>{template.description}</p>
              <p className={styles.links}>
                <Link href={routes.newFromTemplate(template.id)}>Open it</Link>
                {" · "}
                <Link href={guide.path}>How to use it</Link>
              </p>
            </li>
          );
        })}
      </ul>
      <div className={styles.more}>
        <h2>Prefer to write diagrams as code?</h2>
        <p>
          The <Link href={routes.mermaidLiveEditor}>Mermaid live editor</Link> turns text into flowcharts, sequence
          diagrams, ER diagrams and more, and opens them on the whiteboard as hand-drawn shapes.
        </p>
      </div>
    </>
  );
}
