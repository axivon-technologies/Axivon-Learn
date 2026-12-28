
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

export const DashboardPage: React.FC = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const data = await apiRequest<Enrollment[]>('/api/v1/enrollments');
        setEnrolledCourses(data);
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

  const activeCourse = enrolledCourses.find(
    (course) => course.status === 'in_progress'
  );

  return (
    <div className="app-container" style={{ padding: '2rem 1rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Learner Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Welcome back. Continue your technical learning journey and review your active milestones.
        </p>
      </div>

      {loading ? (
        <div className="feedback-box">
          <p className="feedback-desc">Loading your learning progress...</p>
        </div>
      ) : error ? (
        <div className="feedback-box">
          <h4 className="feedback-title">Unable to Load Dashboard</h4>
          <p className="feedback-desc">{error}</p>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {activeCourse && (
            <div className="card" style={{ background: 'linear-gradient(135deg, var(--bg-surface-elevated), #1A1F36)', border: '1px solid var(--border-default)', marginBottom: '2.5rem', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ maxWidth: '580px' }}>
                  <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
                    Continue Where You Left Off
                  </span>

                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    {activeCourse.course.title}
                  </h2>

                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', marginBottom: '1rem' }}>
                    {activeCourse.nextLesson
                      ? `Next: ${activeCourse.nextLesson.title}`
                      : 'Continue your course'}
                  </p>

                  <div style={{ width: '100%', height: '8px', background: 'var(--border-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div style={{ width: `${activeCourse.progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))', borderRadius: 'var(--radius-full)' }} />
                  </div>

                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-dim)', marginTop: '0.35rem' }}>
                    {activeCourse.completedLessonsCount} of {activeCourse.totalLessons} lessons completed ({activeCourse.progressPercent}%)
                  </div>
                </div>

                <Link
                  to={
                    activeCourse.nextLesson
                      ? `/learn/${activeCourse.course.slug}/${activeCourse.nextLesson.id}`
                      : `/courses/${activeCourse.course.slug}`
                  }
                  className="btn btn-primary"
                >
                  Resume Lesson →
                </Link>
              </div>
            </div>
          )}

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Enrolled Courses</h3>
              <Link to="/courses" style={{ color: 'var(--color-secondary)', fontSize: '0.875rem', fontWeight: 600 }}>
                + Explore Catalog
              </Link>
            </div>

            {enrolledCourses.length === 0 ? (
              <div className="feedback-box">
                <h4 className="feedback-title">No Enrolled Courses Yet</h4>
                <p className="feedback-desc">
                  You haven't enrolled in any courses yet. Browse our curated course catalog and start learning.
                </p>
                <Link to="/courses" className="btn btn-primary btn-sm">
                  Browse Catalog
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {enrolledCourses.map((course) => (
                  <div key={course.id} className="card card-interactive">
                    <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                      {course.course.title}
                    </h4>

                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      {course.status === 'completed' ? 'Completed' : 'In Progress'}: {course.progressPercent}% ({course.completedLessonsCount}/{course.totalLessons} Lessons)
                    </div>

                    <div style={{ width: '100%', height: '6px', background: 'var(--border-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.25rem' }}>
                      <div style={{ width: `${course.progressPercent}%`, height: '100%', background: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }} />
                    </div>

                    <Link
                      to={`/courses/${course.course.slug}`}
                      className="btn btn-secondary btn-sm"
                      style={{ width: '100%' }}
                    >
                      View Course Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
