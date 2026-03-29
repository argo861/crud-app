import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  hasFilter: boolean;
}

export function EmptyState({ hasFilter }: EmptyStateProps) {
  if (hasFilter) {
    return (
      <div className={styles.container}>
        <div className={styles.icon}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </div>
        <p className={styles.title}>No contacts match your filter</p>
        <p className={styles.subtitle}>Try adjusting your search or tag filter.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.icon}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      </div>
      <p className={styles.title}>No contacts yet</p>
      <p className={styles.subtitle}>Add your first contact using the form above.</p>
    </div>
  );
}
