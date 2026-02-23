import Link from 'next/link';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <div className={styles.notFound}>
      <h1 className={styles.title}>404</h1>
      <p className={styles.text}>This page doesn&apos;t exist.</p>
      <Link href="/" className={styles.link}>
        Go Home
      </Link>
    </div>
  );
}
