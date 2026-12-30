import { useCallback, useEffect, useRef, useState } from 'react';
import { PanelRightOpen } from 'lucide-react';
import TopNav from './components/TopNav';
import EntranceOverlay from './components/EntranceOverlay';
import LobbyGuideCard from './components/LobbyGuideCard';
import SkillsPanel from './components/SkillsPanel';
import ProjectsPanel from './components/ProjectsPanel';
import AboutPanel from './components/AboutPanel';
import ContactPanel from './components/ContactPanel';
import { PROJECTS, ROOM_MAP, SKILLS } from './data/portfolioData';
import { AcademyEngine } from './three/AcademyEngine';

function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function App() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [webglSupported] = useState(() => checkWebGLSupport());
  const [currentRoom, setCurrentRoom] = useState('entrance');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedSkillId, setSelectedSkillId] = useState(SKILLS[0].id);
  const [selectedProjectId, setSelectedProjectId] = useState(PROJECTS[0].id);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3200);
  }, []);

  const handleSelectRoom = useCallback((roomId) => {
    setCurrentRoom(roomId);
    setDrawerOpen(true);
    setHoverInfo(null);
    engineRef.current?.goToRoom(roomId);
  }, []);

  const handleSelectSkill = useCallback((skillId) => {
    setCurrentRoom('skills');
    setSelectedSkillId(skillId);
    setDrawerOpen(true);
    engineRef.current?.focusSkill(skillId);
  }, []);

  const handleSelectProject = useCallback((projectId) => {
    setCurrentRoom('projects');
    setSelectedProjectId(projectId);
    setDrawerOpen(true);
    engineRef.current?.focusProject(projectId);
  }, []);

  useEffect(() => {
    if (!webglSupported || !mountRef.current) return;

    const engine = new AcademyEngine(mountRef.current, {
      onRoomSelect: handleSelectRoom,
      onSkillSelect: handleSelectSkill,
      onProjectSelect: handleSelectProject,
      onHoverChange: setHoverInfo,
    });
    engineRef.current = engine;

    return () => {
      clearTimeout(toastTimerRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, [webglSupported, handleSelectRoom, handleSelectSkill, handleSelectProject]);

  const activeRoomMeta = ROOM_MAP[currentRoom];
  const isSideRoom = ['skills', 'projects', 'about', 'contact'].includes(currentRoom);

  return (
    <main className="app-shell">
      {/* Full-viewport 3D Canvas Stage */}
      {webglSupported ? (
        <div ref={mountRef} className="canvas-stage" aria-label="Interactive 3D Portfolio" />
      ) : (
        <div className="webgl-fallback">
          <div className="fallback-card glass-panel">
            <h2 className="guide-title">Interactive 3D Unavailable</h2>
            <p className="guide-copy">
              Your browser does not currently support WebGL, so the 3D scene cannot be rendered. You
              can still explore every room’s content using the navigation menu above.
            </p>
          </div>
        </div>
      )}

      {/* Persistent Minimal Navigation */}
      <TopNav currentRoom={currentRoom} onSelectRoom={handleSelectRoom} />

      {/* Live Toast Feedback */}
      {toast && (
        <div className="toast-banner glass-panel" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {/* Hover Tooltip inside 3D Scene */}
      {hoverInfo && (
        <div
          className="hover-tooltip"
          style={{ left: hoverInfo.x, top: hoverInfo.y }}
          aria-hidden="true"
        >
          <span>{hoverInfo.label}</span>
          {hoverInfo.sublabel && <span className="hover-tooltip-sub">{hoverInfo.sublabel}</span>}
        </div>
      )}

      {/* Entrance Hero Welcome */}
      {currentRoom === 'entrance' && (
        <EntranceOverlay onEnter={() => handleSelectRoom('lobby')} />
      )}

      {/* Lobby Room Card */}
      {currentRoom === 'lobby' && (
        <LobbyGuideCard onSelectRoom={handleSelectRoom} />
      )}

      {/* Room Inspector Drawers */}
      {isSideRoom && drawerOpen && currentRoom === 'skills' && (
        <SkillsPanel
          selectedSkillId={selectedSkillId}
          onSelectSkill={handleSelectSkill}
          onClose={() => setDrawerOpen(false)}
        />
      )}

      {isSideRoom && drawerOpen && currentRoom === 'projects' && (
        <ProjectsPanel
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
          onClose={() => setDrawerOpen(false)}
          onDemoNotice={showToast}
        />
      )}

      {isSideRoom && drawerOpen && currentRoom === 'about' && (
        <AboutPanel onClose={() => setDrawerOpen(false)} />
      )}

      {isSideRoom && drawerOpen && currentRoom === 'contact' && (
        <ContactPanel onClose={() => setDrawerOpen(false)} onToast={showToast} />
      )}

      {/* Re-open Drawer Button when collapsed to inspect 3D freely */}
      {isSideRoom && !drawerOpen && (
        <button
          type="button"
          id="reopen-panel-btn"
          className="drawer-reopen-btn glass-panel"
          onClick={() => setDrawerOpen(true)}
        >
          <PanelRightOpen size={16} />
          <span>Show {activeRoomMeta.label}</span>
        </button>
      )}

      {/* Calm Controls Hint Chip inside building */}
      {currentRoom !== 'entrance' && (
        <div
          className={`controls-hint glass-panel ${
            isSideRoom ? 'is-side-room' : currentRoom === 'lobby' ? 'is-lobby' : ''
          }`}
          aria-hidden="true"
        >
          <span className="hint-item">
            <span className="key-cap">WASD</span> / <span className="key-cap">↑↓←→</span> Walk
          </span>
          <span className="hint-item">
            <span className="key-cap">Drag</span> Look
          </span>
          <span className="hint-item">
            <span className="key-cap">Scroll</span> Zoom
          </span>
          <span className="hint-item">
            <span className="key-cap">Click</span> Doors &amp; Boards
          </span>
        </div>
      )}
    </main>
  );
}
