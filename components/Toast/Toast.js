'use client';

import { useEffect } from 'react';
import styles from './Toast.module.css';

export default function Toast({ type, text, onDismiss }) {
  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [text, onDismiss]);

  if (!text) return null;

  return (
    <div className={`${styles.toast} ${type === 'success' ? styles.success : styles.error}`}>
      <span className={styles.icon}>{type === 'success' ? '✓' : '!'}</span>
      <span className={styles.text}>{text}</span>
      <button className={styles.dismiss} onClick={onDismiss} aria-label="Dismiss">
        ×
      </button>
    </div>
  );
}
