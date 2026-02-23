import styles from './projects.module.css';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';

export const metadata = {
  title: 'Projects | Tanishka',
  description: 'A collection of backend projects and systems I have built.',
};

export const dynamic = 'force-dynamic';

function normalizeTechStack(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function normalizeProject(p) {
  return {
    ...p,
    title: p.title || 'Untitled Project',
    problem: p.problem || null,
    solution: p.solution || null,
    techStack: normalizeTechStack(p.techStack),
    githubLink: p.githubLink || null,
  };
}

async function getProjects() {
  await dbConnect();
  const projects = await Project.find({}).sort({ createdAt: -1 }).lean();
  const parsed = JSON.parse(JSON.stringify(projects));
  return parsed.map(normalizeProject);
}

export default async function Projects() {
  const projects = await getProjects();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Projects</h1>
      <p className={styles.subtitle}>Things I&apos;ve built and problems I&apos;ve solved.</p>

      {projects.length === 0 ? (
        <p className={styles.empty}>No projects yet. Check back soon.</p>
      ) : (
        <div className={styles.list}>
          {projects.map((project) => (
            <article key={project._id} className={styles.project}>
              <h2 className={styles.projectTitle}>{project.title}</h2>

              <div className={styles.detail}>
                <p className={styles.label}>Problem</p>
                <p className={styles.desc}>
                  {project.problem ?? 'No description provided.'}
                </p>
              </div>

              <div className={styles.detail}>
                <p className={styles.label}>Approach / Solution</p>
                <p className={styles.desc}>
                  {project.solution ?? 'No description provided.'}
                </p>
              </div>

              {project.techStack.length > 0 && (
                <div className={styles.detail}>
                  <p className={styles.label}>Tech Stack</p>
                  <ul className={styles.techStack}>
                    {project.techStack.map((tech, index) => (
                      <li key={`${tech}-${index}`} className={styles.techTag}>
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.githubLink && (
                <a
                  href={project.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.githubLink}
                >
                  View on GitHub →
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
