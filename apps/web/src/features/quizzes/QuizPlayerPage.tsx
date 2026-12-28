
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../services/api';

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  order: number;
}

interface QuizPayload {
  id: string;
  quizId: string;
  courseId: string;
  title: string;
  description: string;
  passingScore: number;
  totalQuestions: number;
  questions: QuizQuestion[];
}

interface QuestionFeedback {
  questionId: string;
  selectedOptionIndex: number;
  isCorrect: boolean;
  explanation: string;
}

interface QuizAttemptResult {
  attemptId: string;
  quizId: string;
  courseId: string;
  score: number;
  total: number;
  totalQuestions: number;
  maxScore: number;
  passingScore: number;
  percentage: number;
  passed: boolean;
  attemptNumber: number;
  maxAttempts: number;
  remainingAttempts: number;
  attemptedAt: string;
  feedback: QuestionFeedback[];
}

export const QuizPlayerPage: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();

  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadQuiz = useCallback(async () => {
    if (!quizId) {
      setError('Quiz ID is missing.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await apiRequest<QuizPayload>(
        `/api/v1/quizzes/${quizId}`
      );
      setQuiz(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load this quiz.');
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    void loadQuiz();
  }, [loadQuiz]);

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (result || submitting) return;

    setSelectedAnswers((previous) => ({
      ...previous,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmit = async () => {
    if (!quizId || !quiz) return;

    if (Object.keys(selectedAnswers).length !== quiz.questions.length) {
      setError('Please answer all questions before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const attempt = await apiRequest<QuizAttemptResult>(
        `/api/v1/quizzes/${quizId}/attempts`,
        {
          method: 'POST',
          body: JSON.stringify({ answers: selectedAnswers }),
        }
      );

      setResult(attempt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your answers.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setResult(null);
    setError('');
  };

  if (loading) {
    return (
      <div className="app-container" style={{ padding: '2.5rem 1rem' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading assessment...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="app-container" style={{ padding: '2.5rem 1rem' }}>
        <div className="card">
          <h2>Unable to load assessment</h2>
          <p style={{ color: 'var(--text-muted)', margin: '1rem 0' }}>
            {error || 'This quiz may not exist or may no longer be published.'}
          </p>
          <button onClick={() => void loadQuiz()} className="btn btn-primary">
            Try Again
          </button>
          <Link to="/courses" className="btn btn-ghost" style={{ marginLeft: '0.75rem' }}>
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const feedbackByQuestion = new Map(
    (result?.feedback ?? []).map((item) => [item.questionId, item])
  );

  return (
    <div className="app-container" style={{ padding: '2.5rem 1rem', maxWidth: '800px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-primary">Assessment</span>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            fontWeight: 800,
            marginTop: '0.5rem',
            marginBottom: '0.5rem',
          }}
        >
          {quiz.title}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
          {quiz.description || 'Answer all questions and submit your assessment.'}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          {quiz.questions.length} questions · Passing score: {quiz.passingScore}
        </p>
      </div>

      {error && (
        <div
          className="card"
          role="alert"
          style={{
            marginBottom: '1.5rem',
            borderColor: 'var(--color-warning)',
            color: 'var(--text-primary)',
          }}
        >
          {error}
        </div>
      )}

      {result && (
        <div
          className="card"
          style={{
            marginBottom: '2rem',
            borderColor: result.passed ? 'var(--color-success)' : 'var(--color-warning)',
            background: 'var(--bg-surface-elevated)',
          }}
        >
          <span
            className={`badge ${result.passed ? 'badge-success' : 'badge-warning'}`}
            style={{ marginBottom: '0.75rem' }}
          >
            {result.passed ? 'Passed' : 'Not Passed'}
          </span>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
            Your Score: {result.score} / {result.totalQuestions} ({result.percentage}%)
          </h2>

          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Attempt {result.attemptNumber} of {result.maxAttempts}
            {' · '}
            {result.remainingAttempts} attempts remaining
          </p>

          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {result.passed
              ? 'Congratulations! You passed this assessment.'
              : 'Review the explanations below to improve your understanding.'}
          </p>

          {result.remainingAttempts > 0 && (
            <button
              onClick={handleRetake}
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '1rem' }}
            >
              Retake Quiz
            </button>
          )}

          <Link
            to="/dashboard"
            className="btn btn-primary btn-sm"
            style={{ marginTop: '1rem', marginLeft: '0.75rem' }}
          >
            View Dashboard
          </Link>
        </div>
      )}

      {quiz.questions.length === 0 && (
        <div className="card">
          No questions are available in this assessment yet.
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          marginBottom: '2.5rem',
        }}
      >
        {quiz.questions.map((question, index) => {
          const feedback = feedbackByQuestion.get(question.id);

          return (
            <div key={question.id} className="card">
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '1.05rem',
                  marginBottom: '1rem',
                }}
              >
                Question {index + 1}: {question.prompt}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedAnswers[question.id] === optionIndex;

                  return (
                    <label
                      key={optionIndex}
                      onClick={() => handleSelect(question.id, optionIndex)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        background: isSelected
                          ? 'hsla(245, 82%, 60%, 0.15)'
                          : 'var(--bg-surface-elevated)',
                        border: isSelected
                          ? '1px solid var(--border-focus)'
                          : '1px solid var(--border-subtle)',
                        cursor: result || submitting ? 'default' : 'pointer',
                        fontSize: '0.9375rem',
                      }}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={isSelected}
                        disabled={Boolean(result) || submitting}
                        readOnly
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>

              {feedback && (
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <strong style={{ color: feedback.isCorrect ? 'var(--color-success)' : 'var(--color-warning)' }}>
                    {feedback.isCorrect ? 'Correct answer' : 'Incorrect answer'}
                  </strong>
                  {feedback.explanation && (
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      {feedback.explanation}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!result && quiz.questions.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Link to="/courses" className="btn btn-ghost">
            Cancel
          </Link>
          <button
            onClick={() => void handleSubmit()}
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Assessment'}
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizPlayerPage;
