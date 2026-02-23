import styles from './about.module.css';

export const metadata = {
  title: 'About | Tanishka Gupta',
  description: 'Backend Developer with 2+ years of experience in Node.js, Express.js, MongoDB, and Azure.',
};

const technologies = [
  'JavaScript',
  'Node.js',
  'Express.js',
  'React',
  'MongoDB',
  'Redis',
  'Nginx',
  'Socket.io',
  'AWS',
  'Azure',
  'Git',
  'REST APIs',
  'HTML',
  'CSS',
];

const experience = [
  {
    role: 'Backend Developer',
    company: 'Momkidcare',
    period: 'Jan 2024 — Present',
    location: 'Delhi, India',
    highlights: [
      'Built an in-house omnichannel messaging system using Meta APIs (WhatsApp, Instagram, Messenger), replacing a paid third-party tool and cutting recurring costs.',
      'Implemented an AI-assisted pipeline to normalize and extract entities from unstructured client tags.',
      'Boosted dashboard efficiency by 40% through MongoDB indexing, Express middleware, and Node.js backend enhancements.',
      'Migrated infrastructure to Azure, improving security and reducing cloud costs by 20%.',
      'Developed server-side scripts to automate session status and job date changes, reducing manual workload by 50%.',
      'Optimized backend SEO, increasing organic traffic by 60% and reducing bounce rates by 25%.',
    ],
  },
  {
    role: 'Backend Developer Intern',
    company: 'Momkidcare',
    period: 'Sep 2023 — Dec 2023',
    location: 'Delhi, India',
    highlights: [
      'Set up SSO for admins with advanced authentication protocols, enhancing cross-system access and security.',
      'Enforced search optimizations using indexing, text indexes, and the aggregation framework — 40% improvement in search performance.',
      'Integrated OAuth for Gmail API to securely fetch and store data in MongoDB, enhancing data transmission speed by 25%.',
    ],
  },
];

export default function About() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>About Me</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>My Journey</h2>
        <p className={styles.text}>
          I&apos;m Tanishka Gupta, a Backend Developer based in Delhi, India
          with 2+ years of hands-on experience building production systems.
          I hold a B.Tech in Computer Science from Dr. APJ Abdul Kalam
          Technical University (2019–2023).
        </p>
        <p className={styles.text}>
          My passion lies in the backend — designing databases, building APIs,
          and architecting systems that handle real traffic and real data.
          I&apos;ve consistently delivered measurable impact: cutting costs,
          automating workflows, and scaling microservices for real users.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Work Experience</h2>
        {experience.map((job) => (
          <div key={job.period} className={styles.jobBlock}>
            <h3 className={styles.jobRole}>{job.role}</h3>
            <p className={styles.jobMeta}>
              {job.company} &middot; {job.period} &middot; {job.location}
            </p>
            <ul className={styles.jobList}>
              {job.highlights.map((h, i) => (
                <li key={i} className={styles.jobItem}>{h}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Technologies I Use</h2>
        <ul className={styles.techList}>
          {technologies.map((tech) => (
            <li key={tech} className={styles.techItem}>
              {tech}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>My Approach</h2>
        <p className={styles.text}>
          I believe in solving problems simply. Before writing any code, I take
          time to understand the problem clearly. I prefer straightforward
          solutions over clever ones. Good code is code that works, is easy to
          understand, and is easy to change.
        </p>
        <p className={styles.text}>
          I value clean architecture, proper error handling, and writing code
          that other developers can actually read and maintain. A well-documented
          API and a solid test suite save more time in the long run than any
          shortcut.
        </p>
      </section>
    </div>
  );
}
