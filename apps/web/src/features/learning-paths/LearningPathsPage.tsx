
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';
import LoadingState from '../../components/feedback/LoadingState';
import EmptyState from '../../components/feedback/EmptyState';
import ErrorState from '../../components/feedback/ErrorState';

interface LearningPathCourse {
  id: string;
  title: string;
  slug: string;
}

interface LearningPath {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: string;
  estimatedHours: number;
  courseCount: number;
  courses: LearningPathCourse[];
}

export const LearningPathsPage: React.FC = () => {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLearningPaths = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiRequest<LearningPath[]>('/api/v1/learning-paths');
      setPaths(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load learning paths.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLearningPaths();
  }, []);

  return (
    <div className="app-container" style={{ padding: '2.5rem 1rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <span className="badge badge-primary">Curated Sequences</span>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.25rem',
            fontWeight: 800,
            marginTop: '0.5rem',
            marginBottom: '0.5rem',
          }}
        >
          Learning Paths
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '640px' }}>
          Follow step-by-step career tracks. Each track bundles multiple
          sequenced courses, lesson milestones, and practical assessments.
        </p>
      </div>

      {loading && (
        <LoadingState message="Fetching published learning paths..." count={2} />
      )}

      {error && (
        <ErrorState
          title="Learning Paths Service Notice"
          message={error}
          onRetry={fetchLearningPaths}
        />
      )}

      {!loading && !error && paths.length === 0 && (
        <EmptyState
          title="No learning paths available"
          description="No learning paths have been published yet. Published paths will appear here."
        />
      )}

      {!loading && !error && paths.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2rem',
          }}
        >
          {paths.map((path) => (
            <div
              key={path.id}
              className="card card-interactive"
              style={{ display: 'flex', flexDirection: 'column' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <span className="badge badge-primary">{path.level}</span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-dim)' }}>
                  {path.estimatedHours} hours
                </span>
              </div>

              <h3
                style={{
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  marginBottom: '0.75rem',
                }}
              >
                {path.title}
              </h3>

              <p
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.9375rem',
                  lineHeight: 1.5,
                  marginBottom: '1.25rem',
                  flex: '1 0 auto',
                }}
              >
                {path.description}
              </p>

              <div style={{ marginBottom: '1.5rem' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'var(--text-dim)',
                    textTransform: 'uppercase',
                    marginBottom: '0.5rem',
                  }}
                >
                  Courses in this path:
                </div>

                {path.courses.length > 0 ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                  >
                    {path.courses.map((course, index) => (
                      <Link
                        key={course.id}
                        to={`/courses/${course.slug}`}
                        style={{
                          color: 'var(--text-muted)',
                          fontSize: '0.875rem',
                          textDecoration: 'none',
                        }}
                      >
                        {index + 1}. {course.title}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem' }}>
                    No published courses are currently available in this path.
                  </p>
                )}
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  {path.courseCount} Courses in Sequence
                </span>
                <Link to="/courses" className="btn btn-primary btn-sm">
                  Explore Courses →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LearningPathsPage;
