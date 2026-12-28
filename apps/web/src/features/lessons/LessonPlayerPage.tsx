
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../services/api';

interface Lesson {
  id: string;
  title: string;
  description?: string;
  contentType?: string;
  videoProvider?: string;
  embedAllowed?: boolean;
  videoEmbedUrl?: string;
  videoUrl?: string;
  fallbackNotice?: string | null;
  resourceUrl?: string;
  resourceLinks?: Array<{ title?: string; url?: string }>;
  sourceAttribution?: string;
  durationMinutes?: number;
  order?: number;
  isLocked?: boolean;
  progress?: { status?: string } | null;
  navigation?: {
    previousLessonId?: string | null;
    nextLessonId?: string | null;
    totalCourseLessons?: number;
  };
  course?: { id?: string; title?: string; slug?: string };
}

export const LessonPlayerPage: React.FC = () => {
  const { courseSlug, lessonId } = useParams<{
    courseSlug: string;
    lessonId: string;
  }>();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState('');

  const loadLesson = async () => {
    if (!lessonId) {
      setError('Lesson ID is missing.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await apiRequest<Lesson>(
        `/api/v1/lessons/${lessonId}`
      );
      setLesson(data);
      setCompleted(data.progress?.status === 'completed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load lesson.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLesson();
  }, [lessonId]);

  const updateCompletion = async () => {
    if (!lessonId || saving) return;

    const nextCompleted = !completed;
    setSaving(true);
    setMessage('');
    setError('');

    try {
      await apiRequest(`/api/v1/lessons/${lessonId}/progress`, {
        method: 'PUT',
        body: JSON.stringify({
          status: nextCompleted ? 'completed' : 'in_progress',
        }),
      });

      setCompleted(nextCompleted);
      setMessage(
        nextCompleted
          ? 'Lesson marked as completed.'
          : 'Lesson progress updated.'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update lesson progress.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="app-container" style={{ padding: '2rem 1rem' }}>
        Loading lesson...
      </div>
    );
  }

  if (error && !lesson) {
    return (
      <div className="app-container" style={{ padding: '2rem 1rem' }}>
        <p role="alert" style={{ color: '#b91c1c', marginBottom: '1rem' }}>
          {error}
        </p>
        <button className="btn btn-primary" onClick={() => void loadLesson()}>
          Try Again
        </button>
        <div style={{ marginTop: '1rem' }}>
          <Link to={`/courses/${courseSlug}`}>Return to Course</Link>
        </div>
      </div>
    );
  }

  if (!lesson) return null;

  const previousId = lesson.navigation?.previousLessonId;
  const nextId = lesson.navigation?.nextLessonId;

  return (
    <div className="app-container" style={{ padding: '2rem 1rem' }}>
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          fontSize: '0.8125rem',
          color: 'var(--text-dim)',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
        }}
      >
        <Link to="/courses">Courses</Link>
        <span>/</span>
        <Link to={`/courses/${courseSlug}`}>
          {lesson.course?.title || courseSlug || 'Course'}
        </Link>
        <span>/</span>
        <span style={{ color: 'var(--text-main)' }}>{lesson.title}</span>
      </div>

      {error && (
        <p role="alert" style={{ color: '#b91c1c', marginBottom: '1rem' }}>
          {error}
        </p>
      )}

      {message && (
        <p role="status" style={{ color: '#166534', marginBottom: '1rem' }}>
          {message}
        </p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              minHeight: '240px',
              aspectRatio: '16 / 9',
              background: '#000',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              marginBottom: '1.5rem',
              border: '1px solid var(--border-default)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {lesson.embedAllowed && lesson.videoEmbedUrl ? (
              <iframe
                src={lesson.videoEmbedUrl}
                title={lesson.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  border: 0,
                }}
              />
            ) : lesson.embedAllowed && lesson.videoUrl ? (
              <video
                controls
                src={lesson.videoUrl}
                style={{ width: '100%', maxHeight: '100%' }}
              >
                Your browser does not support video playback.
              </video>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: '#fff', fontWeight: 600 }}>
                  Lesson media unavailable
                </p>
                <p style={{ color: '#d1d5db', marginTop: '0.75rem' }}>
                  {lesson.fallbackNotice ||
                    'Please use the lesson description and available resources.'}
                </p>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '2rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
                Lesson {lesson.order ?? ''}
              </span>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                {lesson.title}
              </h1>
              {lesson.durationMinutes ? (
                <p style={{ color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  {lesson.durationMinutes} minutes
                </p>
              ) : null}
            </div>

            <button
              onClick={() => void updateCompletion()}
              disabled={saving}
              className={`btn ${completed ? 'btn-secondary' : 'btn-primary'}`}
            >
              {saving
                ? 'Saving...'
                : completed
                  ? '✓ Lesson Completed'
                  : 'Mark as Complete'}
            </button>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Lesson Description & Resources
            </h2>

            <div
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.9375rem',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
              }}
            >
              {lesson.description || 'No lesson description is available.'}
            </div>

            {lesson.fallbackNotice && (
              <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>
                {lesson.fallbackNotice}
              </p>
            )}

            {lesson.resourceUrl && (
              <p style={{ marginTop: '1rem' }}>
                <a href={lesson.resourceUrl} target="_blank" rel="noreferrer">
                  Open lesson resource
                </a>
              </p>
            )}

            {lesson.resourceLinks && lesson.resourceLinks.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                  Additional Resources
                </h3>
                <ul style={{ paddingLeft: '1.25rem' }}>
                  {lesson.resourceLinks.map((resource, index) => (
                    <li key={`${resource.url || 'resource'}-${index}`}>
                      {resource.url ? (
                        <a href={resource.url} target="_blank" rel="noreferrer">
                          {resource.title || resource.url}
                        </a>
                      ) : (
                        resource.title
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lesson.sourceAttribution && (
              <p style={{ marginTop: '1rem', fontSize: '0.8125rem' }}>
                Source: {lesson.sourceAttribution}
              </p>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '1rem',
              marginTop: '1.5rem',
              flexWrap: 'wrap',
            }}
          >
            {previousId ? (
              <Link
                className="btn btn-secondary"
                to={`/learn/${courseSlug}/${previousId}`}
              >
                Previous Lesson
              </Link>
            ) : (
              <span />
            )}

            {nextId ? (
              <Link
                className="btn btn-primary"
                to={`/learn/${courseSlug}/${nextId}`}
              >
                Next Lesson
              </Link>
            ) : (
              <Link className="btn btn-secondary" to={`/courses/${courseSlug}`}>
                Back to Course
              </Link>
            )}
          </div>
        </div>

        <aside>
          <div className="card" style={{ position: 'sticky', top: '90px' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>
              Lesson Information
            </h2>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Course: {lesson.course?.title || courseSlug}
            </p>

            <p style={{ marginTop: '0.75rem', fontSize: '0.875rem' }}>
              Progress:{' '}
              <strong>
                {completed ? 'Completed' : lesson.progress?.status || 'Not started'}
              </strong>
            </p>

            <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Lesson {lesson.order ?? ''} of{' '}
              {lesson.navigation?.totalCourseLessons ?? '—'}
            </p>

            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <Link
                to={`/courses/${courseSlug}`}
                style={{ fontSize: '0.875rem', color: 'var(--color-secondary)' }}
              >
                Return to Course Overview
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default LessonPlayerPage;
