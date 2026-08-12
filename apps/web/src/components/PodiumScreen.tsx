import { useMemo, useState } from "react";
import type { GameEndPayload } from "../types";
import Brand from "./Brand";
import { Panel, PromptButton } from "./Panel";

const languageLabel: Record<string, string> = {
  python: "PYTHON",
  c: "C",
  ocaml: "OCAML"
};

export default function PodiumScreen({ result, selfId, onReplay, onHome }: { result: GameEndPayload; selfId?: string; onReplay: () => void; onHome: () => void }) {
  const ordered = useMemo(() => [...result.players].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999)), [result.players]);
  const winner = ordered[0];
  const availableCodes = ordered.filter((player) => result.codes[player.id]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <main className="screen podium-screen">
      <div className="page-topbar"><Brand compact /></div>

      <div className="winner-banner winner-banner--large" aria-hidden="true">
        <span className="winner-banner-glow" />
        <span className="winner-banner-crown">✦</span>
        <span className="winner-banner-ripple winner-banner-ripple--one" />
        <span className="winner-banner-ripple winner-banner-ripple--two" />
      </div>

      <div className="page-title-block centered">
        <h1>{winner ? `${winner.name} en tête` : "Résultats"}</h1>
        <p>manche {result.round}/{result.totalRounds}</p>
      </div>

      <div className="podium-layout podium-layout--stacked">
        <Panel title="CLASSEMENT" className="podium-ranking-panel">
          <div className="podium-list">
            {ordered.map((player, index) => (
              <div key={player.id} className={`podium-row ${player.id === selfId ? "is-self" : ""} rank-${index + 1}`}>
                <span className="podium-rank">{String(index + 1).padStart(2, "0")}</span>
                <strong>{player.name}{player.isBot ? " [BOT]" : ""}</strong>
                <span>{player.solved ? "solution validée" : "non résolu"}</span>
                <span>{player.score ?? 0} pt</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="RÉPONSES" className="podium-code-panel">
          {availableCodes.length ? (
            <div className="answer-accordion-list">
              {availableCodes.map((player) => {
                const answer = result.codes[player.id];
                const expanded = expandedId === player.id;
                return (
                  <div className={`answer-accordion ${expanded ? "is-open" : ""}`} key={player.id}>
                    <button className="answer-toggle" type="button" onClick={() => setExpandedId(expanded ? null : player.id)}>
                      <span className="answer-rank">#{player.rank ?? "-"}</span>
                      <strong>{player.isBot ? `${player.name} correction` : player.name}</strong>
                      <span className="answer-language">{languageLabel[answer.language] || answer.language.toUpperCase()}</span>
                      <span className="answer-toggle-label">{expanded ? "masquer" : "voir la réponse"}</span>
                    </button>
                    {expanded && (
                      <div className="answer-body">
                        <pre className="code-reveal-pre"><code>{answer.code}</code></pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">aucune réponse enregistrée.</div>
          )}
        </Panel>
      </div>

      <div className="podium-actions">
        <button className="launch-button" onClick={onReplay}><strong>REJOUER</strong></button>
        <PromptButton onClick={onHome}>retour accueil</PromptButton>
      </div>
    </main>
  );
}
