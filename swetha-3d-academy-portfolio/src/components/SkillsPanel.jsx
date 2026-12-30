import { PanelRightClose } from 'lucide-react';
import { ROOM_MAP, SKILLS } from '../data/portfolioData';

export default function SkillsPanel({ selectedSkillId, onSelectSkill, onClose }) {
  const room = ROOM_MAP.skills;
  const activeSkill = SKILLS.find((s) => s.id === selectedSkillId) || SKILLS[0];

  return (
    <aside className="room-drawer glass-panel" aria-label="Skills Room directory">
      <div className="drawer-header">
        <div>
          <div className="room-badge-row">
            <span className="room-swatch" style={{ backgroundColor: room.accent }} />
            <span className="room-kicker">{room.kicker}</span>
          </div>
          <h1 className="drawer-title">{room.label}</h1>
          <p className="drawer-subtitle">
            Click any board on the studio wall or select a skill below to focus and inspect it.
          </p>
        </div>
        <button
          type="button"
          className="drawer-toggle-btn"
          onClick={onClose}
          title="Collapse panel to explore 3D room"
          aria-label="Collapse skills panel"
        >
          <PanelRightClose size={17} />
        </button>
      </div>

      {activeSkill && (
        <div className="skill-detail-box" style={{ backgroundColor: activeSkill.tint }}>
          <div className="skill-detail-meta">
            <span>{activeSkill.category.toUpperCase()}</span>
            <span>{activeSkill.percent}% PROFICIENCY</span>
          </div>
          <div className="skill-name" style={{ fontSize: '1.08rem', fontFamily: 'var(--font-display)' }}>
            {activeSkill.name}
          </div>
          <p className="skill-summary">{activeSkill.summary}</p>
          <div className="topic-list">
            {activeSkill.topics.map((topic) => (
              <span key={topic} className="topic-tag">
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="skill-grid">
        {SKILLS.map((skill) => {
          const selected = activeSkill?.id === skill.id;
          return (
            <button
              key={skill.id}
              id={`skill-item-${skill.id}`}
              type="button"
              className={`skill-row ${selected ? 'is-selected' : ''}`}
              onClick={() => onSelectSkill(skill.id)}
            >
              <div className="skill-row-top">
                <span className="skill-name-wrap">
                  <span
                    className="skill-swatch"
                    style={{ backgroundColor: skill.color }}
                    aria-hidden="true"
                  />
                  <span className="skill-name">{skill.name}</span>
                </span>
                <span className="skill-level-label">{skill.level}</span>
              </div>
              <div className="skill-bar-track">
                <div
                  className="skill-bar-fill"
                  style={{ width: `${skill.percent}%`, backgroundColor: skill.color }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
