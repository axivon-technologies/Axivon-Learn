import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';

interface AdminCourse {
  id: string;
  title: string;
  slug: string;
  status: string;
  category?: string | { name?: string } | null;
  categoryName?: string;
}

export const AdminCoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await apiRequest<AdminCourse[]>('/api/v1/admin/courses');
        setCourses(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load courses.');
      } finally {
        setLoading(false);
      }
    };

    void loadCourses();
  }, [retryCount]);

  const getCategory = (course: AdminCourse) => {
    if (typeof course.category === 'string') return course.category;
    return course.category?.name || course.categoryName || 'Uncategorized';
  };

  return (
    <div className="app-container" style={{ padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800 }}>
            Course Management
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
            Review, edit, draft, and publish platform courses.
          </p>
        </div>

        <Link to="/admin/courses/new" className="btn btn-primary btn-sm">
          + Add New Course
        </Link>
      </div>

      {loading ? (
        <div className="feedback-box">
          <p className="feedback-desc">Loading courses...</p>
        </div>
      ) : error ? (
        <div className="feedback-box">
          <h4 className="feedback-title">Unable to Load Courses</h4>
          <p className="feedback-desc">{error}</p>
          <button className="btn btn-primary btn-sm" onClick={() => setRetryCount(count => count + 1)}>
            Retry
          </button>
        </div>
      ) : courses.length === 0 ? (
        <div className="feedback-box">
          <h4 className="feedback-title">No Courses Found</h4>
          <p className="feedback-desc">No courses are currently available in the admin catalog.</p>
          <Link to="/admin/courses/new" className="btn btn-primary btn-sm">
            Create Course
          </Link>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-surface-elevated)', borderBottom: '1px solid var(--border-default)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem' }}>Course Title</th>
                <th style={{ padding: '0.875rem 1rem' }}>Category</th>
                <th style={{ padding: '0.875rem 1rem' }}>Status</th>
                <th style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>{course.title}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{getCategory(course)}</td>
                  <td style={{ padding: '1rem' }}>
                    <span className={`badge ${course.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {course.status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <Link to={`/admin/courses/${course.id}/edit`} className="btn btn-secondary btn-sm" style={{ marginRight: '0.5rem' }}>
                      Edit
                    </Link>
                    <Link to={`/admin/courses/${course.id}/curriculum`} className="btn btn-primary btn-sm" style={{ marginRight: '0.5rem' }}>
                      Manage Curriculum
                    </Link>
                    <Link to={`/courses/${course.slug}`} className="btn btn-ghost btn-sm" target="_blank">
                      Preview
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCoursesPage;