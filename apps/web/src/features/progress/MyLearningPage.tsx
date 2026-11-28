
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';

interface Enrollment {
  id: string;
  courseId: string;
  status: 'completed' | 'in_progress';
  progressPercent: number;
  completedLessonsCount: number;
  totalLessons: number;
  nextLesson: {
    id: string;
    title: string;
    slug: string;
  } | null;
  course: {
    id: string;
    title: string;
    slug: string;
  };
}

export const MyLearningPage: React.FC = () => {
  const [tab, setTab] = useState<'all' | 'in-progress' | 'completed'>('all');
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const data = await apiRequest<Enrollment[]>('/api/v1/enrollments');
        setEnrollments(data);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your enrolled courses.'
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchEnrollments();
  }, []);

  const inProgressCount = enrollments.filter(
    (enrollment) => enrollment.status === 'in_progress'
  ).length;

  const completedCount = enrollments.filter(
    (enrollment) => enrollment.status === 'completed'
  ).length;

  const filteredEnrollments = enrollments.filter((enrollment) => {
    if (tab === 'in-progress') return enrollment.status === 'in_progress';
    if (tab === 'completed') return enrollment.status === 'completed';
    return true;
  });

  return (
    <div className="app-container" style={{ padding: '2rem 1rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          My Learning
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Manage your course enrollments, ongoing modules, and certificates.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setTab('all')}
          className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Enrolled ({enrollments.length})
        </button>
        <button
          onClick={() => setTab('in-progress')}
          className={`btn btn-sm ${tab === 'in-progress' ? 'btn-primary' : 'btn-secondary'}`}
        >
          In Progress ({inProgressCount})
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`btn btn-sm ${tab === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Completed ({completedCount})
        </button>
      </div>

      {loading ? (
        <div className="feedback-box">
          <p className="feedback-desc">Loading your enrolled courses...</p>
        </div>
      ) : error ? (
        <div className="feedback-box">
          <h4 className="feedback-title">Unable to Load My Learning</h4>
          <p className="feedback-desc">{error}</p>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : filteredEnrollments.length === 0 ? (
        <div className="feedback-box">
          <h4 className="feedback-title">
            {tab === 'completed'
              ? 'No Completed Courses Yet'
              : tab === 'in-progress'
                ? 'No Courses In Progress'
                : 'No Enrolled Courses Yet'}
          </h4>
          <p className="feedback-desc">
            {tab === 'completed'
              ? 'Your completed courses will appear here.'
              : tab === 'in-progress'
                ? 'You do not have any courses in progress.'
                : 'You have not enrolled in any courses yet. Browse the course catalog and start learning.'}
          </p>
          {tab === 'all' && (
            <Link to="/courses" className="btn btn-primary btn-sm">
              Browse Courses
            </Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredEnrollments.map((enrollment) => (
            <div key={enrollment.id} className="card card-interactive">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', gap: '0.5rem' }}>
                <span className="badge badge-primary">Enrolled</span>
                <span className={`badge ${enrollment.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                  {enrollment.status === 'completed' ? 'Completed' : 'In Progress'}
                </span>
              </div>

              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                {enrollment.course.title}
              </h3>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                {enrollment.completedLessonsCount} of {enrollment.totalLessons} lessons completed ({enrollment.progressPercent}%).
              </p>

              <div style={{ width: '100%', height: '6px', background: 'var(--border-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.25rem' }}>
                <div style={{ width: `${enrollment.progressPercent}%`, height: '100%', background: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }} />
              </div>

              <Link
                to={
                  enrollment.nextLesson
                    ? `/learn/${enrollment.course.slug}/${enrollment.nextLesson.id}`
                    : `/courses/${enrollment.course.slug}`
                }
                className="btn btn-primary btn-sm"
                style={{ width: '100%' }}
              >
                {enrollment.status === 'completed' ? 'View Course' : 'Resume Learning →'}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyLearningPage;
