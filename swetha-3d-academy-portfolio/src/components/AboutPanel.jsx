import { Briefcase, Calendar, FileDown, GraduationCap, Landmark, PanelRightClose } from 'lucide-react';
import { PROFILE, ROOM_MAP } from '../data/portfolioData';

export default function AboutPanel({ onClose }) {
  const room = ROOM_MAP.about;

  const details = [
    { label: 'Name', value: PROFILE.fullName, icon: Briefcase },
    { label: 'Role', value: PROFILE.role, icon: Briefcase },
    { label: 'Education', value: PROFILE.education, icon: GraduationCap },
    { label: 'College', value: PROFILE.college, icon: Landmark },
    { label: 'Graduation Year', value: PROFILE.graduationYear, icon: Calendar },
  ];

  return (
    <aside className="room-drawer glass-panel" aria-label="About Me profile">
      <div className="drawer-header">
        <div>
          <div className="room-badge-row">
            <span className="room-swatch" style={{ backgroundColor: room.accent }} />
            <span className="room-kicker">{room.kicker}</span>
          </div>
          <h1 className="drawer-title">{room.label}</h1>
          <p className="drawer-subtitle">{room.description}</p>
        </div>
        <button
          type="button"
          className="drawer-toggle-btn"
          onClick={onClose}
          title="Collapse panel to explore 3D lounge"
          aria-label="Collapse about panel"
        >
          <PanelRightClose size={17} />
        </button>
      </div>

      <div className="profile-hero">
        <div className="profile-emblem" aria-hidden="true">
          DS
        </div>
        <div>
          <div className="profile-name">{PROFILE.fullName}</div>
          <div className="profile-role">{PROFILE.role}</div>
        </div>
      </div>

      <div className="info-grid">
        {details.map(({ label, value, icon: Icon }) => (
          <div key={label} className="info-row">
            <span className="info-icon" aria-hidden="true">
              <Icon size={15} />
            </span>
            <div>
              <div className="info-label">{label}</div>
              <div className="info-value">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <p className="bio-paragraph">{PROFILE.bio}</p>

      <ul className="project-features">
        {PROFILE.highlights.map((item) => (
          <li key={item}>
            <span
              className="project-feature-dot"
              style={{ backgroundColor: room.accent }}
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <a
        id="download-resume-btn"
        href={PROFILE.resumePath}
        download={PROFILE.resumeFilename}
        className="btn-primary resume-btn"
      >
        <FileDown size={17} strokeWidth={2.1} />
        <span>Download Resume (PDF)</span>
      </a>
    </aside>
  );
}
