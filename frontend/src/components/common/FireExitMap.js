import React, { useState } from 'react';

// NHCE campus fire exit route map
// Represents a typical 4-floor college building with stairwells and exits
export default function FireExitMap() {
  const [floor, setFloor] = useState(1);

  const floors = {
    1: {
      label: 'Ground Floor',
      rooms: [
        { x: 20, y: 60, w: 100, h: 60, label: 'Admin\nOffice', color: '#dbeafe' },
        { x: 140, y: 60, w: 100, h: 60, label: 'Reception', color: '#dbeafe' },
        { x: 260, y: 60, w: 100, h: 60, label: 'Lab 101', color: '#fef3c7' },
        { x: 380, y: 60, w: 100, h: 60, label: 'Lab 102', color: '#fef3c7' },
        { x: 20, y: 160, w: 100, h: 60, label: 'Canteen', color: '#dcfce7' },
        { x: 140, y: 160, w: 220, h: 60, label: 'Main Corridor', color: '#f8fafc' },
        { x: 380, y: 160, w: 100, h: 60, label: 'Library', color: '#dbeafe' },
      ],
      exits: [
        { x: 230, y: 15, label: 'MAIN EXIT', color: '#16a34a' },
        { x: 490, y: 130, label: 'SIDE EXIT →', color: '#16a34a' },
        { x: 10, y: 130, label: '← SIDE EXIT', color: '#16a34a' },
      ],
      stairs: [
        { x: 260, y: 160, label: '▲ Stairs\n(Block A)' },
        { x: 380, y: 160, label: '▲ Stairs\n(Block B)' },
      ],
      assembly: { x: 160, y: 280, label: '🟢 ASSEMBLY POINT\nNHCE Main Ground' },
      routes: [
        // Main corridor to main exit
        { x1: 230, y1: 190, x2: 230, y2: 40, color: '#16a34a' },
        // Side exit left
        { x1: 120, y1: 190, x2: 20, y2: 190, color: '#16a34a' },
        // Side exit right
        { x1: 380, y1: 190, x2: 490, y2: 190, color: '#16a34a' },
        // To assembly
        { x1: 230, y1: 40, x2: 230, y2: 280, color: '#15803d', dashed: true },
      ],
    },
    2: {
      label: 'First Floor',
      rooms: [
        { x: 20, y: 60, w: 100, h: 60, label: 'CS Dept', color: '#dbeafe' },
        { x: 140, y: 60, w: 100, h: 60, label: 'Class 201', color: '#fef3c7' },
        { x: 260, y: 60, w: 100, h: 60, label: 'Class 202', color: '#fef3c7' },
        { x: 380, y: 60, w: 100, h: 60, label: 'Class 203', color: '#fef3c7' },
        { x: 20, y: 160, w: 100, h: 60, label: 'Staff Room', color: '#dcfce7' },
        { x: 140, y: 160, w: 220, h: 60, label: 'Main Corridor', color: '#f8fafc' },
        { x: 380, y: 160, w: 100, h: 60, label: 'Seminar\nHall', color: '#dbeafe' },
      ],
      exits: [
        { x: 10, y: 130, label: '← Stairwell A\n(Ground Exit)', color: '#dc2626' },
        { x: 430, y: 130, label: 'Stairwell B →\n(Ground Exit)', color: '#dc2626' },
      ],
      stairs: [
        { x: 20, y: 160, label: '▼ Stairs A' },
        { x: 380, y: 160, label: '▼ Stairs B' },
      ],
      assembly: null,
      routes: [
        { x1: 120, y1: 190, x2: 20, y2: 190, color: '#dc2626' },
        { x1: 360, y1: 190, x2: 490, y2: 190, color: '#dc2626' },
      ],
    },
    3: {
      label: 'Second Floor',
      rooms: [
        { x: 20, y: 60, w: 100, h: 60, label: 'EC Dept', color: '#dbeafe' },
        { x: 140, y: 60, w: 100, h: 60, label: 'Class 301', color: '#fef3c7' },
        { x: 260, y: 60, w: 100, h: 60, label: 'Class 302', color: '#fef3c7' },
        { x: 380, y: 60, w: 100, h: 60, label: 'Class 303', color: '#fef3c7' },
        { x: 20, y: 160, w: 460, h: 60, label: 'Main Corridor — use stairwells at both ends', color: '#f8fafc' },
      ],
      exits: [
        { x: 10, y: 130, label: '← Stairwell A', color: '#dc2626' },
        { x: 430, y: 130, label: 'Stairwell B →', color: '#dc2626' },
      ],
      stairs: [],
      assembly: null,
      routes: [
        { x1: 120, y1: 190, x2: 20, y2: 190, color: '#dc2626' },
        { x1: 360, y1: 190, x2: 490, y2: 190, color: '#dc2626' },
      ],
    },
    4: {
      label: 'Third Floor',
      rooms: [
        { x: 20, y: 60, w: 220, h: 60, label: 'ME / Civil Dept', color: '#dbeafe' },
        { x: 260, y: 60, w: 220, h: 60, label: 'Project Lab', color: '#fef3c7' },
        { x: 20, y: 160, w: 460, h: 60, label: 'Main Corridor', color: '#f8fafc' },
      ],
      exits: [
        { x: 10, y: 130, label: '← Stairwell A\n(NEAREST EXIT)', color: '#dc2626' },
        { x: 430, y: 130, label: 'Stairwell B →', color: '#dc2626' },
      ],
      stairs: [],
      assembly: null,
      routes: [
        { x1: 120, y1: 190, x2: 20, y2: 190, color: '#dc2626' },
        { x1: 360, y1: 190, x2: 490, y2: 190, color: '#dc2626' },
      ],
    },
  };

  const current = floors[floor];

  return (
    <div className="exit-map-wrapper">
      <div className="exit-map-header">
        <h3>🗺️ NHCE Fire Exit Route Map</h3>
        <div className="floor-tabs">
          {Object.entries(floors).map(([f, data]) => (
            <button
              key={f}
              className={`floor-tab ${floor === parseInt(f) ? 'active' : ''}`}
              onClick={() => setFloor(parseInt(f))}
            >
              {data.label}
            </button>
          ))}
        </div>
      </div>

      <div className="map-legend">
        <span><span className="legend-line green" /> Safe Exit Route</span>
        <span><span className="legend-line red" /> Stairwell Route</span>
        <span><span className="legend-box green-box" /> Assembly Point</span>
        <span><span className="legend-box yellow-box" /> Classroom/Lab</span>
        <span><span className="legend-box blue-box" /> Department/Office</span>
      </div>

      <svg viewBox="0 0 520 320" className="floor-map" xmlns="http://www.w3.org/2000/svg">
        {/* Floor label */}
        <text x="260" y="20" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1e293b">
          {current.label} — NHCE Block A
        </text>

        {/* Rooms */}
        {current.rooms.map((room, i) => (
          <g key={i}>
            <rect x={room.x} y={room.y} width={room.w} height={room.h}
              fill={room.color} stroke="#94a3b8" strokeWidth="1.5" rx="4" />
            {room.label.split('\n').map((line, li) => (
              <text key={li} x={room.x + room.w / 2} y={room.y + room.h / 2 + (li - 0.3) * 14}
                textAnchor="middle" fontSize="10" fill="#334155" fontWeight="500">
                {line}
              </text>
            ))}
          </g>
        ))}

        {/* Exit routes */}
        {current.routes.map((r, i) => (
          <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2}
            stroke={r.color} strokeWidth="3"
            strokeDasharray={r.dashed ? '6,4' : '0'}
            markerEnd="url(#arrow)" />
        ))}

        {/* Arrow marker */}
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#16a34a" />
          </marker>
        </defs>

        {/* Exit labels */}
        {current.exits.map((exit, i) => (
          <g key={i}>
            <rect x={exit.x - 2} y={exit.y - 14} width={exit.label.length * 6.5} height={exit.label.includes('\n') ? 28 : 18}
              fill={exit.color} rx="4" opacity="0.9" />
            {exit.label.split('\n').map((line, li) => (
              <text key={li} x={exit.x + (exit.label.length * 3)} y={exit.y + (li * 13)}
                textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">
                {line}
              </text>
            ))}
          </g>
        ))}

        {/* Assembly point */}
        {current.assembly && (
          <g>
            <rect x={current.assembly.x} y={current.assembly.y} width="200" height="35"
              fill="#dcfce7" stroke="#16a34a" strokeWidth="2" rx="6" />
            {current.assembly.label.split('\n').map((line, li) => (
              <text key={li} x={current.assembly.x + 100} y={current.assembly.y + 14 + li * 14}
                textAnchor="middle" fontSize="10" fill="#15803d" fontWeight="bold">
                {line}
              </text>
            ))}
          </g>
        )}

        {/* Stairwell markers */}
        {current.stairs?.map((s, i) => (
          <g key={i}>
            <rect x={s.x} y={s.y} width="70" height="30"
              fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" rx="4" />
            {s.label.split('\n').map((line, li) => (
              <text key={li} x={s.x + 35} y={s.y + 12 + li * 12}
                textAnchor="middle" fontSize="8.5" fill="#78350f" fontWeight="bold">
                {line}
              </text>
            ))}
          </g>
        ))}

        {/* Fire extinguisher icons */}
        <text x="120" y="55" fontSize="14">🧯</text>
        <text x="360" y="55" fontSize="14">🧯</text>
        {floor === 1 && <text x="240" y="55" fontSize="14">🧯</text>}
      </svg>

      <div className="map-notes">
        <p>⚠️ <strong>Important:</strong> Always use nearest stairwell. Never use lifts during fire emergency.</p>
        <p>🟢 <strong>Assembly Point:</strong> NHCE Main Ground (near main gate entrance)</p>
        <p>📞 <strong>Fire Brigade:</strong> 101 &nbsp;|&nbsp; <strong>Emergency:</strong> 112 &nbsp;|&nbsp; <strong>Security:</strong> Ext. 101</p>
      </div>
    </div>
  );
}
