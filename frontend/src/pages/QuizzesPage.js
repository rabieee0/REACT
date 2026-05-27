import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quizzesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function QuizzesPage() {
  const { isAdmin } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [scores, setScores] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([quizzesAPI.list(), quizzesAPI.myScores()])
      .then(([qRes, sRes]) => {
        setQuizzes(qRes.data.results || qRes.data);
        // Map quiz id → best score
        const scoreMap = {};
        (sRes.data || []).forEach(s => {
          if (!scoreMap[s.quiz] || s.percentage > scoreMap[s.quiz].percentage) {
            scoreMap[s.quiz] = s;
          }
        });
        setScores(scoreMap);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading quizzes...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>📝 Quizzes & Assessments</h2>
      </div>

      <div className="quiz-grid">
        {quizzes.map((quiz) => {
          const bestScore = scores[quiz.id];
          return (
            <div key={quiz.id} className="quiz-card">
              <div className="quiz-card-header">
                <span className={`disaster-badge ${quiz.disaster_type}`}>{quiz.disaster_type}</span>
                {bestScore?.passed && <span className="completed-tag">✓ Passed</span>}
              </div>
              <h3>{quiz.title}</h3>
              <p className="quiz-desc">{quiz.description}</p>
              <div className="quiz-meta">
                <span>❓ {quiz.question_count} questions</span>
                <span>⏱ {quiz.time_limit_minutes > 0 ? `${quiz.time_limit_minutes} min` : 'No limit'}</span>
                <span>🎯 Pass: {quiz.passing_score}%</span>
              </div>
              {bestScore && (
                <div className={`score-banner ${bestScore.passed ? 'pass' : 'fail'}`}>
                  Best: {bestScore.percentage.toFixed(1)}% — {bestScore.passed ? '✅ PASS' : '❌ FAIL'}
                </div>
              )}
              <div className="card-actions">
                <Link to={`/quizzes/${quiz.id}/attempt`} className="btn btn-primary btn-sm">
                  {bestScore ? 'Retake' : 'Start Quiz'}
                </Link>
              </div>
            </div>
          );
        })}
        {quizzes.length === 0 && <p className="empty-state">No quizzes available yet.</p>}
      </div>
    </div>
  );
}
