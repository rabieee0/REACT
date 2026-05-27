import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import FireExitMap from '../components/common/FireExitMap';
import PanicButton from '../components/common/PanicButton';

// Static emergency guides per role — cached in localStorage for offline use
const GUIDES = {
  earthquake: {
    icon: '🌍',
    title: 'Earthquake',
    color: '#e67e22',
    student: [
      'DROP to hands and knees immediately when shaking starts',
      'Take COVER under a sturdy desk or against an interior wall',
      'HOLD ON and protect your head/neck with your arms',
      'Stay away from windows, bookcases, and heavy furniture',
      'Do NOT run outside during shaking',
      'After shaking stops, evacuate calmly using stairs only',
      'Proceed to designated assembly point and wait for roll call',
    ],
    teacher: [
      'Call "DROP, COVER, HOLD ON" loudly to alert students',
      'Take cover yourself — you cannot help students if injured',
      'After shaking: account for all students by name',
      'Initiate evacuation if building is unsafe',
      'Mark absent students on roll sheet for emergency personnel',
      'Do NOT re-enter building until cleared by authorities',
    ],
    admin: [
      'Activate emergency response team immediately',
      'Contact 112 (National Emergency) if there are injuries or structural damage',
      'Account for all staff, students, and visitors',
      'Coordinate with local emergency services at command post',
      'Communicate status to parents via emergency notification system',
      'Document all incidents for post-event review',
    ],
  },
  fire: {
    icon: '🔥',
    title: 'Fire',
    color: '#e74c3c',
    student: [
      'Activate nearest fire alarm pull station',
      'Leave everything behind — grab nothing',
      'Stay low if there is smoke — crawl if needed',
      'Feel doors before opening — if hot, use another route',
      'Use stairs ONLY — never use elevators',
      'Use nearest exit route (see Exit Map below)',
      'Meet at Assembly Point — NHCE Main Ground (near main gate)',
      'Do NOT go back inside for any reason',
    ],
    teacher: [
      'Activate fire alarm and call 101 (Fire Brigade)',
      'Direct students to evacuate in orderly single file',
      'Take attendance roster with you',
      'Check bathrooms and closets for stragglers',
      'Close (do not lock) classroom door as you leave',
      'Account for all students at NHCE Main Ground assembly point',
      'Report any missing persons to incident commander',
    ],
    admin: [
      'Verify alarm activation and call 101 (Fire Brigade) + 112 (Emergency)',
      'Assign staff to assist students with disabilities',
      'Establish Incident Command Post at main gate',
      'Meet fire department and provide NHCE building layout',
      'Do NOT allow re-entry until fire department clears',
      'Notify management and prepare parent/guardian communications',
    ],
  },
  flood: {
    icon: '🌊',
    title: 'Flood',
    color: '#3498db',
    student: [
      'Move to upper floors or high ground immediately',
      'Do NOT attempt to walk through floodwater',
      'Stay away from storm drains and drainage channels',
      'Avoid electrical equipment if wet or standing in water',
      'Wait for official all-clear before returning to lower areas',
    ],
    teacher: [
      'Move class to upper floors if in flood-prone area',
      'Account for all students',
      'Avoid windows and exterior walls during heavy rainfall',
      'Await emergency broadcast and admin instructions',
    ],
    admin: [
      'Monitor weather alerts and activate flood emergency protocol',
      'Coordinate evacuation to higher floors or alternative site',
      'Contact district for early dismissal authorization',
      'Notify parents if evacuation from campus is required',
    ],
  },
  chemical: {
    icon: '☢️',
    title: 'Chemical Hazard',
    color: '#9b59b6',
    student: [
      'Evacuate area immediately if you smell unusual odors',
      'Do NOT touch unknown substances',
      'Cover nose/mouth with cloth if available',
      'Move upwind from the hazard source',
      'Report to teacher or administrator immediately',
      'If exposed to chemical: flush skin/eyes with water for 15+ minutes',
    ],
    teacher: [
      'Evacuate students immediately — move upwind',
      'Do NOT attempt to identify or contain the chemical',
      'Call 112 (Emergency) and 101 (Fire/HAZMAT) and report suspected chemical hazard',
      'Account for all students at safe assembly point',
      'Note any exposed students and symptoms for medical personnel',
    ],
    admin: [
      'Call 112 and request HAZMAT response team',
      'Establish safety perimeter — keep everyone away from area',
      'Do NOT enter contaminated area',
      'Identify and assist any exposed individuals',
      'Cooperate fully with HAZMAT and emergency personnel',
    ],
  },
};

const CACHE_KEY = 'emergency_guide_cache';

export default function EmergencyGuidePage() {
  const { user } = useAuth();
  const [activeType, setActiveType] = useState('earthquake');
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Cache guide data in localStorage for offline access
  useEffect(() => {
    localStorage.setItem(CACHE_KEY, JSON.stringify(GUIDES));

    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  // Load from cache if offline
  const guides = (() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      return cached ? JSON.parse(cached) : GUIDES;
    } catch {
      return GUIDES;
    }
  })();

  const role = user?.role || 'student';
  const activeGuide = guides[activeType];
  const steps = activeGuide?.[role] || activeGuide?.student || [];

  return (
    <div className="page emergency-guide">
      {isOffline && (
        <div className="offline-banner">
          📵 You are offline — showing cached guide
        </div>
      )}

      <div className="page-header">
        <h2>⚡ Emergency Response Guide</h2>
        <p className="subtitle">Role: <strong>{role}</strong> — instructions tailored to your role</p>
      </div>

      {/* Type selector */}
      <div className="guide-tabs">
        {Object.entries(guides).map(([key, guide]) => (
          <button
            key={key}
            className={`guide-tab ${activeType === key ? 'active' : ''}`}
            style={activeType === key ? { borderBottomColor: guide.color } : {}}
            onClick={() => setActiveType(key)}
          >
            {guide.icon} {guide.title}
          </button>
        ))}
      </div>

      {/* Guide content */}
      <div className="guide-content" style={{ borderLeftColor: activeGuide?.color }}>
        <div className="guide-header" style={{ background: activeGuide?.color }}>
          <span className="guide-icon-big">{activeGuide?.icon}</span>
          <h3>{activeGuide?.title} Emergency Response</h3>
          <p>Instructions for: <strong>{role.toUpperCase()}</strong></p>
        </div>

        <div className="guide-steps">
          {steps.map((step, i) => (
            <div key={i} className="guide-step">
              <span className="step-num" style={{ background: activeGuide?.color }}>{i + 1}</span>
              <p>{step}</p>
            </div>
          ))}
        </div>

        <div className="emergency-contacts">
          <h4>🆘 Emergency Contacts — NHCE</h4>
          <div className="contacts-grid">
            <div className="contact-item">📞 <strong>National Emergency:</strong> 112</div>
            <div className="contact-item">🔥 <strong>Fire Brigade:</strong> 101</div>
            <div className="contact-item">🚑 <strong>Ambulance:</strong> 108</div>
            <div className="contact-item">🚔 <strong>Police:</strong> 100</div>
            <div className="contact-item">🏥 <strong>College Nurse:</strong> Ext. 200</div>
            <div className="contact-item">🏫 <strong>Admin Office:</strong> Ext. 100</div>
            <div className="contact-item">👨‍✈️ <strong>Security Desk:</strong> Ext. 101</div>
            <div className="contact-item">🏛️ <strong>Principal Office:</strong> Ext. 001</div>
          </div>
        </div>
      </div>

      {/* Fire Exit Map — shown for fire type or always visible */}
      {(activeType === 'fire' || true) && (
        <div style={{ marginTop: '1.5rem' }}>
          <FireExitMap />
        </div>
      )}

      {/* Panic Button */}
      <div style={{ marginTop: '1.5rem' }}>
        <PanicButton />
      </div>
    </div>
  );
}
