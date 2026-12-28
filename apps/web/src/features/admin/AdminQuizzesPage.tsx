
import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

interface AdminCourse {
  id?: string;
  _id?: string;
  title: string;
}

interface AdminQuiz {
  id?: string;
  _id?: string;
  title: string;
  description?: string;
  courseId?: string | { id?: string; _id?: string; title?: string };
  course?: { id?: string; _id?: string; title?: string };
  courseTitle?: string;
  questions?: number | unknown[];
  passingScore?: number;
  status?: 'draft' | 'published';
}

interface QuizQuestion {
  prompt: string;
  optionsText: string;
  correctOption: string;
  explanation: string;
}

const getId = (item: { id?: string; _id?: string }) =>
  item.id || item._id || '';

const createEmptyQuestion = (): QuizQuestion => ({
  prompt: '',
  optionsText: '',
  correctOption: '1',
  explanation: '',
});

export const AdminQuizzesPage: React.FC = () => {
  const [quizzes, setQuizzes] = useState<AdminQuiz[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState('');

  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [passingScore, setPassingScore] = useState('1');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');

  const [questions, setQuestions] = useState<QuizQuestion[]>([
    createEmptyQuestion(),
  ]);

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [quizData, courseData] = await Promise.all([
        apiRequest<AdminQuiz[]>('/api/v1/admin/quizzes'),
        apiRequest<AdminCourse[]>('/api/v1/admin/courses'),
      ]);

      setQuizzes(Array.isArray(quizData) ? quizData : []);
      setCourses(Array.isArray(courseData) ? courseData : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load quizzes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const resetForm = () => {
    setEditingId('');
    setCourseId('');
    setTitle('');
    setDescription('');
    setPassingScore('1');
    setStatus('draft');
    setQuestions([createEmptyQuestion()]);
  };

  const startEdit = (quiz: AdminQuiz) => {
    setEditingId(getId(quiz));
    setTitle(quiz.title || '');
    setDescription(quiz.description || '');
    setPassingScore(String(quiz.passingScore ?? 1));
    setStatus(quiz.status === 'published' ? 'published' : 'draft');
    setError('');
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateQuestion = (
    index: number,
    field: keyof QuizQuestion,
    value: string,
  ) => {
    setQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index
          ? { ...question, [field]: value }
          : question,
      ),
    );
  };

  const addQuestion = () => {
    if (questions.length >= 50) {
      setError('A quiz can contain a maximum of 50 questions.');
      return;
    }

    setError('');
    setQuestions((current) => [...current, createEmptyQuestion()]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length <= 1) {
      setError('A quiz must contain at least one question.');
      return;
    }

    setError('');
    setQuestions((current) =>
      current.filter((_, questionIndex) => questionIndex !== index),
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!title.trim() || title.trim().length < 3) {
      setError('Enter a quiz title with at least 3 characters.');
      return;
    }

    const score = Number(passingScore);

    if (!Number.isInteger(score) || score < 1 || score > 100) {
      setError('Passing score must be between 1 and 100.');
      return;
    }

    const isEditing = Boolean(editingId);

    const payload: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim(),
      passingScore: score,
      status,
    };

    if (!isEditing) {
      if (!courseId) {
        setError('Please select a course.');
        return;
      }

      if (questions.length < 1 || questions.length > 50) {
        setError('A quiz must contain between 1 and 50 questions.');
        return;
      }

      if (score > questions.length) {
        setError(
          `Passing score cannot exceed the number of questions (${questions.length}).`,
        );
        return;
      }

      const validatedQuestions: Array<{
        prompt: string;
        options: string[];
        correctOptionIndex: number;
        explanation: string;
        order: number;
      }> = [];

      for (let index = 0; index < questions.length; index += 1) {
        const question = questions[index];
        const questionNumber = index + 1;
        const promptText = question.prompt.trim();
        const options = question.optionsText
          .split('\n')
          .map((option) => option.trim())
          .filter(Boolean);

        if (options.some((option) => option.length > 300)) {
          setError(
            `Question ${questionNumber}: each answer option must not exceed 300 characters.`,
          );
          return;
        }

        const answerIndex = Number(question.correctOption) - 1;

        if (promptText.length < 5 || promptText.length > 500) {
          setError(
            `Question ${questionNumber}: enter between 5 and 500 characters.`,
          );
          return;
        }

        if (options.length < 2 || options.length > 8) {
          setError(
            `Question ${questionNumber}: enter between 2 and 8 answer options.`,
          );
          return;
        }

        if (
          !Number.isInteger(answerIndex) ||
          answerIndex < 0 ||
          answerIndex >= options.length
        ) {
          setError(
            `Question ${questionNumber}: enter a valid correct option number.`,
          );
          return;
        }

        if (question.explanation.trim().length > 500) {
          setError(
            `Question ${questionNumber}: explanation cannot exceed 500 characters.`,
          );
          return;
        }

        validatedQuestions.push({
          prompt: promptText,
          options,
          correctOptionIndex: answerIndex,
          explanation: question.explanation.trim(),
          order: questionNumber,
        });
      }

      payload.courseId = courseId;
      payload.questions = validatedQuestions;
    }

    setSaving(true);

    try {
      if (isEditing) {
        await apiRequest(`/api/v1/admin/quizzes/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/v1/admin/quizzes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      resetForm();
      await loadData();

      setMessage(
        isEditing
          ? 'Quiz updated successfully.'
          : 'Quiz created successfully.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save quiz.');
    } finally {
      setSaving(false);
    }
  };

  const getCourseName = (quiz: AdminQuiz) => {
    if (quiz.courseTitle) return quiz.courseTitle;

    if (quiz.course && typeof quiz.course === 'object') {
      return quiz.course.title || 'Course';
    }

    if (quiz.courseId && typeof quiz.courseId === 'object') {
      return quiz.courseId.title || 'Course';
    }

    return 'Course';
  };

  const getQuestionCount = (quiz: AdminQuiz) => {
    if (typeof quiz.questions === 'number') {
      return quiz.questions;
    }

    return Array.isArray(quiz.questions) ? quiz.questions.length : 0;
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '6px',
    border: '1px solid var(--border-default)',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '0.4rem',
    fontWeight: 600,
  };

  return (
    <div className="app-container" style={{ padding: '2rem 1rem' }}>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2rem',
          fontWeight: 800,
          marginBottom: '0.5rem',
        }}
      >
        Quiz & Assessment Manager
      </h1>

      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Create and manage course quizzes, questions and passing criteria.
      </p>

      {error && (
        <div
          role="alert"
          style={{
            padding: '1rem',
            marginBottom: '1rem',
            color: '#b91c1c',
            background: '#fee2e2',
            borderRadius: '8px',
          }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          style={{
            padding: '1rem',
            marginBottom: '1rem',
            color: '#166534',
            background: '#dcfce7',
            borderRadius: '8px',
          }}
        >
          {message}
        </div>
      )}

      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            marginBottom: '1rem',
          }}
        >
          {editingId ? 'Edit Quiz' : 'Create New Quiz'}
        </h2>

        <form onSubmit={handleSubmit}>
          {!editingId && (
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="quiz-course" style={labelStyle}>
                Course
              </label>

              <select
                id="quiz-course"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                required
                style={inputStyle}
              >
                <option value="">Select a course</option>
                {courses.map((course) => (
                  <option key={getId(course)} value={getId(course)}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="quiz-title" style={labelStyle}>
              Quiz Title
            </label>

            <input
              id="quiz-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              minLength={3}
              maxLength={160}
              placeholder="Enter quiz title"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="quiz-description" style={labelStyle}>
              Description
            </label>

            <textarea
              id="quiz-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              rows={2}
              placeholder="Describe this quiz"
              style={inputStyle}
            />
          </div>

          {!editingId && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                  Quiz Questions ({questions.length}/50)
                </h3>

                <button
                  type="button"
                  onClick={addQuestion}
                  disabled={questions.length >= 50}
                  className="btn"
                >
                  + Add Question
                </button>
              </div>

              {questions.map((question, index) => (
                <div
                  key={index}
                  style={{
                    border: '1px solid var(--border-default)',
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <h4 style={{ fontWeight: 700 }}>
                      Question {index + 1}
                    </h4>

                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      disabled={questions.length === 1}
                      className="btn"
                      aria-label={`Remove question ${index + 1}`}
                    >
                      Remove
                    </button>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label
                      htmlFor={`quiz-question-${index}`}
                      style={labelStyle}
                    >
                      Question Text
                    </label>

                    <textarea
                      id={`quiz-question-${index}`}
                      value={question.prompt}
                      onChange={(event) =>
                        updateQuestion(index, 'prompt', event.target.value)
                      }
                      minLength={5}
                      maxLength={500}
                      required
                      rows={2}
                      placeholder="Enter your question"
                      style={inputStyle}
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label
                      htmlFor={`quiz-options-${index}`}
                      style={labelStyle}
                    >
                      Answer Options (one per line, 2–8 options)
                    </label>

                    <textarea
                      id={`quiz-options-${index}`}
                      value={question.optionsText}
                      onChange={(event) =>
                        updateQuestion(
                          index,
                          'optionsText',
                          event.target.value,
                        )
                      }
                      required
                      rows={4}
                      placeholder={'Option 1\nOption 2\nOption 3\nOption 4'}
                      style={inputStyle}
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label
                      htmlFor={`quiz-correct-${index}`}
                      style={labelStyle}
                    >
                      Correct Option Number
                    </label>

                    <input
                      id={`quiz-correct-${index}`}
                      type="number"
                      min={1}
                      max={8}
                      value={question.correctOption}
                      onChange={(event) =>
                        updateQuestion(
                          index,
                          'correctOption',
                          event.target.value,
                        )
                      }
                      required
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`quiz-explanation-${index}`}
                      style={labelStyle}
                    >
                      Answer Explanation (optional)
                    </label>

                    <textarea
                      id={`quiz-explanation-${index}`}
                      value={question.explanation}
                      onChange={(event) =>
                        updateQuestion(
                          index,
                          'explanation',
                          event.target.value,
                        )
                      }
                      maxLength={500}
                      rows={2}
                      placeholder="Explain the correct answer"
                      style={inputStyle}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <label htmlFor="quiz-passing-score" style={labelStyle}>
                Passing Score
              </label>

              <input
                id="quiz-passing-score"
                type="number"
                min={1}
                max={100}
                value={passingScore}
                onChange={(event) => setPassingScore(event.target.value)}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="quiz-status" style={labelStyle}>
                Status
              </label>

              <select
                id="quiz-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as 'draft' | 'published')
                }
                style={inputStyle}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={saving || (!editingId && courses.length === 0)}
              className="btn btn-primary"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Quiz'
                  : 'Create Quiz'}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm} className="btn">
                Cancel
              </button>
            )}
          </div>

          {editingId && (
            <p
              style={{
                marginTop: '0.75rem',
                color: 'var(--text-muted)',
                fontSize: '0.875rem',
              }}
            >
              Editing quiz details does not change its existing questions.
            </p>
          )}

          {!editingId && courses.length === 0 && !loading && (
            <p style={{ marginTop: '0.75rem', color: 'var(--text-muted)' }}>
              Create a course before creating a quiz.
            </p>
          )}
        </form>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '1rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            Existing Quizzes
          </h2>
        </div>

        {loading ? (
          <p style={{ padding: '1.5rem' }}>Loading quizzes...</p>
        ) : quizzes.length === 0 ? (
          <p style={{ padding: '1.5rem', color: 'var(--text-muted)' }}>
            No quizzes found. Create your first quiz above.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '0.875rem',
              }}
            >
              <thead>
                <tr
                  style={{
                    background: 'var(--bg-surface-elevated)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <th style={{ padding: '0.875rem 1rem' }}>Quiz Title</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Course</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Questions</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Passing Score</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {quizzes.map((quiz) => (
                  <tr
                    key={getId(quiz)}
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <td style={{ padding: '1rem', fontWeight: 600 }}>
                      {quiz.title}
                    </td>

                    <td
                      style={{ padding: '1rem', color: 'var(--text-muted)' }}
                    >
                      {getCourseName(quiz)}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {getQuestionCount(quiz)}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {quiz.passingScore ?? 1}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {quiz.status || 'draft'}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      <button
                        type="button"
                        onClick={() => startEdit(quiz)}
                        className="btn"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminQuizzesPage;
