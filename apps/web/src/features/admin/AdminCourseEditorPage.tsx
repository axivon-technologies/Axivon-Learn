
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../services/api';

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
}

interface AdminCourse {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  category: string | { name?: string };
  level?: string;
  status: string;
}

export const AdminCourseEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('beginner');
  const [status, setStatus] = useState('draft');
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setError(null);

      try {
        const categoryData = await apiRequest<AdminCategory[]>(
          '/api/v1/admin/categories'
        );
        setCategories(categoryData);

        if (categoryData.length > 0) {
          setCategory(categoryData[0].name);
        }

        if (id) {
          setLoading(true);
          const course = await apiRequest<AdminCourse>(
            `/api/v1/admin/courses/${id}`
          );

          setTitle(course.title || '');
          setSlug(course.slug || '');
          setSummary(course.summary || '');
          setDescription(course.description || '');
          setCategory(
            typeof course.category === 'string'
              ? course.category
              : course.category?.name || categoryData[0]?.name || ''
          );
          setLevel(course.level || 'beginner');
          setStatus(course.status || 'draft');
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to load course details.'
        );
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, [id]);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!isEditing || !slug) {
      setSlug(
        value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
      );
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        summary: summary.trim(),
        description: description.trim(),
        category,
        level,
        status,
      };

      if (id) {
        await apiRequest<AdminCourse>(`/api/v1/admin/courses/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest<AdminCourse>('/api/v1/admin/courses', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      setSaved(true);
      setTimeout(() => navigate('/admin/courses'), 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save course.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="app-container" style={{ padding: '2rem 1rem' }}>
        Loading course details...
      </div>
    );
  }

  return (
    <div className="app-container" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/admin/courses" style={{ fontSize: '0.8125rem', color: 'var(--text-dim)' }}>
          ← Back to Course List
        </Link>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem' }}>
          {isEditing ? 'Edit Course' : 'Create New Course'}
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="card"
        style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
      >
        <div className="form-group">
          <label className="form-label">Course Title</label>
          <input
            type="text"
            className="form-input"
            value={title}
            onChange={(event) => handleTitleChange(event.target.value)}
            placeholder="e.g. Distributed Cloud Architecture"
            minLength={3}
            maxLength={160}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">URL Slug</label>
          <input
            type="text"
            className="form-input"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="e.g. distributed-cloud-architecture"
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Course Summary</label>
          <textarea
            className="form-input"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            placeholder="Write a short summary of this course (at least 10 characters)."
            minLength={10}
            maxLength={500}
            rows={3}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description (Optional)</label>
          <textarea
            className="form-input"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Provide more details about the course."
            maxLength={5000}
            rows={4}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-input"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
            >
              <option value="">Select a category</option>
              {categories.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Difficulty Level</label>
            <select
              className="form-input"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Publication Status</label>
          <select
            className="form-input"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {error && (
          <p style={{ color: 'var(--color-danger, #dc2626)' }}>{error}</p>
        )}

        {saved && (
          <p style={{ color: 'var(--text-success)' }}>
            Course saved successfully. Returning to course list...
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <Link to="/admin/courses" className="btn btn-ghost">
            Cancel
          </Link>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || categories.length === 0}
          >
            {saving ? 'Saving...' : 'Save Course'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminCourseEditorPage;
