import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { quizzesAPI } from '../services/api';

export default function QuizAttemptPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    quizzesAPI.get(id)
      .then(({ data }) => setQuiz(data))
      .finally(() => setLoading(false));
  }, [id]);

  const selectAnswer = (questionId, answerId) => {
    setAnswers({ ...answers, [questionId]: answerId });
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    const unanswered = quiz.questions.filter(q => !answers[q.id]);
    if (unanswered.length > 0) {
      toast.warning(`Please answer all questions (${unanswered.length} remaining)`);
      return;
    }

    const payload = Object.entries(answers).map(([question_id, answer_id]) => ({
      question_id: parseInt(question_id), answer_id
    }));

    setSubmitting(true);
    try {
      const { data } = await quizzesAPI.submit(id, payload);
      setResult(data);
    } catch {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading quiz...</div>;
  if (!quiz) return <div className="error">Quiz not found.</div>;

  // Results view
  if (result) {
    return (
      <div className="page quiz-result">
        <div className={`result-banner ${result.passed ? 'pass' : 'fail'}`}>
          <div className="result-icon">{result.passed ? '🎉' : '😔'}</div>
          <h2>{result.passed ? 'Congratulations! You Passed!' : 'Not Quite — Try Again!'}</h2>
          <div className="result-score">
            <span className="score-big">{result.percentage.toFixed(1)}%</span>
            <span>{result.raw_score} / {result.max_score} points</span>
          </div>
        </div>

        <div className="result-breakdown">
          <h3>Question Review</h3>
          {quiz.questions.map((q) => {
            const data = result.answers_data[String(q.id)] || {};
            const userAnswer = q.answers.find(a => a.id === data.selected);
            const correctAnswer = q.answers.find(a => a.id === data.correct);
            return (
              <div key={q.id} className={`result-question ${data.is_correct ? 'correct' : 'incorrect'}`}>
                <p className="q-text">{data.is_correct ? '✅' : '❌'} {q.text}</p>
                <p className="q-answer">Your answer: <strong>{userAnswer?.text || 'None'}</strong></p>
                {!data.is_correct && (
                  <p className="q-correct">Correct: <strong>{correctAnswer?.text}</strong></p>
                )}
              </div>
            );
          })}
        </div>

        <div className="result-actions">
          <button className="btn btn-primary" onClick={() => { setResult(null); setAnswers({}); }}>Retake Quiz</button>
          <Link to="/quizzes" className="btn btn-secondary">Back to Quizzes</Link>
        </div>
      </div>
    );
  }

  // Quiz taking view
  return (
    <div className="page quiz-attempt">
      <div className="breadcrumb"><Link to="/quizzes">← Back to Quizzes</Link></div>

      <div className="quiz-header">
        <span className={`disaster-badge ${quiz.disaster_type}`}>{quiz.disaster_type}</span>
        <h2>{quiz.title}</h2>
        <p>{quiz.description}</p>
        <div className="quiz-info">
          <span>❓ {quiz.question_count} questions</span>
          <span>🎯 Pass at {quiz.passing_score}%</span>
          {quiz.time_limit_minutes > 0 && <span>⏱ {quiz.time_limit_minutes} min</span>}
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(Object.keys(answers).length / quiz.questions.length) * 100}%` }} />
        </div>
        <p className="progress-text">{Object.keys(answers).length} / {quiz.questions.length} answered</p>
      </div>

      <div className="questions-list">
        {quiz.questions.map((question, qIndex) => (
          <div key={question.id} className={`question-card ${answers[question.id] ? 'answered' : ''}`}>
            <div className="question-header">
              <span className="q-num">Q{qIndex + 1}</span>
              <span className="q-points">{question.points} pt{question.points > 1 ? 's' : ''}</span>
            </div>
            <p className="question-text">{question.text}</p>
            <div className="answers-grid">
              {question.answers.map((answer) => (
                <button
                  key={answer.id}
                  className={`answer-btn ${answers[question.id] === answer.id ? 'selected' : ''}`}
                  onClick={() => selectAnswer(question.id, answer.id)}
                >
                  {answer.text}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="submit-section">
        <button
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : '📤 Submit Quiz'}
        </button>
      </div>
    </div>
  );
}
