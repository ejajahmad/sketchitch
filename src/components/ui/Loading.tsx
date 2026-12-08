import styles from "./Loading.module.css";

/** Full-screen spinner. It fades in after a short delay so quick loads show nothing. */
export function Loading({ label }: { label: string }) {
  return (
    <div className={styles.wrapper} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </div>
  );
}
