
import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  courseCount?: number;
}

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await apiRequest<AdminCategory[]>(
          '/api/v1/admin/categories'
        );
        setCategories(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to load categories.'
        );
      } finally {
        setLoading(false);
      }
    };

    void loadCategories();
  }, [retryCount]);

  const resetForm = () => {
    setName('');
    setSlug('');
    setEditingId(null);
    setMessage('');
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!editingId) {
      setSlug(
        value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
      );
    }
  };

  const handleEdit = (category: AdminCategory) => {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setMessage('');
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage('');

    try {
      const payload = { name: name.trim(), slug: slug.trim() };

      if (editingId) {
        const updated = await apiRequest<AdminCategory>(
          `/api/v1/admin/categories/${editingId}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          }
        );

        setCategories((current) =>
          current.map((category) =>
            category.id === editingId ? updated : category
          )
        );
        setMessage('Category updated successfully.');
      } else {
        const created = await apiRequest<AdminCategory>(
          '/api/v1/admin/categories',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );

        setCategories((current) => [...current, created]);
        setMessage('Category created successfully.');
      }

      resetForm();
      setMessage(
        editingId
          ? 'Category updated successfully.'
          : 'Category created successfully.'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save category.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-container" style={{ padding: '2rem 1rem' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
        Categories & Tags Manager
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Organize courses by technology domains.
      </p>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>
          {editingId ? 'Edit Category' : 'Create Category'}
        </h3>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ flex: '1 1 220px' }}>
              <label htmlFor="category-name">Category Name</label>
              <input
                id="category-name"
                className="input"
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                placeholder="e.g. Web Development"
                required
                style={{ width: '100%', marginTop: '0.5rem' }}
              />
            </div>

            <div style={{ flex: '1 1 220px' }}>
              <label htmlFor="category-slug">Slug</label>
              <input
                id="category-slug"
                className="input"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="e.g. web-development"
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                title="Use lowercase letters, numbers and hyphens."
                style={{ width: '100%', marginTop: '0.5rem' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'end', gap: '0.5rem' }}>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={saving || !name.trim() || !slug.trim()}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Category'
                    : 'Add Category'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        {message && (
          <p style={{ color: 'var(--text-success)', marginTop: '1rem' }}>
            {message}
          </p>
        )}
        {error && (
          <p style={{ color: 'var(--color-danger, #dc2626)', marginTop: '1rem' }}>
            {error}
          </p>
        )}
      </div>

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        {loading ? (
          <p style={{ padding: '1.5rem' }}>Loading categories...</p>
        ) : error && categories.length === 0 ? (
          <div style={{ padding: '1.5rem' }}>
            <p>{error}</p>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <p style={{ padding: '1.5rem' }}>No categories found. Create your first category above.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-surface-elevated)', borderBottom: '1px solid var(--border-default)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem' }}>Category Name</th>
                <th style={{ padding: '0.875rem 1rem' }}>Slug</th>
                <th style={{ padding: '0.875rem 1rem' }}>Courses</th>
                <th style={{ padding: '0.875rem 1rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>
                    {category.name}
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                    {category.slug}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {category.courseCount ?? '—'}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleEdit(category)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
