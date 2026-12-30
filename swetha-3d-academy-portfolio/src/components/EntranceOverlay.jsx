import { ArrowRight, FileDown } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export default function EntranceOverlay({ onEnter }) {
  return (
    <section className="entrance-overlay" aria-label="Portfolio entrance">
      <div className="entrance-card">
        <h1 className="entrance-title">{PROFILE.title}</h1>
        <p className="entrance-subtitle">
          {PROFILE.education} · {PROFILE.college} · Class of {PROFILE.graduationYear}
        </p>
        <p className="entrance-message">{PROFILE.welcomeMessage}</p>
        <div className="entrance-actions">
          <button
            type="button"
            id="enter-academy-btn"
            className="btn-primary"
            onClick={onEnter}
          >
            <span>Open Door</span>
            <ArrowRight size={17} strokeWidth={2.2} />
          </button>
          <a
            id="entrance-resume-link"
            href={PROFILE.resumePath}
            download={PROFILE.resumeFilename}
            className="btn-secondary"
          >
            <FileDown size={16} strokeWidth={2} />
            <span>Resume</span>
          </a>
        </div>
      </div>
    </section>
  );
}
