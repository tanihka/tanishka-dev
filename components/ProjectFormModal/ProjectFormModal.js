'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './ProjectFormModal.module.css';

const EMPTY_FORM = { title: '', problem: '', solution: '', techStack: '', githubLink: '' };

function isValidUrl(str) {
  if (!str) return true;
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function ProjectFormModal({ project, onClose, onSuccess, showToast }) {
  const isEdit = !!project;
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const overlayRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    if (project) {
      const ts = Array.isArray(project.techStack)
        ? project.techStack.join(', ')
        : typeof project.techStack === 'string'
        ? project.techStack
        : '';
      setForm({
        title: project.title || '',
        problem: project.problem || '',
        solution: project.solution || '',
        techStack: ts,
        githubLink: project.githubLink || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [project]);

  useEffect(() => {
    const t = setTimeout(() => titleRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, saving]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current && !saving) onClose();
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.problem.trim()) errs.problem = 'Problem is required';
    if (!form.solution.trim()) errs.solution = 'Solution is required';
    if (!form.techStack.trim()) errs.techStack = 'Tech stack is required';
    if (!form.githubLink.trim()) {
      errs.githubLink = 'GitHub link is required';
    } else if (!isValidUrl(form.githubLink.trim())) {
      errs.githubLink = 'Enter a valid URL (https://...)';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      problem: form.problem.trim(),
      solution: form.solution.trim(),
      techStack: form.techStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      githubLink: form.githubLink.trim(),
    };

    try {
      const url = isEdit ? `/api/projects/${project._id}` : '/api/projects';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const saved = await res.json();
        showToast('success', isEdit ? 'Project updated successfully' : 'Project created successfully');
        onSuccess(saved, isEdit);
      } else {
        const data = await res.json().catch(() => ({}));
        showToast('error', data.error || `Failed to save (${res.status})`);
      }
    } catch {
      showToast('error', 'Network error — could not save project');
    } finally {
      setSaving(false);
    }
  };

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  return (
    <div className={styles.overlay} ref={overlayRef} onClick={handleOverlayClick}>
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{isEdit ? 'Edit Project' : 'New Project'}</h2>
          <button
            className={styles.closeBtn}
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form className={styles.modalBody} onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-proj-title">
              Title <span className={styles.required}>*</span>
            </label>
            <input
              ref={titleRef}
              id="modal-proj-title"
              type="text"
              className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="e.g. REST API Gateway"
            />
            {errors.title && <span className={styles.fieldError}>{errors.title}</span>}
          </div>

          {/* Problem */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-proj-problem">
              Problem <span className={styles.required}>*</span>
            </label>
            <textarea
              id="modal-proj-problem"
              className={`${styles.textarea} ${errors.problem ? styles.inputError : ''}`}
              rows={3}
              value={form.problem}
              onChange={(e) => set('problem', e.target.value)}
              placeholder="What problem does this project solve?"
            />
            {errors.problem && <span className={styles.fieldError}>{errors.problem}</span>}
          </div>

          {/* Solution */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-proj-solution">
              Approach / Solution <span className={styles.required}>*</span>
            </label>
            <textarea
              id="modal-proj-solution"
              className={`${styles.textarea} ${errors.solution ? styles.inputError : ''}`}
              rows={3}
              value={form.solution}
              onChange={(e) => set('solution', e.target.value)}
              placeholder="How did you solve it?"
            />
            {errors.solution && <span className={styles.fieldError}>{errors.solution}</span>}
          </div>

          {/* Tech Stack */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-proj-tech">
              Tech Stack <span className={styles.required}>*</span>
            </label>
            <input
              id="modal-proj-tech"
              type="text"
              className={`${styles.input} ${errors.techStack ? styles.inputError : ''}`}
              value={form.techStack}
              onChange={(e) => set('techStack', e.target.value)}
              placeholder="Node.js, MongoDB, Express"
            />
            {errors.techStack && <span className={styles.fieldError}>{errors.techStack}</span>}
            <span className={styles.hint}>Comma-separated</span>
          </div>

          {/* GitHub Link */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-proj-github">
              GitHub Link <span className={styles.required}>*</span>
            </label>
            <input
              id="modal-proj-github"
              type="url"
              className={`${styles.input} ${errors.githubLink ? styles.inputError : ''}`}
              value={form.githubLink}
              onChange={(e) => set('githubLink', e.target.value)}
              placeholder="https://github.com/username/repo"
            />
            {errors.githubLink && <span className={styles.fieldError}>{errors.githubLink}</span>}
          </div>

          {/* Actions */}
          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={saving}>
              {saving ? (
                <>
                  <span className={styles.spinner} />
                  Saving...
                </>
              ) : isEdit ? (
                'Update Project'
              ) : (
                'Create Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
