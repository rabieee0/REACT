import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { authAPI, modulesAPI, drillsAPI, quizzesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentModules, setRecentModules] = useState([]);
  const [upcomingDrills, setUpcomingDrills] = useState([]);
  const [recentScores, setRecentScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      authAPI.getDashboard(),
      modulesAPI.list({ page_size: 4 }),
      drillsAPI.list({ status: 'scheduled' }),
      quizzesAPI.myScores(),
    ]).then(([statsRes, modulesRes, drillsRes, scoresRes]) => {
      setStats(statsRes.data);
      setRecentModules(modulesRes.data.results || modulesRes.data);
      setUpcomingDrills((drillsRes.data.results || drillsRes.data).slice(0, 3));
      setRecentScores((scoresRes.data).slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  const statCards = [
    { icon: '📚', label: 'Total Modules', value: stats?.total_modules || 0, color: 'blue' },
    { icon: '🚨', label: 'Drills Joined', value: stats?.drill_participations || 0, color: 'orange' },
    { icon: '✅', label: 'Drills Completed', value: stats?.completed_drills || 0, color: 'green' },
    { icon: '🏆', label: 'Avg Quiz Score', value: `${stats?.avg_quiz_score || 0}%`, color: 'purple' },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-welcome">
        <h2>Welcome back, {user?.first_name || user?.username}! 👋</h2>
        <p>Role: <span className={`badge badge-${user?.role}`}>{user?.role}</span> · New Horizon College of Engineering (NHCE)</p>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        {statCards.map((card) => (
          <div key={card.label} className={`stat-card stat-${card.color}`}>
            <span className="stat-icon">{card.icon}</span>
            <div>
              <p className="stat-value">{card.value}</p>
              <p className="stat-label">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent Modules */}
        <section className="dashboard-section">
          <div className="section-header">
            <h3>📚 Recent Modules</h3>
            <Link to="/modules" className="link-more">View all →</Link>
          </div>
          <div className="module-list">
            {recentModules.map((mod) => (
              <Link key={mod.id} to={`/modules/${mod.id}`} className="module-card-mini">
                <span className={`disaster-badge ${mod.disaster_type}`}>{mod.disaster_type}</span>
                <p>{mod.title}</p>
                {mod.user_completed && <span className="completed-tag">✓ Completed</span>}
              </Link>
            ))}
            {recentModules.length === 0 && <p className="empty">No modules yet.</p>}
          </div>
        </section>

        {/* Upcoming Drills */}
        <section className="dashboard-section">
          <div className="section-header">
            <h3>🚨 Upcoming Drills</h3>
            <Link to="/drills" className="link-more">View all →</Link>
          </div>
          <div className="drill-list">
            {upcomingDrills.map((drill) => (
              <div key={drill.id} className="drill-card-mini">
                <div>
                  <p className="drill-name">{drill.title}</p>
                  <p className="drill-date">{new Date(drill.scheduled_at).toLocaleDateString()}</p>
                </div>
                <span className={`badge badge-${drill.drill_type}`}>{drill.drill_type}</span>
              </div>
            ))}
            {upcomingDrills.length === 0 && <p className="empty">No upcoming drills.</p>}
          </div>
        </section>

        {/* Quiz Scores */}
        <section className="dashboard-section">
          <div className="section-header">
            <h3>📝 Recent Quiz Scores</h3>
            <Link to="/quizzes" className="link-more">View all →</Link>
          </div>
          <div className="score-list">
            {recentScores.map((score) => (
              <div key={score.id} className="score-card-mini">
                <p className="score-quiz">{score.quiz_title}</p>
                <div className="score-result">
                  <span className={`score-pct ${score.passed ? 'pass' : 'fail'}`}>
                    {score.percentage.toFixed(1)}%
                  </span>
                  <span className={`badge ${score.passed ? 'badge-green' : 'badge-red'}`}>
                    {score.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              </div>
            ))}
            {recentScores.length === 0 && <p className="empty">No quiz attempts yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
