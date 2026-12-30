import { LOBBY_DOORS, ROOM_MAP } from '../data/portfolioData';

export default function LobbyGuideCard({ onSelectRoom }) {
  const lobby = ROOM_MAP.lobby;

  return (
    <aside className="room-hud-left" aria-label="Main Lobby navigation">
      <div className="guide-card glass-panel">
        <div className="room-badge-row">
          <span
            className="room-swatch"
            style={{ backgroundColor: lobby.accent }}
            aria-hidden="true"
          />
          <span className="room-kicker">{lobby.kicker}</span>
        </div>
        <h1 className="guide-title">{lobby.label}</h1>
        <p className="guide-copy">{lobby.description}</p>

        <div className="door-quick-list">
          {LOBBY_DOORS.map((door) => (
            <button
              key={door.id}
              id={`quick-door-${door.roomId}`}
              type="button"
              className="door-quick-btn"
              onClick={() => onSelectRoom(door.roomId)}
            >
              <span
                className="nav-dot"
                style={{ backgroundColor: door.accent }}
                aria-hidden="true"
              />
              <span>{door.label}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
