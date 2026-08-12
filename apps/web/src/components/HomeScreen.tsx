import { LEVELS, MODE_CARDS } from "../data/modes";
import { ratingGrade } from "../data/rating";
import type { GameMode, LevelFilter, User } from "../types";
import Brand from "./Brand";
import { Panel, PromptButton } from "./Panel";

export default function HomeScreen({
  mode,
  level,
  username,
  user,
  onMode,
  onLevel,
  onUsername,
  onQuick,
  onPrivate,
  onJoin,
  onLibrary,
  onLeaderboard,
  onAuth,
  onProfile
}: {
  mode: GameMode;
  level: LevelFilter;
  username: string;
  user: User | null;
  onMode: (m: GameMode) => void;
  onLevel: (l: LevelFilter) => void;
  onUsername: (s: string) => void;
  onQuick: () => void;
  onPrivate: () => void;
  onJoin: () => void;
  onLibrary: () => void;
  onLeaderboard: () => void;
  onAuth: () => void;
  onProfile: () => void;
}) {
  return (
    <main className="screen home-screen">
      <div className="home-layout">
        <section className="home-main">
          <Brand />

          <div className="home-grid">
            <Panel title="IDENTITÉ" className="identity-panel identity-panel--compact">
              {user ? (
                <div className="identity-compact">
                  <div className="identity-main-row">
                    <div className="identity-username">{user.username}</div>
                    <div className="identity-rating">
                      <span className="identity-rank">{ratingGrade(user.totalLp)}</span>
                      <strong className="identity-elo">{user.totalLp} <small>ELO</small></strong>
                    </div>
                  </div>

                  <div className="identity-actions">
                    <PromptButton onClick={onProfile}>profil</PromptButton>
                  </div>
                </div>
              ) : (
                <div className="identity-guest">
                  <label className="field-label" htmlFor="guest-username">nom de joueur</label>
                  <div className="terminal-input-wrap">
                    <span>›</span>
                    <input
                      id="guest-username"
                      value={username}
                      maxLength={18}
                      onChange={(e) => onUsername(e.target.value)}
                      placeholder="anonyme42"
                      autoComplete="off"
                    />
                  </div>

                  <div className="identity-actions">
                    <PromptButton onClick={onAuth}>connexion / inscription</PromptButton>
                  </div>
                </div>
              )}
            </Panel>

            <Panel title="NIVEAU" className="level-panel">
              <div className="level-list">
                {LEVELS.map((l) => (
                  <button key={l.id} className={`level-row ${level === l.id ? "is-selected" : ""}`} onClick={() => onLevel(l.id)}>
                    <span className="select-cursor">{level === l.id ? "▸" : ""}</span>
                    <span className="level-name">{l.name}</span>
                    <span className="level-desc">{l.description}</span>
                  </button>
                ))}
              </div>
            </Panel>
          </div>

          <Panel title="MODES" className="modes-panel">
            <div className="mode-grid">
              {MODE_CARDS.map((m) => (
                <button key={m.id} className={`mode-card ${mode === m.id ? "is-selected" : ""}`} onClick={() => onMode(m.id)}>
                  <span className="mode-index">[{m.glyph}]</span>
                  <span className="mode-name">{m.name}</span>
                  <span className="mode-description">{m.description}</span>
                  <span className="mode-detail">{m.detail}</span>
                </button>
              ))}
            </div>
          </Panel>

          <div className="launch-grid">
            <button className="launch-button" onClick={onQuick}>
              <strong>PARTIE RAPIDE</strong>
              <span>matchmaking automatique</span>
            </button>
            <button className="launch-button launch-button--secondary" onClick={onPrivate}>
              <strong>SALON PRIVÉ</strong>
              <span>obtenir un code à partager</span>
            </button>
            <button className="launch-button launch-button--secondary" onClick={onJoin}>
              <strong>REJOINDRE</strong>
              <span>entrer un code de salon</span>
            </button>
          </div>

          <footer className="home-footer">
            <a href="https://github.com/yolita1" target="_blank" rel="noreferrer">github.com/yolita1</a>
            <a href="mailto:algo.arena.fr@gmail.com">algo.arena.fr@gmail.com</a>
          </footer>
        </section>

        <aside className="home-rail" aria-label="Accès rapides">
          <button className="rail-link" onClick={onLibrary}>
            <span className="rail-link-marker">&gt;</span>
            <span>bibliothèque</span>
          </button>
          <button className="rail-link" onClick={onLeaderboard}>
            <span className="rail-link-marker">&gt;</span>
            <span>classement</span>
          </button>
        </aside>
      </div>
    </main>
  );
}
