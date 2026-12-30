import { ExternalLink, PanelRightClose } from 'lucide-react';
import { PROJECTS, ROOM_MAP } from '../data/portfolioData';

function GitHubIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function ProjectsPanel({ selectedProjectId, onSelectProject, onClose, onDemoNotice }) {
  const room = ROOM_MAP.projects;

  return (
    <aside className="room-drawer glass-panel" aria-label="Project Lab showcase">
      <div className="drawer-header">
        <div>
          <div className="room-badge-row">
            <span className="room-swatch" style={{ backgroundColor: room.accent }} />
            <span className="room-kicker">{room.kicker}</span>
          </div>
          <h1 className="drawer-title">{room.label}</h1>
          <p className="drawer-subtitle">
            Click a workstation monitor in 3D or choose a project card to inspect details.
          </p>
        </div>
        <button
          type="button"
          className="drawer-toggle-btn"
          onClick={onClose}
          title="Collapse panel to explore 3D lab"
          aria-label="Collapse projects panel"
        >
          <PanelRightClose size={17} />
        </button>
      </div>

      <div className="project-list">
        {PROJECTS.map((project) => {
          const isSelected = selectedProjectId === project.id;
          return (
            <article
              key={project.id}
              id={`project-card-${project.id}`}
              className={`project-card ${isSelected ? 'is-selected' : ''}`}
            >
              <div
                className="project-card-header"
                onClick={() => onSelectProject(project.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project.id);
                  }
                }}
              >
                <div>
                  <div className="project-index">WORKSTATION {project.index}</div>
                  <h2 className="project-title">{project.title}</h2>
                </div>
                <span
                  className="skill-swatch"
                  style={{ backgroundColor: project.accent, marginTop: 6 }}
                  aria-hidden="true"
                />
              </div>

              <p className="project-desc">{project.description}</p>

              {isSelected && (
                <ul className="project-features">
                  {project.features.map((feat) => (
                    <li key={feat}>
                      <span
                        className="project-feature-dot"
                        style={{ backgroundColor: project.accent }}
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="topic-list">
                {project.technologies.map((tech) => (
                  <span key={tech} className="topic-tag">
                    {tech}
                  </span>
                ))}
              </div>

              <div className="project-actions">
                <a
                  id={`project-github-${project.id}`}
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="project-btn project-btn-github"
                >
                  <GitHubIcon size={14} />
                  <span>GitHub</span>
                </a>
                <button
                  id={`project-demo-${project.id}`}
                  type="button"
                  className="project-btn project-btn-demo"
                  onClick={() => {
                    onSelectProject(project.id);
                    onDemoNotice?.(`Focused preview for "${project.title}" (sample portfolio project).`);
                  }}
                >
                  <ExternalLink size={14} />
                  <span>Live Demo</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}
