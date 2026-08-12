import Editor from "@monaco-editor/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { categoryLabel, levelLabel, MODE_CARDS } from "../data/modes";
import type { ChatMessage, GameStartPayload, Language, Player, RunResult, SubmitResult } from "../types";
import Brand from "./Brand";
import { PromptButton } from "./Panel";

function languageToMonaco(lang: Language) {
  if (lang === "c") return "c";
  if (lang === "ocaml") return "ocaml";
  return "python";
}

const starters: Record<Language, string> = {
  python: "# Lis l'entrée standard et affiche la réponse.\n\ndef main():\n    pass\n\nif __name__ == '__main__':\n    main()\n",
  c: "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n",
  ocaml: "(* Lis stdin puis affiche la réponse. *)\nlet () =\n  ()\n"
};

export default function GameScreen({ game, players, selfId, chatMessages, onChat, onRun, onSubmit, onQuit, onReport, runResult, submitResult, busy }: {
  game: GameStartPayload;
  players: Player[];
  selfId?: string;
  chatMessages: ChatMessage[];
  onChat: (message: string) => void;
  onRun: (code: string, language: Language) => void;
  onSubmit: (code: string, language: Language) => void;
  onQuit: () => void;
  onReport: () => void;
  runResult: RunResult | null;
  submitResult: SubmitResult | null;
  busy: "run" | "submit" | null;
}) {
  const available: Language[] = game.problem.difficulty === "bac_nsi" ? ["python"] : ["python", "c", "ocaml"];
  const [language, setLanguage] = useState<Language>(available[0]);
  const initial = useMemo(() => game.problem.buggyCode?.[language] || game.problem.starterCode?.[language] || starters[language], [game.problem, language]);
  const [code, setCode] = useState(initial);
  const [now, setNow] = useState(Date.now());
  const [tab, setTab] = useState<"tests" | "players">("tests");
  const [leftPane, setLeftPane] = useState(34);
  const [dragging, setDragging] = useState(false);
  const [chatWidth, setChatWidth] = useState(250);
  const [chatDragging, setChatDragging] = useState(false);
  const [chatText, setChatText] = useState("");
  const gridRef = useRef<HTMLDivElement | null>(null);
  const editorChatRef = useRef<HTMLDivElement | null>(null);
  const chatRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCode(game.problem.buggyCode?.[language] || game.problem.starterCode?.[language] || starters[language]);
  }, [language, game.problem]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight });
  }, [chatMessages]);

  useEffect(() => {
    if (!dragging) return;
    const move = (event: MouseEvent) => {
      const grid = gridRef.current;
      if (!grid) return;
      const rect = grid.getBoundingClientRect();
      const ratio = ((event.clientX - rect.left) / rect.width) * 100;
      setLeftPane(Math.min(63, Math.max(24, Number(ratio.toFixed(1)))));
    };
    const stop = () => setDragging(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", stop);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [dragging]);

  useEffect(() => {
    if (!chatDragging) return;
    const move = (event: MouseEvent) => {
      const area = editorChatRef.current;
      if (!area) return;
      const rect = area.getBoundingClientRect();
      const next = rect.right - event.clientX;
      setChatWidth(Math.min(460, Math.max(180, Math.round(next))));
    };
    const stop = () => setChatDragging(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", stop);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [chatDragging]);

  function sendChat(event: React.FormEvent) {
    event.preventDefault();
    const text = chatText.trim();
    if (!text) return;
    onChat(text);
    setChatText("");
  }

  const remaining = Math.max(0, game.durationSeconds - Math.floor((now - game.startTime) / 1000));
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const mode = MODE_CARDS.find((entry) => entry.id === game.mode)?.name ?? game.mode;

  return (
    <main className="game-shell">
      <header className="game-header">
        <div className="game-header-brand"><Brand compact /></div>
        <div className="game-header-center">
          <span>{mode}</span>
          <span>MANCHE {game.round}/{game.totalRounds}</span>
          <span>{players.filter((player) => !player.isBot).length} JOUEUR{players.filter((player) => !player.isBot).length > 1 ? "S" : ""}</span>
        </div>
        <div className={`game-timer-frame ${remaining <= 30 ? "is-critical" : ""}`}>
          <div className={`game-timer ${remaining <= 30 ? "is-critical" : ""}`}>{mm}:{ss}</div>
        </div>
      </header>

      <div ref={gridRef} className={`game-grid ${dragging ? "is-dragging" : ""}`} style={{ gridTemplateColumns: `minmax(300px, ${leftPane}%) 12px minmax(520px, 1fr)` }}>
        <section className="game-problem">
          <div className="pane-head"><span>PROBLÈME</span></div>
          <div className="problem-scroll">
            <div className="problem-kicker">{categoryLabel(game.problem.category)}  {levelLabel(game.problem.difficulty)}</div>
            <h1>{game.problem.title}</h1>
            <p className="problem-description">{game.problem.description}</p>
            <div className="game-spec"><span>ENTRÉE</span><p>{game.problem.inputSpec}</p></div>
            <div className="game-spec"><span>SORTIE</span><p>{game.problem.outputSpec}</p></div>
            <div className="game-spec"><span>CONTRAINTES</span><p>{game.problem.constraints}</p></div>
            <div className="example-grid compact-examples">
              <pre><span>entrée</span>{game.problem.exampleInput}</pre>
              <pre><span>sortie</span>{game.problem.exampleOutput}</pre>
            </div>
          </div>
        </section>

        <div
          className="game-divider"
          role="separator"
          aria-orientation="vertical"
          aria-label="Ajuster la largeur des panneaux"
          tabIndex={0}
          onMouseDown={() => setDragging(true)}
          onDoubleClick={() => setLeftPane(34)}
        />

        <section className="game-editor">
          <div className="pane-head editor-head">
            <span>ÉDITEUR</span>
            <div className="language-tabs">
              {available.map((entry) => <button key={entry} className={language === entry ? "is-active" : ""} onClick={() => setLanguage(entry)}>{entry.toUpperCase()}</button>)}
            </div>
          </div>
          <div ref={editorChatRef} className={`editor-and-chat ${chatDragging ? "is-chat-dragging" : ""}`} style={{ gridTemplateColumns: `minmax(360px, 1fr) 10px ${chatWidth}px` }}>
            <div className="editor-wrap">
              <Editor
                height="100%"
                language={languageToMonaco(language)}
                value={code}
                onChange={(value) => setCode(value ?? "")}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 15,
                  fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
                  lineNumbersMinChars: 3,
                  renderLineHighlight: "line",
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  padding: { top: 14 },
                  automaticLayout: true,
                  bracketPairColorization: { enabled: false },
                  overviewRulerBorder: false,
                  hideCursorInOverviewRuler: true
                }}
              />
            </div>
            <div
              className="chat-divider"
              role="separator"
              aria-orientation="vertical"
              aria-label="Ajuster la largeur du chat"
              tabIndex={0}
              onMouseDown={() => setChatDragging(true)}
              onDoubleClick={() => setChatWidth(250)}
            />
            <aside className="game-chat" aria-label="Chat de la partie">
              <div className="game-chat-head">
                <span>CHAT</span>
                <small>{players.filter((player) => !player.isBot).length} en ligne</small>
              </div>
              <div className="chat-presence">
                {players.filter((player) => !player.isBot).map((player) => <span key={player.id} className={player.id === selfId ? "is-self" : ""}>{player.name}</span>)}
              </div>
              <div className="chat-messages" ref={chatRef}>
                {chatMessages.map((message) => (
                  <div key={message.id} className={`chat-message ${message.socketId === selfId ? "is-self" : ""}`}>
                    <strong>{message.name}</strong><p>{message.text}</p>
                  </div>
                ))}
                {!chatMessages.length && <div className="chat-empty">aucun message</div>}
              </div>
              <form className="chat-form" onSubmit={sendChat}>
                <input value={chatText} onChange={(event) => setChatText(event.target.value)} maxLength={280} placeholder="message..." autoComplete="off" />
                <button type="submit" disabled={!chatText.trim()}>›</button>
              </form>
            </aside>
          </div>
        </section>

        <section className="game-bottom">
          <div className="bottom-tabs">
            <button className={tab === "tests" ? "is-active" : ""} onClick={() => setTab("tests")}>TESTS</button>
            <button className={tab === "players" ? "is-active" : ""} onClick={() => setTab("players")}>JOUEURS</button>
          </div>
          <div className="bottom-content">
            {tab === "tests" ? (
              <div className="tests-view">
                {!runResult && !submitResult && <div className="console-muted">› aucun test exécuté</div>}
                {runResult && <div className="test-summary"><strong>{runResult.passedTests}/{runResult.totalTests}</strong> tests visibles  {runResult.timeMs} ms</div>}
                {submitResult && <div className={`submit-summary ${submitResult.passed ? "is-ok" : "is-fail"}`}><strong>{submitResult.passed ? "ACCEPTÉ" : "REFUSÉ"}</strong><span>{submitResult.passedTests}/{submitResult.totalTests} tests  {submitResult.timeMs} ms {submitResult.complexity ? ` ${submitResult.complexity}` : ""}</span></div>}
                {(submitResult?.results ?? runResult?.results ?? []).slice(0, 6).map((result) => (
                  <div className={`test-line ${result.passed ? "is-ok" : "is-fail"}`} key={result.i}>
                    <span>#{result.i + 1}</span><span>{result.passed ? "OK" : result.timedOut ? "TLE" : "ÉCHEC"}</span><code>{(result.stdout || result.stderr || "aucune sortie").slice(0, 150)}</code>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mini-players">
                {players.map((player) => (
                  <div key={player.id} className={player.id === selfId ? "is-self" : ""}>
                    <span>{player.rank ? `#${player.rank}` : "--"}</span>
                    <strong>{player.name}{player.isBot ? " [BOT]" : ""}</strong>
                    <span>{player.solved ? "VALIDÉ" : "EN COURS"}</span>
                    <span>{player.score ?? 0} pt</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="game-actions">
            <div className="game-actions-left">
              <PromptButton onClick={onReport}>signaler</PromptButton>
              <PromptButton danger onClick={onQuit}>quitter</PromptButton>
            </div>
            <div className="game-actions-center">
              <button className="test-button" disabled={!!busy || !!submitResult?.passed} onClick={() => onRun(code, language)}>
                {busy === "run" ? "EXÉCUTION..." : "TESTER"}
              </button>
            </div>
            <div className="game-actions-right">
              <button className="submit-button submit-button--major" disabled={!!busy || !!submitResult?.passed} onClick={() => onSubmit(code, language)}>
                {busy === "submit" ? "JUGEMENT..." : "SOUMETTRE"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
