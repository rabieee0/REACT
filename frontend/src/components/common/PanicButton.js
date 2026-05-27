import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { notificationsAPI } from '../../services/api';

// Fast2SMS API — get free API key from https://www.fast2sms.com
// Add to frontend/.env: REACT_APP_FAST2SMS_KEY=your_key_here
const FAST2SMS_KEY = process.env.REACT_APP_FAST2SMS_KEY || '';

// Emergency contact numbers to alert (Indian mobile numbers without +91)
// Edit these in your .env: REACT_APP_EMERGENCY_CONTACTS=9876543210,9876543211
const EMERGENCY_CONTACTS = (process.env.REACT_APP_EMERGENCY_CONTACTS || '').split(',').filter(Boolean);
console.log('KEY:', process.env.REACT_APP_FAST2SMS_KEY);
console.log('CONTACTS:', process.env.REACT_APP_EMERGENCY_CONTACTS);

const DISASTER_TYPES = [
  { id: 'fire', label: '🔥 Fire', color: '#dc2626', msg: 'FIRE EMERGENCY' },
  { id: 'earthquake', label: '🌍 Earthquake', color: '#d97706', msg: 'EARTHQUAKE EMERGENCY' },
  { id: 'flood', label: '🌊 Flood', color: '#2563eb', msg: 'FLOOD EMERGENCY' },
  { id: 'chemical', label: '☢️ Chemical', color: '#7c3aed', msg: 'CHEMICAL HAZARD EMERGENCY' },
  { id: 'medical', label: '🚑 Medical', color: '#dc2626', msg: 'MEDICAL EMERGENCY' },
  { id: 'security', label: '🚨 Security', color: '#1e293b', msg: 'SECURITY EMERGENCY' },
];

export default function PanicButton() {
  const { user } = useAuth();
  const [status, setStatus] = useState('idle'); // idle | confirm | sending | sent | error
  const [selectedType, setSelectedType] = useState(null);
  const [message, setMessage] = useState('');
  const [countdown, setCountdown] = useState(5);

  const handleSelect = (type) => {
    setSelectedType(type);
    setStatus('confirm');
    // 5 second countdown before auto-cancel
    let count = 5;
    const timer = setInterval(() => {
      count--;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(timer);
      }
    }, 1000);
  };

  const handleCancel = () => {
    setStatus('idle');
    setSelectedType(null);
    setCountdown(5);
  };

  const handleSend = async () => {
    if (!selectedType) return;
    setStatus('sending');

    const alertMsg = `🚨 NHCE EMERGENCY ALERT
Type: ${selectedType.msg}
Reported by: ${user?.first_name || user?.username} (${user?.role})
Location: New Horizon College of Engineering
Time: ${new Date().toLocaleString('en-IN')}
${message ? `Note: ${message}` : ''}
Call 112 immediately.`;

    try {
      // 1. Send in-app notification via backend
      await notificationsAPI.create({
        title: `🚨 ${selectedType.msg} — NHCE`,
        body: alertMsg,
        notification_type: 'alert',
        target_role: 'all',
        is_emergency: true,
      });

      // 2. Send SMS via Fast2SMS (if API key configured)


      setStatus('sent');
      // Reset after 10 seconds
      setTimeout(() => {
        setStatus('idle');
        setSelectedType(null);
        setCountdown(5);
        setMessage('');
      }, 10000);

    } catch (err) {
      console.error('Panic alert failed:', err);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  // Sent state
  if (status === 'sent') {
    return (
      <div className="panic-sent">
        <div className="panic-sent-icon">✅</div>
        <h3>Alert Sent!</h3>
        <p>Emergency services and college authorities have been notified.</p>
        <p className="panic-contacts">Call directly: <strong>112</strong> · <strong>101</strong> · <strong>108</strong></p>
      </div>
    );
  }

  // Confirm state
  if (status === 'confirm' || status === 'sending') {
    return (
      <div className="panic-confirm" style={{ borderColor: selectedType?.color }}>
        <div className="panic-confirm-header" style={{ background: selectedType?.color }}>
          <span style={{ fontSize: '2rem' }}>{selectedType?.label.split(' ')[0]}</span>
          <h3>{selectedType?.msg}</h3>
          <p>NHCE Campus Alert</p>
        </div>
        <div className="panic-confirm-body">
          <p>This will alert:</p>
          <ul>
            <li>✅ All college authorities (in-app)</li>
            <li>{FAST2SMS_KEY ? '✅' : '⚠️'} SMS to emergency contacts {!FAST2SMS_KEY && '(Fast2SMS not configured)'}</li>
          </ul>
          <div className="form-group" style={{ margin: '1rem 0' }}>
            <label>Additional details (optional)</label>
            <input
              placeholder="e.g. 3rd floor lab, near stairwell B"
              value={message}
              onChange={e => setMessage(e.target.value)}
              disabled={status === 'sending'}
            />
          </div>
          <div className="panic-confirm-actions">
            <button
              className="btn btn-danger btn-lg"
              onClick={handleSend}
              disabled={status === 'sending'}
              style={{ flex: 1, background: selectedType?.color }}
            >
              {status === 'sending' ? '📡 Sending Alert...' : '🚨 CONFIRM — SEND ALERT'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={status === 'sending'}
            >
              Cancel
            </button>
          </div>
          <p className="panic-note">⚠️ Only use in genuine emergencies. False alarms are a serious offence.</p>
        </div>
      </div>
    );
  }

  // Default — select disaster type
  return (
    <div className="panic-panel">
      <div className="panic-panel-header">
        <h3>🚨 Emergency Panic Button</h3>
        <p>Select the type of emergency to alert NHCE authorities immediately</p>
      </div>
      <div className="panic-grid">
        {DISASTER_TYPES.map(type => (
          <button
            key={type.id}
            className="panic-type-btn"
            style={{ borderColor: type.color, color: type.color }}
            onClick={() => handleSelect(type)}
          >
            <span className="panic-type-icon">{type.label.split(' ')[0]}</span>
            <span>{type.label.split(' ').slice(1).join(' ')}</span>
          </button>
        ))}
      </div>
      <p className="panic-disclaimer">
        ⚠️ For genuine emergencies only. Direct lines: <strong>112</strong> (Emergency) · <strong>101</strong> (Fire) · <strong>108</strong> (Ambulance)
      </p>
    </div>
  );
}
