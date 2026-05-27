import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { modulesAPI } from '../services/api';

export default function ModuleDetailPage() {
  const { id } = useParams();
  const [module, setModule] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    modulesAPI.get(id)
      .then(({ data }) => {
        setModule(data);
        setCompleted(data.user_completed);
        // Auto mark as viewed
        modulesAPI.markViewed(id, false).catch(() => {});
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleComplete = async () => {
    try {
      await modulesAPI.markViewed(id, true);
      setCompleted(true);
      toast.success('Module marked as completed! 🎉');
    } catch {
      toast.error('Failed to update progress');
    }
  };

  if (loading) return <div className="loading">Loading module...</div>;
  if (!module) return <div className="error">Module not found.</div>;

  return (
    <div className="page module-detail">
      <div className="breadcrumb">
        <Link to="/modules">← Back to Modules</Link>
      </div>

      <div className="module-header">
        <span className={`disaster-badge ${module.disaster_type}`}>{module.disaster_type}</span>
        {completed && <span className="completed-tag">✓ Completed</span>}
        <h1>{module.title}</h1>
        <p className="module-description">{module.description}</p>
        <p className="module-meta">By: {module.created_by_name} · {module.view_count} views</p>
      </div>

      <div className="module-content">
        <h3>📖 Content</h3>
        <div className="content-body">
          {module.content.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </div>

      {module.video_url && (
        <div className="module-video">
          <h3>🎬 Video Resource</h3>
          <a href={module.video_url} target="_blank" rel="noopener noreferrer" className="video-link">
            ▶ Watch Video
          </a>
        </div>
      )}

      {!completed && (
        <div className="module-actions">
          <button className="btn btn-success btn-lg" onClick={handleComplete}>
            ✅ Mark as Completed
          </button>
        </div>
      )}
    </div>
  );
}
