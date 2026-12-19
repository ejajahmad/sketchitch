import Link from "next/link";
import { MermaidEditor } from "@/components/mermaid/MermaidEditor";
import { JsonLd } from "@/components/site/JsonLd";
import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { ResourcePage } from "@/components/site/ResourcePage";
import { PageTransition } from "@/components/ui/PageTransition";
import { findGuide, type Guide } from "@/lib/guides";
import { EDITOR_EXAMPLES } from "@/lib/mermaid";
import { routes } from "@/lib/routes";
import { faqJsonLd } from "@/lib/seo";
import styles from "./resources.module.css";

function ctaHref(guide: Guide): string {
  return guide.templateId ? routes.newFromTemplate(guide.templateId) : routes.app;
}

/** A keyword landing page: a use case, the Mermaid page or a comparison. */
export function GuidePage({ guide }: { guide: Guide }) {
  const related = guide.related.map((path) => findGuide(path)).filter((page): page is Guide => Boolean(page));
  const cta = (
    <Link href={ctaHref(guide)} className={styles.button}>
      {guide.ctaLabel}
    </Link>
  );

  return (
    <PageTransition>
      <JsonLd data={faqJsonLd(guide.faq)} />
      <ResourcePage
        path={guide.path}
        eyebrow={guide.eyebrow}
        title={guide.heading}
        lead={guide.lead}
        action={guide.mermaidExampleId ? undefined : cta}
      >
        {guide.mermaidExampleId && (
          <MermaidEditor
            examples={EDITOR_EXAMPLES}
            initialExampleId={guide.mermaidExampleId}
          />
        )}
        <div className={styles.guide}>
          {guide.previewTemplateId && (
            <TemplatePreview
              templateId={guide.previewTemplateId}
              caption="Opens exactly like this, ready to edit."
            />
          )}
          {guide.sections.map((section) => (
            <section key={section.heading} className={styles.card}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.list && (
                <ul>
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {guide.steps && (
            <section className={styles.card}>
              <h2>How to start</h2>
              <ol className={styles.guideSteps}>
                {guide.steps.map((step) => (
                  <li key={step.title}>
                    <strong>{step.title}.</strong> {step.text}
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className={styles.card}>
            <h2>Questions</h2>
            {guide.faq.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </section>

          {related.length > 0 && (
            <nav className={styles.card} aria-label="Related pages">
              <h2>Keep reading</h2>
              <ul>
                {related.map((page) => (
                  <li key={page.path}>
                    <Link href={page.path}>{page.title}</Link>: {page.description}
                  </li>
                ))}
                <li>
                  <Link href={routes.docs}>Documentation</Link>: how every feature works.
                </li>
              </ul>
            </nav>
          )}
        </div>

        <div className={styles.finish}>
          <h2>Free, no sign-up, works offline</h2>
          {cta}
        </div>
      </ResourcePage>
    </PageTransition>
  );
}
