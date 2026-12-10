"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { TEMPLATES, type Template } from "@/lib/templates";
import { templatePreview } from "@/lib/templates/convert";
import styles from "./TemplatePicker.module.css";

type Props = {
  title?: string;
  onPick: (template: Template) => void;
  onClose: () => void;
};

export function TemplatePicker({ title = "Start from a template", onPick, onClose }: Props) {
  const previews = useTemplatePreviews();
  return (
    <Modal title={title} onClose={onClose} wide>
      <div className={styles.grid}>
        {TEMPLATES.map((template, index) => (
          <button
            key={template.id}
            className={styles.card}
            style={{ "--stagger": index } as React.CSSProperties}
            onClick={() => onPick(template)}
          >
            <span
              className={styles.preview}
              // The SVG is generated locally from our own template data.
              dangerouslySetInnerHTML={previews[template.id] ? { __html: previews[template.id] } : undefined}
            />
            <span className={styles.name}>{template.name}</span>
            <span className={styles.description}>{template.description}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

/** Renders previews one by one, so the picker opens instantly and fills in. */
function useTemplatePreviews(): Record<string, string> {
  const [previews, setPreviews] = useState<Record<string, string>>({});
  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const template of TEMPLATES) {
        const svg = await templatePreview(template).catch(() => null);
        if (cancelled) return;
        if (svg) setPreviews((current) => ({ ...current, [template.id]: svg }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return previews;
}
