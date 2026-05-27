import React, { useState, useEffect, useRef } from 'react';
import { notificationsAPI } from '../../services/api';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef();

  const load = async () => {
    try {
      const { data } = await notificationsAPI.myNotifications();
      setNotifications(data);
    } catch { /* silent fail */ }
  };

  useEffect(() => {
    load();
    // Poll every 30s
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifications.filter(n => !n.is_read).length;

  const handleMarkRead = async (id) => {
    await notificationsAPI.markRead(id);
    load();
  };

  const handleMarkAllRead = async () => {
    await notificationsAPI.markAllRead();
    load();
  };

  return (
    <div className="notif-bell" ref={ref}>
      <button className="bell-btn" onClick={() => setOpen(!open)}>
        🔔
        {unread > 0 && <span className="badge-count">{unread}</span>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <span>Notifications {unread > 0 && `(${unread} unread)`}</span>
            {unread > 0 && (
              <button className="mark-all-btn" onClick={handleMarkAllRead}>Mark all read</button>
            )}
          </div>
          <div className="notif-list">
            {notifications.length === 0 && (
              <p className="notif-empty">No notifications</p>
            )}
            {notifications.slice(0, 10).map(n => (
              <div
                key={n.id}
                className={`notif-item ${n.is_read ? 'read' : 'unread'} ${n.notification?.is_emergency ? 'emergency' : ''}`}
                onClick={() => !n.is_read && handleMarkRead(n.id)}
              >
                <div className="notif-icon">
                  {n.notification?.is_emergency ? '🚨' : '🔔'}
                </div>
                <div className="notif-content">
                  <p className="notif-title">{n.notification?.title}</p>
                  <p className="notif-body">{n.notification?.body}</p>
                  <p className="notif-time">{new Date(n.notification?.created_at).toLocaleString()}</p>
                </div>
                {!n.is_read && <span className="unread-dot" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
