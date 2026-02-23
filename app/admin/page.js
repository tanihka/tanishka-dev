'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import styles from './admin.module.css';
import BlogFormModal from '@/components/BlogFormModal/BlogFormModal';
import ProjectFormModal from '@/components/ProjectFormModal/ProjectFormModal';
import Toast from '@/components/Toast/Toast';

export default function AdminPage() {
  const router = useRouter();

  // UI state
  const [activeTab, setActiveTab] = useState('projects');
  const [toast, setToast] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  // Blog state
  const [blogs, setBlogs] = useState([]);
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [blogToEdit, setBlogToEdit] = useState(null);
  const [deletingBlogId, setDeletingBlogId] = useState(null);

  // Project state
  const [projects, setProjects] = useState([]);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);

  // Contact state
  const [contacts, setContacts] = useState([]);
  const [refreshingContacts, setRefreshingContacts] = useState(false);
  const [expandedMessageId, setExpandedMessageId] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const refreshTimerRef = useRef(null);

  // ---- Helpers ----
  const showToast = useCallback((type, text) => {
    setToast({ type, text });
  }, []);

  const clearToast = useCallback(() => {
    setToast({ type: '', text: '' });
  }, []);

  const safeTechStack = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') return val.split(',').map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const truncate = (str, max = 70) => {
    if (!str || str.length <= max) return str || '';
    return str.slice(0, max) + '\u2026';
  };

  const copyToClipboard = async (text, fieldKey) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      showToast('error', 'Failed to copy');
    }
  };

  const handleRefreshContacts = async () => {
    if (refreshingContacts) return;
    setRefreshingContacts(true);
    await fetchContacts();
    setRefreshingContacts(false);
  };

  // ---- Logout (clears HTTP-only cookie via API) ----
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Best-effort; redirect anyway
    }
    router.push('/login');
  };

  // ---- Fetch data ----
  const fetchBlogs = useCallback(async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data = await res.json();
        setBlogs(Array.isArray(data) ? data : []);
      }
    } catch {
      showToast('error', 'Failed to load blogs');
    }
  }, [showToast]);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      }
    } catch {
      showToast('error', 'Failed to load projects');
    }
  }, [showToast]);

  const fetchContacts = useCallback(async () => {
    try {
      const res = await fetch('/api/contact');
      if (res.ok) {
        const data = await res.json();
        setContacts(Array.isArray(data) ? data : []);
      } else if (res.status === 401) {
        // Token expired — redirect to login
        router.push('/login');
        return;
      }
    } catch {
      showToast('error', 'Failed to load messages');
    }
  }, [showToast, router]);

  // Load all data on mount (middleware already verified auth)
  useEffect(() => {
    setLoading(true);
    Promise.all([fetchBlogs(), fetchProjects(), fetchContacts()]).finally(() =>
      setLoading(false)
    );
  }, [fetchBlogs, fetchProjects, fetchContacts]);

  // Auto-refresh contacts every 12s
  useEffect(() => {
    refreshTimerRef.current = setInterval(() => {
      if (document.visibilityState === 'visible') fetchContacts();
    }, 12000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') fetchContacts();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(refreshTimerRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchContacts]);

  // ---- Blog CRUD ----
  const openBlogModal = (blog = null) => {
    setBlogToEdit(blog);
    setBlogModalOpen(true);
  };

  const closeBlogModal = () => {
    setBlogModalOpen(false);
    setBlogToEdit(null);
  };

  const handleBlogSaved = (saved, wasEdit) => {
    if (wasEdit) {
      setBlogs((prev) => prev.map((b) => (b._id === saved._id ? saved : b)));
    } else {
      setBlogs((prev) => [saved, ...prev]);
    }
    closeBlogModal();
  };

  const deleteBlog = async (id) => {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    setDeletingBlogId(id);
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('success', 'Blog deleted');
        setBlogs((prev) => prev.filter((b) => b._id !== id));
      } else if (res.status === 401) {
        router.push('/login');
      } else {
        showToast('error', 'Failed to delete blog');
      }
    } catch {
      showToast('error', 'Failed to delete blog');
    } finally {
      setDeletingBlogId(null);
    }
  };

  // ---- Project CRUD ----
  const openProjectModal = (project = null) => {
    setProjectToEdit(project);
    setProjectModalOpen(true);
  };

  const closeProjectModal = () => {
    setProjectModalOpen(false);
    setProjectToEdit(null);
  };

  const handleProjectSaved = (saved, wasEdit) => {
    if (wasEdit) {
      setProjects((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
    } else {
      setProjects((prev) => [saved, ...prev]);
    }
    closeProjectModal();
  };

  const deleteProject = async (id) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    setDeletingProjectId(id);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('success', 'Project deleted');
        setProjects((prev) => prev.filter((p) => p._id !== id));
      } else if (res.status === 401) {
        router.push('/login');
      } else {
        showToast('error', 'Failed to delete project');
      }
    } catch {
      showToast('error', 'Failed to delete project');
    } finally {
      setDeletingProjectId(null);
    }
  };

  // =========================================================
  // ADMIN DASHBOARD
  // =========================================================
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Admin Panel</h1>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>

      {toast.text && (
        <Toast type={toast.type} text={toast.text} onDismiss={clearToast} />
      )}

      <div className={styles.tabs}>
        {['projects', 'blogs', 'contacts'].map((tab) => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'contacts' ? 'Messages' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {loading && <p className={styles.loadingText}>Loading data...</p>}

      {/* ============================================ */}
      {/*  PROJECTS TAB                                */}
      {/* ============================================ */}
      {activeTab === 'projects' && !loading && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Projects
              <span className={styles.count}>{projects.length}</span>
            </h2>
            <button
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={() => openProjectModal()}
            >
              + Add Project
            </button>
          </div>

          {projects.length === 0 ? (
            <p className={styles.empty}>No projects yet. Click &quot;+ Add Project&quot; to create one.</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Tech Stack</th>
                    <th>GitHub</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project._id}>
                      <td className={styles.cellTitle}>{project.title || '\u2014'}</td>
                      <td className={styles.cellTech}>
                        {safeTechStack(project.techStack).join(', ') || '\u2014'}
                      </td>
                      <td>
                        {project.githubLink ? (
                          <a
                            href={project.githubLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.tableLink}
                          >
                            Link
                          </a>
                        ) : (
                          '\u2014'
                        )}
                      </td>
                      <td>
                        <div className={styles.btnGroup}>
                          <button
                            className={`${styles.btn} ${styles.btnSmall} ${styles.btnPrimary}`}
                            onClick={() => openProjectModal(project)}
                            disabled={deletingProjectId === project._id}
                          >
                            Edit
                          </button>
                          <button
                            className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`}
                            onClick={() => deleteProject(project._id)}
                            disabled={deletingProjectId === project._id}
                          >
                            {deletingProjectId === project._id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {projectModalOpen && (
            <ProjectFormModal
              project={projectToEdit}
              onClose={closeProjectModal}
              onSuccess={handleProjectSaved}
              showToast={showToast}
            />
          )}
        </section>
      )}

      {/* ============================================ */}
      {/*  BLOGS TAB                                   */}
      {/* ============================================ */}
      {activeTab === 'blogs' && !loading && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Blog Posts
              <span className={styles.count}>{blogs.length}</span>
            </h2>
            <button
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={() => openBlogModal()}
            >
              + Add Blog
            </button>
          </div>

          {blogs.length === 0 ? (
            <p className={styles.empty}>No blog posts yet. Click &quot;+ Add Blog&quot; to create one.</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Tags</th>
                    <th>Medium</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog) => (
                    <tr key={blog._id}>
                      <td className={styles.cellTitle}>{blog.title || '\u2014'}</td>
                      <td>
                        <div className={styles.cellTags}>
                          {Array.isArray(blog.tags) && blog.tags.length > 0
                            ? blog.tags.map((t) => (
                                <span key={t} className={styles.tag}>{t}</span>
                              ))
                            : '\u2014'}
                        </div>
                      </td>
                      <td>
                        {blog.mediumUrl ? (
                          <a
                            href={blog.mediumUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.tableLink}
                          >
                            Link
                          </a>
                        ) : (
                          '\u2014'
                        )}
                      </td>
                      <td className={styles.cellDate}>
                        {blog.createdAt
                          ? new Date(blog.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : '\u2014'}
                      </td>
                      <td>
                        <div className={styles.btnGroup}>
                          <button
                            className={`${styles.btn} ${styles.btnSmall} ${styles.btnPrimary}`}
                            onClick={() => openBlogModal(blog)}
                            disabled={deletingBlogId === blog._id}
                          >
                            Edit
                          </button>
                          <button
                            className={`${styles.btn} ${styles.btnSmall} ${styles.btnDanger}`}
                            onClick={() => deleteBlog(blog._id)}
                            disabled={deletingBlogId === blog._id}
                          >
                            {deletingBlogId === blog._id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {blogModalOpen && (
            <BlogFormModal
              blog={blogToEdit}
              onClose={closeBlogModal}
              onSuccess={handleBlogSaved}
              showToast={showToast}
            />
          )}
        </section>
      )}

      {/* ============================================ */}
      {/*  CONTACTS / MESSAGES TAB                     */}
      {/* ============================================ */}
      {activeTab === 'contacts' && !loading && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Contact Messages
              <span className={styles.count}>{contacts.length}</span>
            </h2>
            <button
              className={`${styles.btn} ${styles.btnGhost}`}
              onClick={handleRefreshContacts}
              disabled={refreshingContacts}
            >
              {refreshingContacts ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {contacts.length === 0 ? (
            <p className={styles.empty}>No messages yet.</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((c) => {
                    const isExpanded = expandedMessageId === c._id;
                    const msgText = c.message || '';
                    const isLong = msgText.length > 70;

                    return (
                      <tr key={c._id}>
                        <td className={styles.cellTitle}>{c.name || '\u2014'}</td>
                        <td>
                          <div className={styles.cellEmailWrap}>
                            {c.email ? (
                              <a href={`mailto:${c.email}`} className={styles.tableLink}>
                                {c.email}
                              </a>
                            ) : (
                              '\u2014'
                            )}
                            {c.email && (
                              <button
                                className={styles.copyBtn}
                                onClick={() => copyToClipboard(c.email, `email-${c._id}`)}
                                title="Copy email"
                              >
                                {copiedField === `email-${c._id}` ? '\u2713' : 'Copy'}
                              </button>
                            )}
                          </div>
                        </td>
                        <td className={styles.cellMsg}>
                          <span className={styles.cellMsgText}>
                            {isExpanded || !isLong ? msgText : truncate(msgText, 70)}
                          </span>
                          {isLong && (
                            <button
                              className={styles.expandBtn}
                              onClick={() =>
                                setExpandedMessageId(isExpanded ? null : c._id)
                              }
                            >
                              {isExpanded ? 'less' : 'more'}
                            </button>
                          )}
                        </td>
                        <td className={styles.cellDate}>
                          {c.createdAt
                            ? new Date(c.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : '\u2014'}
                        </td>
                        <td>
                          <button
                            className={styles.copyBtn}
                            onClick={() => copyToClipboard(msgText, `msg-${c._id}`)}
                            title="Copy message"
                          >
                            {copiedField === `msg-${c._id}` ? '\u2713 Copied' : 'Copy msg'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
