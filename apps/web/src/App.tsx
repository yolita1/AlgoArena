import { useEffect, useRef, useState } from "react";
import { DEMO_MODE, getInstitutionLeaderboard, getLeaderboard, getProblems, logoutRequest, me, report } from "./api";
import { DEMO_PROBLEMS } from "./data/demoProblems";
import { connectSocket, disconnectSocket } from "./socket";
import type { ChatMessage, GameEndPayload, GameMode, GameStartPayload, InstitutionRanking, Language, LevelFilter, LobbyState, Player, ProblemSummary, RunResult, SubmitResult, User } from "./types";
import HomeScreen from "./components/HomeScreen";
import LibraryScreen from "./components/LibraryScreen";
import LeaderboardScreen from "./components/LeaderboardScreen";
import ProfileScreen from "./components/ProfileScreen";
import AuthModal from "./components/AuthModal";
import RoomModal from "./components/RoomModal";
import LobbyScreen from "./components/LobbyScreen";
import GameScreen from "./components/GameScreen";
import PodiumScreen from "./components/PodiumScreen";
import StatusBar from "./components/StatusBar";

const DEMO_USERS: User[] = [
  { id: "d1", username: "vector_17", email: "", totalLp: 3820, weeklyLp: 610, peakLp: 4012, ratingGames: 88, gamesPlayed: 88, gamesWon: 51, streak: 4, level: "post_bac", institution: "Lycée Thiers" },
  { id: "d2", username: "ocamliste", email: "", totalLp: 3190, weeklyLp: 420, peakLp: 3308, ratingGames: 73, gamesPlayed: 73, gamesWon: 39, streak: 2, level: "post_bac", institution: "Lycée Thiers" },
  { id: "d3", username: "lambda_x", email: "", totalLp: 2710, weeklyLp: 350, peakLp: 2815, ratingGames: 64, gamesPlayed: 64, gamesWon: 31, streak: 1, level: "post_bac", institution: "Sorbonne Université" },
  { id: "d4", username: "pythagore.exe", email: "", totalLp: 1680, weeklyLp: 220, peakLp: 1734, ratingGames: 51, gamesPlayed: 51, gamesWon: 22, streak: 0, level: "pre_bac", institution: "Lycée Louis-le-Grand" }
];

const DEMO_INSTITUTIONS: InstitutionRanking[] = [
  { institution: "Lycée Thiers", score: 7010, players: 2, averageLp: 3505, wins: 90 },
  { institution: "Sorbonne Université", score: 2710, players: 1, averageLp: 2710, wins: 31 },
  { institution: "Lycée Louis-le-Grand", score: 1680, players: 1, averageLp: 1680, wins: 22 }
];

type Screen = "home" | "library" | "leaderboard" | "profile" | "lobby" | "game" | "podium";

function createGuestUsername() {
  return `anonyme${Math.floor(10 + Math.random() * 90)}`;
}

function initialGuestUsername() {
  const existing = localStorage.getItem("adc_guest_username")?.trim();
  if (existing) return existing.slice(0, 18);

  const generated = createGuestUsername();
  localStorage.setItem("adc_guest_username", generated);

  // Ancienne version : adc_username pouvait contenir le pseudo d'un compte connecté.
  localStorage.removeItem("adc_username");
  return generated;
}

function durationFor(mode: GameMode) {
  if (mode === "panic") return 30;
  if (mode === "hyper_rush" || mode === "duel_streak") return 180;
  if (mode === "sudden_death") return 300;
  return 840;
}

function roundsFor(mode: GameMode) {
  if (mode === "best_of_5") return 5;
  if (mode === "hyper_rush" || mode === "duel_streak") return 3;
  return 1;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<GameMode>((localStorage.getItem("adc_mode") as GameMode) || "normal");
  const [level, setLevel] = useState<LevelFilter>((localStorage.getItem("adc_level") as LevelFilter) || "post_bac");
  const [username, setUsernameState] = useState(initialGuestUsername);
  const [user, setUser] = useState<User | null>(null);
  const [problems, setProblems] = useState<ProblemSummary[]>(DEMO_MODE ? DEMO_PROBLEMS : []);
  const [leaderboard, setLeaderboard] = useState<User[]>(DEMO_MODE ? DEMO_USERS : []);
  const [institutionLeaderboard, setInstitutionLeaderboard] = useState<InstitutionRanking[]>(DEMO_MODE ? DEMO_INSTITUTIONS : []);
  const [authOpen, setAuthOpen] = useState(false);
  const [roomOpen, setRoomOpen] = useState(false);
  const [connection, setConnection] = useState<"offline" | "online" | "connecting">(DEMO_MODE ? "offline" : "connecting");
  const [lobby, setLobby] = useState<LobbyState | null>(null);
  const [game, setGame] = useState<GameStartPayload | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [selfId, setSelfId] = useState<string | undefined>(DEMO_MODE ? "demo-self" : undefined);
  const [result, setResult] = useState<GameEndPayload | null>(null);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [busy, setBusy] = useState<"run" | "submit" | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const forcedProblem = useRef<string | null>(null);
  const lastMode = useRef<GameMode>(mode);
  const lastLevel = useRef<LevelFilter>(level);

  function setUsername(value: string) {
    const next = value.slice(0, 18);
    setUsernameState(next);
    if (!user) localStorage.setItem("adc_guest_username", next);
  }

  useEffect(() => {
    localStorage.setItem("adc_mode", mode);
    localStorage.setItem("adc_level", level);
  }, [mode, level]);

  useEffect(() => {
    if (DEMO_MODE) return;
    getProblems().then(setProblems).catch(() => setProblems(DEMO_PROBLEMS));
    getLeaderboard().then(setLeaderboard).catch(() => {});
    getInstitutionLeaderboard().then(setInstitutionLeaderboard).catch(() => {});
    me().then((u) => {
      setUser(u);
      setUsernameState(u.username);
    }).catch(() => {
      setUser(null);
      const guest = localStorage.getItem("adc_guest_username")?.trim() || createGuestUsername();
      localStorage.setItem("adc_guest_username", guest);
      setUsernameState(guest);
    });

    const socket = connectSocket();
    if (!socket) return;
    setConnection(socket.connected ? "online" : "connecting");

    const onConnect = () => { setConnection("online"); setSelfId(socket.id); };
    const onDisconnect = () => setConnection("offline");
    const onLobby = (payload: LobbyState) => { setLobby(payload); setPlayers(payload.players); setScreen("lobby"); };
    const onStart = (payload: GameStartPayload) => { setGame(payload); setPlayers(payload.players); setRunResult(null); setSubmitResult(null); setChatMessages([]); setBusy(null); setScreen("game"); };
    const onPlayers = (payload: { players: Player[] }) => setPlayers(payload.players);
    const onRun = (payload: RunResult) => { setRunResult(payload); setBusy(null); };
    const onSubmit = (payload: SubmitResult) => { setSubmitResult(payload); setBusy(null); };
    const onEnd = (payload: GameEndPayload) => {
      setPlayers(payload.players);
      setResult(payload);
      setBusy(null);
      if (payload.modeOver) {
        setScreen("podium");
        window.setTimeout(() => me().then(setUser).catch(() => {}), 350);
      }
    };
    const onError = (payload: { message: string }) => { setBusy(null); window.alert(payload.message); };
    const onChat = (payload: ChatMessage) => setChatMessages((messages) => [...messages.slice(-99), payload]);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("lobby_update", onLobby);
    socket.on("game_start", onStart);
    socket.on("player_update", onPlayers);
    socket.on("run_result", onRun);
    socket.on("submit_result", onSubmit);
    socket.on("game_end", onEnd);
    socket.on("error", onError);
    socket.on("chat_message", onChat);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("lobby_update", onLobby);
      socket.off("game_start", onStart);
      socket.off("player_update", onPlayers);
      socket.off("run_result", onRun);
      socket.off("submit_result", onSubmit);
      socket.off("game_end", onEnd);
      socket.off("error", onError);
      socket.off("chat_message", onChat);
      disconnectSocket();
    };
  }, []);

  function pickDemoProblem(activeLevel: LevelFilter = level) {
    if (forcedProblem.current) return DEMO_PROBLEMS.find((p) => p.id === forcedProblem.current) || DEMO_PROBLEMS[0];
    const eligible = DEMO_PROBLEMS.filter((p) => activeLevel === "all" || p.difficulty === activeLevel);
    return eligible[Math.floor(Math.random() * eligible.length)] || DEMO_PROBLEMS[0];
  }

  function startDemoLobby(privateRoom = false, modeOverride: GameMode = mode, levelOverride: LevelFilter = level) {
    lastMode.current = modeOverride;
    lastLevel.current = levelOverride;
    const roomId = privateRoom ? "X7K2Q" : "AUTO1";
    const playerList: Player[] = [{ id: "demo-self", name: username || "anonyme", ready: false, launchRequested: false, score: 0 }];
    const next: LobbyState = {
      roomId,
      mode: modeOverride,
      levelFilter: levelOverride,
      players: playerList,
      state: "lobby",
      privateRoom,
      hostPlayerId: privateRoom ? "demo-self" : undefined,
      matchmakingEndsAt: privateRoom ? undefined : Date.now() + 60_000,
      botsFilled: false
    };
    setLobby(next); setPlayers(playerList); setScreen("lobby");
  }

  function quickMatch() {
    forcedProblem.current = null;
    if (DEMO_MODE) return startDemoLobby(false);
    lastMode.current = mode; lastLevel.current = level;
    connectSocket()?.emit("join_lobby", { playerName: username, mode, levelFilter: level });
  }

  function createPrivate() {
    forcedProblem.current = null;
    if (DEMO_MODE) return startDemoLobby(true);
    lastMode.current = mode; lastLevel.current = level;
    connectSocket()?.emit("create_room", { playerName: username, mode, levelFilter: level });
  }

  function joinRoom(code: string) {
    setRoomOpen(false);
    if (DEMO_MODE) return startDemoLobby(true);
    connectSocket()?.emit("join_lobby", { playerName: username, roomCode: code });
  }

  function practice(id: string) {
    forcedProblem.current = id;
    lastMode.current = "normal";
    lastLevel.current = level;
    if (DEMO_MODE) {
      setMode("normal");
      startDemoLobby(false, "normal", level);
      return;
    }
    connectSocket()?.emit("join_lobby", { playerName: username, mode: "normal", levelFilter: level, forcedProblemId: id, soloMode: true });
  }

  function ready() {
    if (!lobby) return;
    if (!DEMO_MODE) return void connectSocket()?.emit("player_ready", {});
    const nextPlayers = lobby.players.map((p) => p.id === "demo-self" ? { ...p, ready: true } : p);
    setLobby({ ...lobby, players: nextPlayers });
    setPlayers(nextPlayers);
  }

  function launchNow() {
    if (!lobby) return;
    if (!DEMO_MODE) return void connectSocket()?.emit("launch_now", {});

    const humans = lobby.players.filter((p) => !p.isBot);
    const self = humans.find((p) => p.id === "demo-self");
    if (!lobby.privateRoom && !self?.ready) return;

    const votedHumans = lobby.privateRoom
      ? humans.map((p) => ({ ...p, ready: true, launchRequested: true }))
      : humans.map((p) => p.id === "demo-self" ? { ...p, launchRequested: true } : p);
    const unanimous = lobby.privateRoom || votedHumans.every((p) => p.ready && p.launchRequested);
    if (!unanimous) {
      setLobby({ ...lobby, players: votedHumans });
      setPlayers(votedHumans);
      return;
    }

    const minPlayers = lobby.mode === "team_2v2" || lobby.mode === "battle_royale" ? 4 : 2;
    const targetPlayers = lobby.privateRoom ? Math.max(minPlayers, votedHumans.length) : (lobby.mode === "battle_royale" ? 10 : lobby.mode === "team_2v2" ? 4 : 2);
    const nextPlayers = [...votedHumans];
    let botIndex = 1;
    while (nextPlayers.length < targetPlayers) {
      nextPlayers.push({ id: `demo-bot-${botIndex}`, name: `bot_${botIndex}`, ready: true, isBot: true, score: 0 });
      botIndex += 1;
    }
    setLobby({ ...lobby, players: nextPlayers, state: "countdown", countdown: 1, botsFilled: nextPlayers.some((p) => p.isBot) });
    setPlayers(nextPlayers);

    window.setTimeout(() => {
      const problem = pickDemoProblem(lobby.levelFilter);
      const activeMode = lobby.mode;
      const payload: GameStartPayload = { problem, players: nextPlayers, startTime: Date.now(), durationSeconds: durationFor(activeMode), mode: activeMode, round: 1, totalRounds: roundsFor(activeMode) };
      setGame(payload); setScreen("game"); setRunResult(null); setSubmitResult(null); setChatMessages([]);
    }, 700);
  }

  function runCode(code: string, language: Language) {
    setBusy("run");
    setSubmitResult(null);
    if (!DEMO_MODE) return void connectSocket()?.emit("run_tests", { code, language });
    window.setTimeout(() => {
      const result: RunResult = {
        results: [{ i: 0, passed: code.trim().length > 35, stdout: code.trim().length > 35 ? game?.problem.exampleOutput || "OK" : "", stderr: code.trim().length > 35 ? "" : "mode vitrine : exécution réelle indisponible", timedOut: false }],
        totalTests: 1,
        passedTests: code.trim().length > 35 ? 1 : 0,
        timeMs: 17
      };
      setRunResult(result); setBusy(null);
    }, 450);
  }

  function submitCode(code: string, language: Language) {
    setBusy("submit");
    if (!DEMO_MODE) return void connectSocket()?.emit("submit_code", { code, language });
    window.setTimeout(() => {
      const passed = code.trim().length > 70;
      const payload: SubmitResult = { results: [{ i: 0, passed, stdout: passed ? game?.problem.exampleOutput || "OK" : "", stderr: passed ? "" : "le mode vitrine ne lance pas les conteneurs du juge", timedOut: false }], totalTests: 1, passedTests: passed ? 1 : 0, timeMs: 31, passed, rank: passed ? 1 : undefined, complexity: "démo" };
      setSubmitResult(payload); setBusy(null);
      if (passed) {
        const updated = players.map((p) => p.id === "demo-self" ? { ...p, solved: true, rank: 1, score: 1 } : p.id === "demo-bot" ? { ...p, solved: true, rank: 2 } : p);
        setPlayers(updated);
        window.setTimeout(() => {
          const end: GameEndPayload = { players: updated, codes: { "demo-self": { code, language } }, round: 1, totalRounds: game?.totalRounds || 1, modeOver: true, rated: false };
          setResult(end); setScreen("podium");
        }, 800);
      }
    }, 700);
  }

  function sendChat(message: string) {
    if (!message.trim()) return;
    if (DEMO_MODE) {
      setChatMessages((messages) => [...messages, { id: `demo-${Date.now()}`, socketId: "demo-self", name: username, text: message.trim().slice(0, 280), timestamp: Date.now() }]);
      return;
    }
    connectSocket()?.emit("chat_message", { text: message });
  }

  function leaveGame() {
    if (!DEMO_MODE) connectSocket()?.emit(screen === "lobby" ? "leave_room" : "quit_game", {});
    setLobby(null); setGame(null); setResult(null); setScreen("home");
  }

  function replay() {
    setMode(lastMode.current); setLevel(lastLevel.current); forcedProblem.current = null;
    if (DEMO_MODE) return startDemoLobby(false, lastMode.current, lastLevel.current);
    connectSocket()?.emit("join_lobby", { playerName: username, mode: lastMode.current, levelFilter: lastLevel.current });
  }


  async function reportCurrent() {
    if (!game) return;
    const target = window.prompt("Que veux-tu signaler ? Tape joueur ou problème.", "problème")?.trim().toLowerCase();
    if (!target) return;
    const type = target.startsWith("j") ? "player" : "problem";
    const humanNames = players.filter((player) => !player.isBot && player.id !== selfId).map((player) => player.name);
    const reportedPlayer = type === "player"
      ? window.prompt(`Quel joueur ? ${humanNames.length ? `(${humanNames.join(", ")})` : ""}`, humanNames[0] || "")?.trim()
      : undefined;
    if (type === "player" && !reportedPlayer) return;
    const message = window.prompt(type === "player" ? "Décris le comportement à signaler :" : "Décris le problème dans l'exercice :");
    if (!message?.trim()) return;
    if (DEMO_MODE) {
      window.alert("Signalement simulé en mode vitrine. La version complète l'enregistre côté serveur.");
      return;
    }
    try {
      const context = type === "player"
        ? `problem:${game.problem.id}; reported:${reportedPlayer}`
        : `problem:${game.problem.id}`;
      await report(type, message.trim(), context);
      window.alert("Signalement envoyé. Merci.");
    } catch (e: any) {
      window.alert(e.message || "Impossible d'envoyer le signalement.");
    }
  }

  async function openLeaderboard() {
    if (!DEMO_MODE) {
      getLeaderboard().then(setLeaderboard).catch(() => {});
      getInstitutionLeaderboard().then(setInstitutionLeaderboard).catch(() => {});
    }
    setScreen("leaderboard");
  }

  async function logout() {
    if (!DEMO_MODE) await logoutRequest().catch(() => {});

    const guest = createGuestUsername();
    localStorage.setItem("adc_guest_username", guest);
    localStorage.removeItem("adc_username");

    setUser(null);
    setUsernameState(guest);
    setLobby(null);
    setGame(null);
    setResult(null);
    setPlayers([]);
    setChatMessages([]);
    setRunResult(null);
    setSubmitResult(null);
    setScreen("home");

    disconnectSocket();
    connectSocket();
  }

  return (
    <div className="app-frame">
      <div className="crt-overlay" aria-hidden="true" />
      {screen === "home" && <HomeScreen mode={mode} level={level} username={username} user={user} onMode={setMode} onLevel={setLevel} onUsername={setUsername} onQuick={quickMatch} onPrivate={createPrivate} onJoin={() => setRoomOpen(true)} onLibrary={() => setScreen("library")} onLeaderboard={openLeaderboard} onAuth={() => DEMO_MODE ? window.alert("L'authentification nécessite le backend. Sur GitHub Pages, la version est volontairement en mode vitrine.") : setAuthOpen(true)} onProfile={() => setScreen("profile")} />}
      {screen === "library" && <LibraryScreen problems={problems.length ? problems : DEMO_PROBLEMS} user={user} onBack={() => setScreen("home")} onPractice={practice} onAuth={() => DEMO_MODE ? window.alert("La proposition de problèmes nécessite la version complète.") : setAuthOpen(true)} />}
      {screen === "leaderboard" && <LeaderboardScreen users={leaderboard} institutions={institutionLeaderboard} onBack={() => setScreen("home")} />}
      {screen === "profile" && user && <ProfileScreen user={user} onBack={() => setScreen("home")} onLogout={logout} onUserUpdate={(updated) => { setUser(updated); setUsernameState(updated.username); }} />}
      {screen === "lobby" && lobby && <LobbyScreen lobby={lobby} selfId={selfId} onReady={ready} onLaunchNow={launchNow} onLeave={leaveGame} />}
      {screen === "game" && game && <GameScreen game={game} players={players} selfId={selfId} chatMessages={chatMessages} onChat={sendChat} onRun={runCode} onSubmit={submitCode} onQuit={leaveGame} onReport={reportCurrent} runResult={runResult} submitResult={submitResult} busy={busy} />}
      {screen === "podium" && result && <PodiumScreen result={result} selfId={selfId} onReplay={replay} onHome={() => setScreen("home")} />}

      {screen !== "game" && <StatusBar user={user} connection={connection} />}
      {authOpen && !DEMO_MODE && <AuthModal onClose={() => setAuthOpen(false)} onAuth={(u) => {
        setUser(u);
        setUsernameState(u.username);
        localStorage.removeItem("adc_username");
        disconnectSocket();
        connectSocket();
      }} />}
      {roomOpen && <RoomModal onClose={() => setRoomOpen(false)} onJoin={joinRoom} />}
    </div>
  );
}
