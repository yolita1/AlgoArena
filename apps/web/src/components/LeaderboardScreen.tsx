import { useState } from "react";
import type { InstitutionRanking, User } from "../types";
import { ratingGrade } from "../data/rating";
import Brand from "./Brand";
import { Panel, PromptButton } from "./Panel";


export default function LeaderboardScreen({ users, institutions, onBack }: { users: User[]; institutions: InstitutionRanking[]; onBack: () => void }) {
  const [tab, setTab] = useState<"players" | "institutions">("players");

  return (
    <main className="screen leaderboard-screen">
      <div className="page-topbar">
        <Brand compact />
        <PromptButton onClick={onBack}>retour accueil</PromptButton>
      </div>
      <div className="page-title-block">
        <h1>Classement</h1>
      </div>

      <div className="ranking-switch" role="tablist" aria-label="Type de classement">
        <button className={tab === "players" ? "is-active" : ""} onClick={() => setTab("players")}>joueurs</button>
        <button className={tab === "institutions" ? "is-active" : ""} onClick={() => setTab("institutions")}>établissements</button>
      </div>

      {tab === "players" ? (
        <Panel title="JOUEURS">
          <div className="leaderboard-table">
            <div className="leaderboard-head"><span>#</span><span>joueur</span><span>grade</span><span>ELO</span><span>V/D</span><span>série</span></div>
            {users.map((u, i) => (
              <div className="leaderboard-row" key={u.id}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <strong>{u.username}</strong>
                <span>{ratingGrade(u.totalLp)}</span>
                <span className="neon-number">{u.totalLp}</span>
                <span>{u.gamesWon}/{u.gamesPlayed}</span>
                <span>×{u.streak}</span>
              </div>
            ))}
            {users.length === 0 && <div className="empty-state">aucune donnée pour l'instant</div>}
          </div>
        </Panel>
      ) : (
        <Panel title="ÉTABLISSEMENTS">
          <div className="institution-table">
            <div className="institution-head"><span>#</span><span>établissement</span><span>score</span><span>joueurs</span><span>ELO moyen</span><span>victoires</span></div>
            {institutions.map((entry, i) => (
              <div className="institution-row" key={`${entry.institution}-${i}`}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <strong>{entry.institution}</strong>
                <span className="neon-number">{entry.score}</span>
                <span>{entry.players}</span>
                <span>{entry.averageLp}</span>
                <span>{entry.wins}</span>
              </div>
            ))}
            {institutions.length === 0 && <div className="empty-state">aucun établissement classé pour l'instant</div>}
          </div>
          <div className="ranking-note">Le score utilise les cinq meilleurs ELO parmi les joueurs ayant terminé leurs 10 parties de calibration.</div>
        </Panel>
      )}
    </main>
  );
}
