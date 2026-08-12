import { useEffect, useState } from "react";
import type { LobbyState } from "../types";
import { Panel, PromptButton } from "./Panel";
import { levelLabel, MODE_CARDS } from "../data/modes";

export default function LobbyScreen({ lobby, selfId, onReady, onLaunchNow, onLeave }: {
  lobby: LobbyState;
  selfId?: string;
  onReady: () => void;
  onLaunchNow: () => void;
  onLeave: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  const modeName = MODE_CARDS.find((mode) => mode.id === lobby.mode)?.name ?? lobby.mode;
  const self = lobby.players.find((player) => player.id === selfId) ?? lobby.players[0];
  const isHost = !!selfId && lobby.hostPlayerId === selfId;
  const humans = lobby.players.filter((player) => !player.isBot);
  const launchVotes = humans.filter((player) => player.launchRequested).length;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, []);

  const searchSeconds = lobby.matchmakingEndsAt && !lobby.botsFilled
    ? Math.max(0, Math.ceil((lobby.matchmakingEndsAt - now) / 1000))
    : 0;

  return (
    <main className="screen lobby-screen lobby-screen--simple">
      <div className="lobby-title-simple">
        <h1>{lobby.state === "countdown" ? `Départ dans ${lobby.countdown ?? 0}` : "Salon matchmaking"}</h1>
      </div>

      <div className="lobby-layout lobby-layout--simple">
        <Panel title="JOUEURS" className="lobby-players-panel">
          <div className="player-list-vertical">
            {lobby.players.map((player, index) => (
              <div className={`player-line ${player.id === selfId ? "is-self" : ""} ${player.ready ? "is-ready" : ""}`} key={player.id}>
                <span className="player-line-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{player.name}</strong>
                {player.isBot && <span className="player-line-type">BOT</span>}
                {!player.isBot && typeof player.lp === "number" && <span className="player-line-elo">{player.lp} ELO</span>}
                <span className="player-line-state">
                  {player.launchRequested ? "LANCER" : player.ready ? "PRÊT" : "ATTENTE"}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="SALON" className="lobby-room-panel">
          <div className="lobby-info-list">
            <div><span>mode</span><strong>{modeName}</strong></div>
            <div><span>niveau</span><strong>{levelLabel(lobby.levelFilter)}</strong></div>
            <div><span>code</span><strong className="room-code">{lobby.roomId}</strong></div>
            {!lobby.privateRoom && !lobby.botsFilled && lobby.matchmakingEndsAt && <div><span>recherche</span><strong>{searchSeconds}s</strong></div>}
            {!lobby.privateRoom && launchVotes > 0 && <div><span>lancement</span><strong>{launchVotes}/{humans.length}</strong></div>}
            {lobby.privateRoom && <div><span>contrôle</span><strong>{isHost ? "vous êtes l'hôte" : "hôte du salon"}</strong></div>}
          </div>

          <div className="lobby-ready-zone lobby-ready-zone--stacked">
            {!lobby.privateRoom && (
              <>
                <PromptButton active={!self?.ready} disabled={!!self?.ready || lobby.state === "countdown"} onClick={onReady}>
                  {self?.ready ? "prêt" : "je suis prêt"}
                </PromptButton>
                {self?.ready && (
                  <button
                    type="button"
                    className={`lobby-launch-button ${self?.launchRequested ? "is-voted" : ""}`}
                    disabled={!!self?.launchRequested || lobby.state === "countdown"}
                    onClick={onLaunchNow}
                  >
                    {self?.launchRequested ? "lancement demandé" : "lancer maintenant"}
                  </button>
                )}
              </>
            )}

            {lobby.privateRoom && isHost && (
              <button type="button" className="lobby-launch-button lobby-launch-button--host" disabled={lobby.state === "countdown"} onClick={onLaunchNow}>
                lancer la partie
              </button>
            )}

            {lobby.privateRoom && !isHost && (
              <div className="lobby-host-wait">L'hôte lance la partie.</div>
            )}

            <PromptButton danger onClick={onLeave}>quitter</PromptButton>
          </div>
        </Panel>
      </div>

      {lobby.state === "countdown" && <div className="countdown-overlay"><span>{lobby.countdown}</span></div>}
    </main>
  );
}
