import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { modulesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const TYPES = ['all', 'earthquake', 'fire', 'flood', 'chemical', 'general'];
const TYPE_ICONS = { earthquake: '🌍', fire: '🔥', flood: '🌊', chemical: '☢️', general: '📋' };

export default function ModulesPage() {
  const { isAdmin } = useAuth();
  const [modules, setModules] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', content: '', video_url: '', disaster_type: 'general', order: 0 });
  const [editId, setEditId] = useState(null);

  const load = () => {
    const params = filter !== 'all' ? { type: filter } : {};
    modulesAPI.list(params)
      .then(({ data }) => setModules(data.results || data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await modulesAPI.update(editId, form);
        toast.success('Module updated');
      } else {
        await modulesAPI.create(form);
        toast.success('Module created');
      }
      setShowForm(false);
      setEditId(null);
      setForm({ title: '', description: '', content: '', video_url: '', disaster_type: 'general', order: 0 });
      load();
    } catch {
      toast.error('Failed to save module');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this module?')) return;
    await modulesAPI.delete(id);
    toast.success('Deleted');
    load();
  };

  const handleEdit = (mod) => {
    setForm({ title: mod.title, description: mod.description, content: mod.content, video_url: mod.video_url, disaster_type: mod.disaster_type, order: mod.order });
    setEditId(mod.id);
    setShowForm(true);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>📚 Disaster Learning Modules</h2>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditId(null); }}>
            + New Module
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="filter-tabs">
        {TYPES.map((t) => (
          <button key={t} className={`filter-tab ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>
            {TYPE_ICONS[t] || '📋'} {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && isAdmin && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editId ? 'Edit Module' : 'Create Module'}</h3>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Disaster Type</label>
                <select value={form.disaster_type} onChange={(e) => setForm({ ...form, disaster_type: e.target.value })}>
                  {TYPES.filter(t => t !== 'all').map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
              </div>
              <div className="form-group">
                <label>Content *</label>
                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={5} required />
              </div>
              <div className="form-group">
                <label>Video URL</label>
                <input type="url" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://youtube.com/..." />
              </div>
              <div className="form-group">
                <label>Order</label>
                <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Save</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Module Grid */}
      {loading ? (
        <div className="loading">Loading modules...</div>
      ) : (
        <div className="module-grid">
          {modules.map((mod) => (
            <div key={mod.id} className="module-card">
              <div className="module-card-header">
                <span className={`disaster-badge ${mod.disaster_type}`}>
                  {TYPE_ICONS[mod.disaster_type]} {mod.disaster_type}
                </span>
                {mod.user_completed && <span className="completed-tag">✓</span>}
              </div>
              <h3>{mod.title}</h3>
              <p className="module-desc">{mod.description}</p>
              <div className="module-meta">
                <span>👁️ {mod.view_count} views</span>
              </div>
              <div className="card-actions">
                <Link to={`/modules/${mod.id}`} className="btn btn-primary btn-sm">View Module</Link>
                {isAdmin && (
                  <>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(mod)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(mod.id)}>Delete</button>
                  </>
                )}
              </div>
            </div>
          ))}
          {modules.length === 0 && <p className="empty-state">No modules found for this category.</p>}
        </div>
      )}
    </div>
  );
}
