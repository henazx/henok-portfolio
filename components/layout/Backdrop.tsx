import styles from "./Backdrop.module.css";

/**
 * Static colour wash behind the glass surfaces. All decorative motion layers
 * were removed; the remaining texture is non-interactive and hidden from
 * assistive technology.
 */
export function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <span className={styles.noise} />
    </div>
  );
}
