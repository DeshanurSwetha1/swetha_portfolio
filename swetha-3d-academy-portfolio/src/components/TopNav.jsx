import { useState } from 'react';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { PROFILE, ROOMS } from '../data/portfolioData';

export default function TopNav({ currentRoom, onSelectRoom }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (roomId) => {
    setMenuOpen(false);
    onSelectRoom(roomId);
  };

  return (
    <>
      <header className="top-nav-wrapper" aria-label="Academy navigation">
        <button
          type="button"
          id="brand-home-btn"
          className="brand-chip glass-panel"
          onClick={() => handleNav('entrance')}
          title="Return to Institute Entrance"
        >
          <span className="brand-monogram" aria-hidden="true">
            S
          </span>
          <span className="brand-text">
            <span className="brand-name">{PROFILE.shortName}</span>
            <span className="brand-role">{PROFILE.role}</span>
          </span>
        </button>

        <nav className="nav-pills glass-panel" aria-label="Rooms">
          {ROOMS.map((room) => {
            const active = currentRoom === room.id;
            return (
              <button
                key={room.id}
                id={`nav-btn-${room.id}`}
                type="button"
                className={`nav-pill ${active ? 'is-active' : ''}`}
                onClick={() => handleNav(room.id)}
                aria-current={active ? 'page' : undefined}
              >
                <span
                  className="nav-dot"
                  style={{ backgroundColor: room.accent }}
                  aria-hidden="true"
                />
                {room.navLabel}
              </button>
            );
          })}
        </nav>

        <div className="nav-right-actions">
          {currentRoom !== 'entrance' && currentRoom !== 'lobby' && (
            <button
              type="button"
              id="return-lobby-btn"
              className="lobby-return-btn"
              onClick={() => handleNav('lobby')}
            >
              <ArrowLeft size={15} strokeWidth={2.2} />
              <span>Return to Lobby</span>
            </button>
          )}

          <button
            type="button"
            id="mobile-menu-toggle"
            className="mobile-menu-btn glass-panel"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="mobile-nav-drawer glass-panel" aria-label="Mobile room navigation">
          {ROOMS.map((room) => {
            const active = currentRoom === room.id;
            return (
              <button
                key={room.id}
                type="button"
                className={`mobile-nav-item ${active ? 'is-active' : ''}`}
                onClick={() => handleNav(room.id)}
              >
                <span
                  className="nav-dot"
                  style={{ backgroundColor: room.accent }}
                  aria-hidden="true"
                />
                <span>{room.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
