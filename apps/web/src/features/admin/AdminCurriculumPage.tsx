import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../services/api';

interface Lesson {
  id: string;
  title: string;
  slug: string;
  description?: string;
  contentType?: string;
  videoProvider?: string;
  videoUrl?: string;
  resourceUrl?: string;
  durationMinutes?: number;
  order: number;
  isRequired: boolean;
  isFreePreview: boolean;
  status: string;
}

interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  modules: Module[];
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.7rem',
  border: '1px solid var(--border-default)',
  borderRadius: '8px',
  background: 'var(--bg-surface)',
  color: 'var(--text-primary)',
};

export const AdminCurriculumPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [moduleId, setModuleId] = useState('');
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDescription, setModuleDescription] = useState('');

  const [lessonModuleId, setLessonModuleId] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonSlug, setLessonSlug] = useState('');
  const [lessonDescription, setLessonDescription] = useState('');
  const [contentType, setContentType] = useState('video');
  const [videoProvider, setVideoProvider] = useState('youtube');
  const [videoUrl, setVideoUrl] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [duration, setDuration] = useState(15);
  const [isRequired, setIsRequired] = useState(true);
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [lessonStatus, setLessonStatus] = useState('published');

  const loadCourse = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await apiRequest<Course>(`/api/v1/admin/courses/${id}`);
      setCourse(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load curriculum.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCourse();
  }, [id]);

  const resetModule = () => {
    setModuleId('');
    setModuleTitle('');
    setModuleDescription('');
  };

  const resetLesson = () => {
    setLessonId('');
    setLessonTitle('');
    setLessonSlug('');
    setLessonDescription('');
    setContentType('video');
    setVideoProvider('youtube');
    setVideoUrl('');
    setResourceUrl('');
    setDuration(15);
    setIsRequired(true);
    setIsFreePreview(false);
    setLessonStatus('published');
  };

  const saveModule = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!id) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        title: moduleTitle.trim(),
        description: moduleDescription.trim(),
      };
      if (moduleId) {
        await apiRequest(`/api/v1/admin/modules/${moduleId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(`/api/v1/admin/courses/${id}/modules`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetModule();
      await loadCourse();
      setMessage('Module saved successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save module.');
    } finally {
      setSaving(false);
    }
  };

  const editModule = (module: Module) => {
    setModuleId(module.id);
    setModuleTitle(module.title);
    setModuleDescription(module.description || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveLesson = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!lessonModuleId) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        title: lessonTitle.trim(),
        slug: lessonSlug.trim().toLowerCase(),
        description: lessonDescription.trim(),
        contentType,
        videoProvider: contentType === 'video' ? videoProvider : 'none',
        videoUrl: videoUrl.trim(),
        resourceUrl: resourceUrl.trim(),
        durationMinutes: Number(duration),
        isRequired,
        isFreePreview,
        status: lessonStatus,
      };
      if (lessonId) {
        await apiRequest(`/api/v1/admin/lessons/${lessonId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(`/api/v1/admin/modules/${lessonModuleId}/lessons`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetLesson();
      await loadCourse();
      setMessage('Lesson saved successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save lesson.');
    } finally {
      setSaving(false);
    }
  };

  const editLesson = (lesson: Lesson, parentId: string) => {
    setLessonModuleId(parentId);
    setLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setLessonSlug(lesson.slug);
    setLessonDescription(lesson.description || '');
    setContentType(lesson.contentType || 'video');
    setVideoProvider(lesson.videoProvider || 'youtube');
    setVideoUrl(lesson.videoUrl || '');
    setResourceUrl(lesson.resourceUrl || '');
    setDuration(lesson.durationMinutes || 15);
    setIsRequired(lesson.isRequired);
    setIsFreePreview(lesson.isFreePreview);
    setLessonStatus(lesson.status || 'published');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return <div className="app-container" style={{ padding: '2rem' }}>Loading curriculum...</div>;
  }

  if (!course) {
    return (
      <div className="app-container" style={{ padding: '2rem' }}>
        <p>{error || 'Course not found.'}</p>
        <Link to="/admin/courses">Back to courses</Link>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ padding: '2rem 1rem' }}>
      <Link to="/admin/courses" style={{ color: 'var(--text-muted)' }}>← Back to courses</Link>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '1rem 0 0.4rem' }}>Curriculum Management</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{course.title}</p>

      {error && <div className="feedback-box"><p style={{ color: 'var(--color-danger, #dc2626)' }}>{error}</p></div>}
      {message && <p style={{ color: 'var(--text-success)', margin: '1rem 0' }}>{message}</p>}

      <form onSubmit={saveModule} className="card" style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
        <h2>{moduleId ? 'Edit Module' : 'Add Module'}</h2>
        <input style={inputStyle} value={moduleTitle} onChange={e => setModuleTitle(e.target.value)} placeholder="Module title" minLength={2} maxLength={160} required />
        <textarea style={inputStyle} value={moduleDescription} onChange={e => setModuleDescription(e.target.value)} placeholder="Module description (optional)" maxLength={1000} rows={2} />
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : moduleId ? 'Update Module' : 'Add Module'}</button>
          {moduleId && <button type="button" className="btn btn-ghost" onClick={resetModule}>Cancel</button>}
        </div>
      </form>

      <form onSubmit={saveLesson} className="card" style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
        <h2>{lessonId ? 'Edit Lesson' : 'Add Lesson'}</h2>
        <select style={inputStyle} value={lessonModuleId} onChange={e => setLessonModuleId(e.target.value)} required>
          <option value="">Select module</option>
          {course.modules.map(module => <option key={module.id} value={module.id}>{module.title}</option>)}
        </select>
        <input style={inputStyle} value={lessonTitle} onChange={e => {
          const value = e.target.value;
          setLessonTitle(value);
          if (!lessonId || !lessonSlug) setLessonSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
        }} placeholder="Lesson title" minLength={2} maxLength={160} required />
        <input style={inputStyle} value={lessonSlug} onChange={e => setLessonSlug(e.target.value)} placeholder="lesson-url-slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
        <textarea style={inputStyle} value={lessonDescription} onChange={e => setLessonDescription(e.target.value)} placeholder="Lesson description" rows={2} maxLength={2000} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem' }}>
          <select style={inputStyle} value={contentType} onChange={e => setContentType(e.target.value)}>
            <option value="video">Video</option><option value="article">Article</option><option value="resource">Resource</option>
          </select>
          <select style={inputStyle} value={videoProvider} onChange={e => setVideoProvider(e.target.value)}>
            <option value="youtube">YouTube</option><option value="vimeo">Vimeo</option><option value="external">External</option><option value="none">None</option>
          </select>
          <input style={inputStyle} type="number" min={0} max={600} value={duration} onChange={e => setDuration(Number(e.target.value))} placeholder="Duration in minutes" />
        </div>
        <input style={inputStyle} value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="Video URL (if applicable)" />
        <input style={inputStyle} value={resourceUrl} onChange={e => setResourceUrl(e.target.value)} placeholder="Resource URL (if applicable)" />
        <label><input type="checkbox" checked={isRequired} onChange={e => setIsRequired(e.target.checked)} /> Required lesson</label>
        <label><input type="checkbox" checked={isFreePreview} onChange={e => setIsFreePreview(e.target.checked)} /> Free preview</label>
        <select style={inputStyle} value={lessonStatus} onChange={e => setLessonStatus(e.target.value)}>
          <option value="draft">Draft</option><option value="published">Published</option>
        </select>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-primary" disabled={saving || !course.modules.length}>{saving ? 'Saving...' : lessonId ? 'Update Lesson' : 'Add Lesson'}</button>
          {lessonId && <button type="button" className="btn btn-ghost" onClick={resetLesson}>Cancel</button>}
        </div>
      </form>

      <h2 style={{ marginBottom: '1rem' }}>Course Modules and Lessons</h2>
      {!course.modules.length ? <div className="feedback-box">No modules yet. Add the first module above.</div> : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {course.modules.map(module => (
            <section className="card" key={module.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div><h3>{module.order}. {module.title}</h3><p style={{ color: 'var(--text-muted)' }}>{module.description}</p></div>
                <button className="btn btn-secondary btn-sm" onClick={() => editModule(module)}>Edit Module</button>
              </div>
              <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
                {module.lessons.map(lesson => (
                  <div key={lesson.id} style={{ padding: '0.9rem', border: '1px solid var(--border-subtle)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <strong>{lesson.order}. {lesson.title}</strong>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{lesson.contentType || 'video'} · {lesson.durationMinutes || 0} min · {lesson.status}</p>
                      <p style={{ fontSize: '0.8rem' }}>{lesson.isRequired ? 'Required' : 'Optional'} · {lesson.isFreePreview ? 'Free preview' : 'Enrolled learners'}</p>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => editLesson(lesson, module.id)}>Edit Lesson</button>
                  </div>
                ))}
                {!module.lessons.length && <p style={{ color: 'var(--text-muted)' }}>No lessons in this module yet.</p>}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCurriculumPage;
