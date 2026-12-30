import { useState } from 'react';
import {
  Check,
  Copy,
  Mail,
  PanelRightClose,
  Send,
} from 'lucide-react';
import { PROFILE, ROOM_MAP } from '../data/portfolioData';

function GitHubIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export default function ContactPanel({ onClose, onToast }) {
  const room = ROOM_MAP.contact;
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      onToast?.('Email address copied to clipboard.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast?.(`Email: ${PROFILE.email}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please complete your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
    onToast?.('Message prepared! Thank you for reaching out.');
  };

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `Hello Swetha — From ${form.name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`)}`;

  return (
    <aside className="room-drawer glass-panel" aria-label="Contact Room">
      <div className="drawer-header">
        <div>
          <div className="room-badge-row">
            <span className="room-swatch" style={{ backgroundColor: room.accent }} />
            <span className="room-kicker">{room.kicker}</span>
          </div>
          <h1 className="drawer-title">{room.label}</h1>
          <p className="drawer-subtitle">
            Available for Java Full Stack Developer roles, internships, and collaborations.
          </p>
        </div>
        <button
          type="button"
          className="drawer-toggle-btn"
          onClick={onClose}
          title="Collapse panel to explore conservatory"
          aria-label="Collapse contact panel"
        >
          <PanelRightClose size={17} />
        </button>
      </div>

      <div className="contact-links">
        <a
          id="contact-email-link"
          href={`mailto:${PROFILE.email}`}
          className="contact-link-card"
        >
          <span className="contact-link-left">
            <span className="contact-icon-wrap" aria-hidden="true">
              <Mail size={15} />
            </span>
            <span className="contact-link-text">
              <span className="contact-link-label">Email</span>
              <span className="contact-link-value">{PROFILE.email}</span>
            </span>
          </span>
          <button
            type="button"
            className="copy-mini-btn"
            onClick={handleCopyEmail}
            title="Copy email"
            aria-label="Copy email address"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </a>

        <a
          id="contact-linkedin-link"
          href={PROFILE.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="contact-link-card"
        >
          <span className="contact-link-left">
            <span
              className="contact-icon-wrap"
              style={{ background: 'var(--mist-tint)' }}
              aria-hidden="true"
            >
              <LinkedInIcon size={15} />
            </span>
            <span className="contact-link-text">
              <span className="contact-link-label">LinkedIn</span>
              <span className="contact-link-value">{PROFILE.linkedinLabel}</span>
            </span>
          </span>
        </a>

        <a
          id="contact-github-link"
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="contact-link-card"
        >
          <span className="contact-link-left">
            <span
              className="contact-icon-wrap"
              style={{ background: 'var(--sage-tint)' }}
              aria-hidden="true"
            >
              <GitHubIcon size={15} />
            </span>
            <span className="contact-link-text">
              <span className="contact-link-label">GitHub</span>
              <span className="contact-link-value">{PROFILE.githubLabel}</span>
            </span>
          </span>
        </a>
      </div>

      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        <h2 className="form-heading">Send a Message</h2>

        {submitted ? (
          <div className="form-success" role="status">
            <strong>Thank you, {form.name}!</strong>
            <span>
              Your message is ready. This static portfolio demo does not store data on a server—you
              can launch your email app directly to send it to {PROFILE.email}.
            </span>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <a href={mailtoHref} className="btn-primary" style={{ flex: 1, padding: '10px 14px', fontSize: '0.8rem', textDecoration: 'none' }}>
                <Mail size={14} />
                <span>Open Email App</span>
              </a>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '10px 14px', fontSize: '0.8rem' }}
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: '', email: '', message: '' });
                }}
              >
                New Message
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="form-field">
              <label className="form-label" htmlFor="contact-name">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                className="form-input"
                placeholder="Recruiter or visitor name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="contact-email">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                className="form-input"
                placeholder="name@company.com"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="contact-message">
                Message
              </label>
              <textarea
                id="contact-message"
                className="form-textarea"
                placeholder="Share a role, project idea, or quick hello…"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                required
              />
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" id="contact-submit-btn" className="btn-primary">
              <Send size={15} />
              <span>Send Message</span>
            </button>
          </>
        )}
      </form>
    </aside>
  );
}
