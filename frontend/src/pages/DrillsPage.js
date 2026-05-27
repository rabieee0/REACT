import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { drillsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = { scheduled: 'blue', active: 'green', completed: 'gray', cancelled: 'red' };
const DRILL_TYPES = ['evacuation', 'fire', 'earthquake', 'lockdown', 'chemical'];
const DRILL_ICONS = { evacuation: '🚶', fire: '🔥', earthquake: '🌍', lockdown: '🔒', chemical: '☢️' };

export default function DrillsPage() {
  const { isAdmin, isTeacher, user } = useAuth();
  const canManage = isAdmin || isTeacher;

  const [drills, setDrills] = useState([]);
  const [myParticipations, setMyParticipations] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', drill_type: 'fire',
    scheduled_at: '', duration_minutes: 30, location: '', instructions: ''
  });

  const load = () => {
    Promise.all([
      drillsAPI.list(),
      drillsAPI.myDrills(),
    ]).then(([drillsRes, myRes]) => {
      setDrills(drillsRes.data.results || drillsRes.data);
      const map = {};
      (myRes.data || []).forEach(p => { map[p.drill] = p; });
      setMyParticipations(map);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleJoin = async (id) => {
    try {
      await drillsAPI.join(id);
      toast.success('Joined drill!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to join');
    }
  };

  const handleComplete = async (id) => {
    const notes = window.prompt('Add completion notes (optional):') || '';
    try {
      await drillsAPI.complete(id, notes);
      toast.success('Drill marked complete!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await drillsAPI.create(form);
      toast.success('Drill created');
      setShowForm(false);
      load();
    } catch {
      toast.error('Failed to create drill');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>🚨 Drill Management</h2>
        {canManage && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Schedule Drill</button>
        )}
      </div>

      {/* Create form modal */}
      {showForm && canManage && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Schedule New Drill</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select value={form.drill_type} onChange={(e) => setForm({ ...form, drill_type: e.target.value })}>
                    {DRILL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Duration (min)</label>
                  <input type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Scheduled Date/Time *</label>
                <input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
              </div>
              <div className="form-group">
                <label>Instructions</label>
                <textarea value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} rows={3} />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Create</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading">Loading drills...</div>
      ) : (
        <div className="drill-grid">
          {drills.map((drill) => {
            const participation = myParticipations[drill.id];
            return (
              <div key={drill.id} className="drill-card">
                <div className="drill-card-header">
                  <span className="drill-icon">{DRILL_ICONS[drill.drill_type] || '🚨'}</span>
                  <span className={`badge badge-${STATUS_COLORS[drill.status]}`}>{drill.status}</span>
                </div>
                <h3>{drill.title}</h3>
                <p className="drill-desc">{drill.description}</p>
                <div className="drill-meta">
                  <p>📅 {new Date(drill.scheduled_at).toLocaleString()}</p>
                  <p>⏱ {drill.duration_minutes} min · 📍 {drill.location || 'TBD'}</p>
                  <p>👥 {drill.participant_count} participants</p>
                </div>
                {drill.instructions && (
                  <div className="drill-instructions">
                    <strong>Instructions:</strong> {drill.instructions}
                  </div>
                )}
                <div className="card-actions">
                  {!participation && drill.status !== 'cancelled' && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleJoin(drill.id)}>
                      Join Drill
                    </button>
                  )}
                  {participation && !participation.completed && (
                    <button className="btn btn-success btn-sm" onClick={() => handleComplete(drill.id)}>
                      ✅ Mark Complete
                    </button>
                  )}
                  {participation?.completed && (
                    <span className="completed-tag">✓ Completed</span>
                  )}
                </div>
              </div>
            );
          })}
          {drills.length === 0 && <p className="empty-state">No drills scheduled.</p>}
        </div>
      )}
    </div>
  );
}
