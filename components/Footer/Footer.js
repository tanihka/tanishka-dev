import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.copy}>
          &copy; {new Date().getFullYear()} Tanishka Gupta. All rights reserved.
        </p>
        <ul className={styles.socials}>
          <li>
            <a
              href="https://github.com/taanishkag078"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              GitHub
            </a>
          </li>
          <li>
            <a
              href="https://linkedin.com/in/tanishka--gupta"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              LinkedIn
            </a>
          </li>
          <li>
            <a
              href="mailto:taanishkag078@gmail.com"
              className={styles.socialLink}
            >
              Email
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
