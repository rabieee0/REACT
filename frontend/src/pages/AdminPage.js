import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { authAPI, quizzesAPI, notificationsAPI } from '../services/api';

const TABS = ['Users', 'Quizzes', 'Notifications'];

export default function AdminPage() {
  const [tab, setTab] = useState('Users');
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Quiz form
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizForm, setQuizForm] = useState({
    title: '', description: '', disaster_type: 'general',
    time_limit_minutes: 30, passing_score: 70,
  });
  const [questions, setQuestions] = useState([
    { text: '', points: 1, answers: [{ text: '', is_correct: false }, { text: '', is_correct: false }, { text: '', is_correct: true }, { text: '', is_correct: false }] }
  ]);

  // Notification form
  const [notifForm, setNotifForm] = useState({
    title: '', body: '', notification_type: 'general', target_role: 'all', is_emergency: false,
  });
  const [showNotifForm, setShowNotifForm] = useState(false);

  useEffect(() => {
    if (tab === 'Users') loadUsers();
    if (tab === 'Quizzes') loadQuizzes();
    if (tab === 'Notifications') loadNotifications();
  }, [tab]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await authAPI.getUsers();
      setUsers(data.results || data);
    } finally { setLoading(false); }
  };

  const loadQuizzes = async () => {
    setLoading(true);
    try {
      const { data } = await quizzesAPI.list();
      setQuizzes(data.results || data);
    } finally { setLoading(false); }
  };

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await notificationsAPI.allNotifications();
      setNotifications(data.results || data);
    } finally { setLoading(false); }
  };

  const updateQuestion = (qi, field, value) => {
    const qs = [...questions];
    qs[qi] = { ...qs[qi], [field]: value };
    setQuestions(qs);
  };

  const updateAnswer = (qi, ai, field, value) => {
    const qs = [...questions];
    if (field === 'is_correct') {
      // Radio — only one correct per question
      qs[qi].answers = qs[qi].answers.map((a, idx) => ({ ...a, is_correct: idx === ai }));
    } else {
      qs[qi].answers[ai] = { ...qs[qi].answers[ai], [field]: value };
    }
    setQuestions(qs);
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      text: '', points: 1,
      answers: [
        { text: '', is_correct: false }, { text: '', is_correct: false },
        { text: '', is_correct: true }, { text: '', is_correct: false },
      ]
    }]);
  };

  const removeQuestion = (qi) => {
    setQuestions(questions.filter((_, i) => i !== qi));
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      const { data: quiz } = await quizzesAPI.create(quizForm);
      // Add questions one by one
      for (let i = 0; i < questions.length; i++) {
        await quizzesAPI.addQuestion(quiz.id, { ...questions[i], order: i + 1 });
      }
      toast.success('Quiz created with questions!');
      setShowQuizForm(false);
      setQuizForm({ title: '', description: '', disaster_type: 'general', time_limit_minutes: 30, passing_score: 70 });
      setQuestions([{ text: '', points: 1, answers: [{ text: '', is_correct: false }, { text: '', is_correct: false }, { text: '', is_correct: true }, { text: '', is_correct: false }] }]);
      loadQuizzes();
    } catch {
      toast.error('Failed to create quiz');
    }
  };

  const handleDeleteQuiz = async (id) => {
    if (!window.confirm('Delete this quiz?')) return;
    await quizzesAPI.delete(id);
    toast.success('Quiz deleted');
    loadQuizzes();
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    try {
      await notificationsAPI.create(notifForm);
      toast.success('Notification sent!');
      setShowNotifForm(false);
      setNotifForm({ title: '', body: '', notification_type: 'general', target_role: 'all', is_emergency: false });
      loadNotifications();
    } catch {
      toast.error('Failed to send notification');
    }
  };

  return (
    <div className="page admin-page">
      <div className="page-header">
        <h2>⚙️ Admin Panel</h2>
      </div>

      <div className="admin-tabs">
        {TABS.map(t => (
          <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {/* ── USERS TAB ── */}
      {tab === 'Users' && (
        <div className="admin-section">
          <h3>👥 All Users ({users.length})</h3>
          {loading ? <div className="loading">Loading...</div> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Username</th><th>Name</th><th>Email</th>
                    <th>Role</th><th>Institution</th><th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.username}</strong></td>
                      <td>{u.first_name} {u.last_name}</td>
                      <td>{u.email}</td>
                      <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                      <td>{u.institution || '—'}</td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── QUIZZES TAB ── */}
      {tab === 'Quizzes' && (
        <div className="admin-section">
          <div className="section-header">
            <h3>📝 Manage Quizzes</h3>
            <button className="btn btn-primary" onClick={() => setShowQuizForm(true)}>+ Create Quiz</button>
          </div>

          {showQuizForm && (
            <div className="modal-overlay" onClick={() => setShowQuizForm(false)}>
              <div className="modal modal-large" onClick={e => e.stopPropagation()}>
                <h3>Create New Quiz</h3>
                <form onSubmit={handleCreateQuiz}>
                  {/* Quiz metadata */}
                  <div className="form-group">
                    <label>Title *</label>
                    <input value={quizForm.title} onChange={e => setQuizForm({ ...quizForm, title: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea value={quizForm.description} onChange={e => setQuizForm({ ...quizForm, description: e.target.value })} rows={2} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Disaster Type</label>
                      <select value={quizForm.disaster_type} onChange={e => setQuizForm({ ...quizForm, disaster_type: e.target.value })}>
                        {['earthquake', 'fire', 'flood', 'chemical', 'general'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Passing Score (%)</label>
                      <input type="number" min="1" max="100" value={quizForm.passing_score} onChange={e => setQuizForm({ ...quizForm, passing_score: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Time Limit (min, 0=none)</label>
                      <input type="number" min="0" value={quizForm.time_limit_minutes} onChange={e => setQuizForm({ ...quizForm, time_limit_minutes: e.target.value })} />
                    </div>
                  </div>

                  {/* Questions */}
                  <h4 style={{ marginTop: '1.5rem' }}>Questions</h4>
                  {questions.map((q, qi) => (
                    <div key={qi} className="question-builder">
                      <div className="qb-header">
                        <strong>Q{qi + 1}</strong>
                        {questions.length > 1 && (
                          <button type="button" className="btn btn-danger btn-xs" onClick={() => removeQuestion(qi)}>✕</button>
                        )}
                      </div>
                      <div className="form-group">
                        <input
                          placeholder="Question text *"
                          value={q.text}
                          onChange={e => updateQuestion(qi, 'text', e.target.value)}
                          required
                        />
                      </div>
                      <div className="answers-builder">
                        {q.answers.map((a, ai) => (
                          <div key={ai} className="answer-row">
                            <input
                              type="radio"
                              name={`correct-${qi}`}
                              checked={a.is_correct}
                              onChange={() => updateAnswer(qi, ai, 'is_correct', true)}
                              title="Mark as correct"
                            />
                            <input
                              placeholder={`Answer ${ai + 1}`}
                              value={a.text}
                              onChange={e => updateAnswer(qi, ai, 'text', e.target.value)}
                              className={a.is_correct ? 'correct-answer' : ''}
                              required
                            />
                          </div>
                        ))}
                        <p className="hint">Select radio button to mark correct answer</p>
                      </div>
                    </div>
                  ))}

                  <button type="button" className="btn btn-secondary btn-sm" onClick={addQuestion}>
                    + Add Question
                  </button>

                  <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                    <button type="submit" className="btn btn-primary">Create Quiz</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowQuizForm(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {loading ? <div className="loading">Loading...</div> : (
            <div className="quiz-grid">
              {quizzes.map(quiz => (
                <div key={quiz.id} className="quiz-card">
                  <div className="quiz-card-header">
                    <span className={`disaster-badge ${quiz.disaster_type}`}>{quiz.disaster_type}</span>
                  </div>
                  <h3>{quiz.title}</h3>
                  <p>{quiz.question_count} questions · Pass: {quiz.passing_score}%</p>
                  <div className="card-actions">
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteQuiz(quiz.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── NOTIFICATIONS TAB ── */}
      {tab === 'Notifications' && (
        <div className="admin-section">
          <div className="section-header">
            <h3>🔔 Send Notifications</h3>
            <button className="btn btn-primary" onClick={() => setShowNotifForm(true)}>+ Send Alert</button>
          </div>

          {showNotifForm && (
            <div className="modal-overlay" onClick={() => setShowNotifForm(false)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <h3>Send Notification</h3>
                <form onSubmit={handleSendNotification}>
                  <div className="form-group">
                    <label>Title *</label>
                    <input value={notifForm.title} onChange={e => setNotifForm({ ...notifForm, title: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Message *</label>
                    <textarea value={notifForm.body} onChange={e => setNotifForm({ ...notifForm, body: e.target.value })} rows={3} required />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Type</label>
                      <select value={notifForm.notification_type} onChange={e => setNotifForm({ ...notifForm, notification_type: e.target.value })}>
                        {['alert', 'drill', 'quiz', 'module', 'general'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Target Audience</label>
                      <select value={notifForm.target_role} onChange={e => setNotifForm({ ...notifForm, target_role: e.target.value })}>
                        <option value="all">All Users</option>
                        <option value="student">Students</option>
                        <option value="teacher">Teachers</option>
                        <option value="admin">Admins</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group checkbox-group">
                    <label>
                      <input type="checkbox" checked={notifForm.is_emergency} onChange={e => setNotifForm({ ...notifForm, is_emergency: e.target.checked })} />
                      {' '}🚨 Mark as Emergency Alert
                    </label>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Send</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowNotifForm(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {loading ? <div className="loading">Loading...</div> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Title</th><th>Type</th><th>Target</th><th>Emergency</th><th>Sent</th></tr>
                </thead>
                <tbody>
                  {notifications.map(n => (
                    <tr key={n.id} className={n.is_emergency ? 'emergency-row' : ''}>
                      <td><strong>{n.title}</strong></td>
                      <td><span className="badge">{n.notification_type}</span></td>
                      <td>{n.target_role}</td>
                      <td>{n.is_emergency ? '🚨 Yes' : 'No'}</td>
                      <td>{new Date(n.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
