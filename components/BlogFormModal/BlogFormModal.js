'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './BlogFormModal.module.css';

const EMPTY_FORM = { title: '', content: '', mediumUrl: '', tags: '' };

function isValidUrl(str) {
  if (!str) return true;
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function BlogFormModal({ blog, onClose, onSuccess, showToast }) {
  const isEdit = !!blog;
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const overlayRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    if (blog) {
      setForm({
        title: blog.title || '',
        content: blog.content || '',
        mediumUrl: blog.mediumUrl || '',
        tags: Array.isArray(blog.tags) ? blog.tags.join(', ') : '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [blog]);

  // Focus title on open
  useEffect(() => {
    const t = setTimeout(() => titleRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  // Escape key to close
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, saving]);

  // Lock body scroll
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
    if (!form.content.trim()) errs.content = 'Content is required';
    if (form.mediumUrl.trim() && !isValidUrl(form.mediumUrl.trim())) {
      errs.mediumUrl = 'Enter a valid URL (https://...)';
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
      content: form.content.trim(),
      mediumUrl: form.mediumUrl.trim() || null,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      const url = isEdit ? `/api/blogs/${blog._id}` : '/api/blogs';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const saved = await res.json();
        showToast('success', isEdit ? 'Blog updated successfully' : 'Blog created successfully');
        onSuccess(saved, isEdit);
      } else {
        const data = await res.json().catch(() => ({}));
        showToast('error', data.error || `Failed to save (${res.status})`);
      }
    } catch {
      showToast('error', 'Network error — could not save blog');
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
          <h2 className={styles.modalTitle}>{isEdit ? 'Edit Blog Post' : 'New Blog Post'}</h2>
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
            <label className={styles.label} htmlFor="modal-blog-title">
              Title <span className={styles.required}>*</span>
            </label>
            <input
              ref={titleRef}
              id="modal-blog-title"
              type="text"
              className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Blog post title"
            />
            {errors.title && <span className={styles.fieldError}>{errors.title}</span>}
          </div>

          {/* Content */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-blog-content">
              Content <span className={styles.required}>*</span>
            </label>
            <textarea
              id="modal-blog-content"
              className={`${styles.textarea} ${errors.content ? styles.inputError : ''}`}
              rows={10}
              value={form.content}
              onChange={(e) => set('content', e.target.value)}
              placeholder="Write your blog content here..."
            />
            {errors.content && <span className={styles.fieldError}>{errors.content}</span>}
            <span className={styles.hint}>Plain text. Use line breaks for paragraphs.</span>
          </div>

          {/* Medium URL */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-blog-url">
              Medium URL <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="modal-blog-url"
              type="url"
              className={`${styles.input} ${errors.mediumUrl ? styles.inputError : ''}`}
              value={form.mediumUrl}
              onChange={(e) => set('mediumUrl', e.target.value)}
              placeholder="https://medium.com/@username/post-slug"
            />
            {errors.mediumUrl && <span className={styles.fieldError}>{errors.mediumUrl}</span>}
          </div>

          {/* Tags */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="modal-blog-tags">
              Tags <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="modal-blog-tags"
              type="text"
              className={styles.input}
              value={form.tags}
              onChange={(e) => set('tags', e.target.value)}
              placeholder="backend, nodejs, caching"
            />
            <span className={styles.hint}>Comma-separated</span>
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
                'Update Blog'
              ) : (
                'Create Blog'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
