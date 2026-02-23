import Link from 'next/link';
import Image from 'next/image';
import styles from './page.module.css';

export default function Home() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <p className={styles.greeting}>Hi, I&apos;m</p>
            <h1 className={styles.name}>Tanishka Gupta</h1>
            <p className={styles.role}>Backend Developer</p>
            <p className={styles.intro}>
              Backend Developer with 2+ years of experience in Node.js, Express.js,
              MongoDB, and Azure. I specialize in optimizing system performance,
              scaling microservices, and automating workflows — with a proven track
              record of enhancing efficiency by 40%+ and reducing costs.
            </p>
            <div className={styles.links}>
              <Link
                href="/projects"
                className={`${styles.link} ${styles.linkPrimary}`}
              >
                View Projects
              </Link>
              <Link href="/contact" className={styles.link}>
                Get in Touch
              </Link>
            </div>
          </div>
          <div className={styles.heroImage}>
            <Image
              src="/images/profile.jpeg"
              alt="Tanishka Gupta"
              width={280}
              height={350}
              priority
              className={styles.profileImage}
            />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>What I Do</h2>
        <p className={styles.statement}>
          I build and scale backend systems that are maintainable and performant.
          From designing RESTful APIs and MongoDB schemas to migrating
          infrastructure to Azure and integrating third-party APIs — I focus on
          solving real problems with practical engineering. Currently at
          Momkidcare, where I&apos;ve boosted dashboard efficiency by 40%,
          reduced cloud costs by 20%, and automated workflows that cut manual
          workload by 50%.
        </p>
      </section>
    </>
  );
}
