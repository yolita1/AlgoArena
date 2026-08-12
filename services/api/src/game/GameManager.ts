import { randomUUID } from "node:crypto";
import type { Server, Socket } from "socket.io";
import { getProblem, publicProblem, randomProblem } from "../problems.js";
import { complexityHint, judge } from "../judge/judge.js";
import { isUserSessionValid, mutateDB, readDB, type DBUser } from "../db/database.js";
import { tokenFromCookieHeader, verifyTokenPayload } from "../auth.js";
import type { GameMode, Language, LevelFilter, Player, Problem } from "../types.js";

type RoomState = "lobby" | "countdown" | "playing" | "finished";
type RateBucket = { startedAt: number; count: number };

type Room = {
  id: string;
  mode: GameMode;
  levelFilter: LevelFilter;
  state: RoomState;
  privateRoom: boolean;
  hostSocketId?: string;
  soloMode: boolean;
  forcedProblemId?: string;
  players: Player[];
  problem?: Problem;
  round: number;
  totalRounds: number;
  durationSeconds: number;
  startTime: number;
  usedProblemIds: string[];
  countdown?: number;
  countdownTimer?: NodeJS.Timeout;
  endTimer?: NodeJS.Timeout;
  botTimers: NodeJS.Timeout[];
  botFillTimer?: NodeJS.Timeout;
  matchmakingStartedAt: number;
  matchmakingEndsAt?: number;
  botsFilled: boolean;
  finishCounter: number;
};

const DEFAULT_MODE: Record<GameMode, { duration: number; rounds: number; maxPlayers: number; reward: number }> = {
  normal: { duration: 14 * 60, rounds: 1, maxPlayers: 2, reward: 100 },
  best_of_5: { duration: 5 * 60, rounds: 5, maxPlayers: 2, reward: 170 },
  panic: { duration: 30, rounds: 1, maxPlayers: 2, reward: 120 },
  buggy_code: { duration: 6 * 60, rounds: 1, maxPlayers: 2, reward: 120 },
  sudden_death: { duration: 5 * 60, rounds: 1, maxPlayers: 2, reward: 150 },
  hyper_rush: { duration: 3 * 60, rounds: 3, maxPlayers: 2, reward: 150 },
  battle_royale: { duration: 7 * 60, rounds: 1, maxPlayers: 10, reward: 200 },
  team_2v2: { duration: 8 * 60, rounds: 1, maxPlayers: 4, reward: 160 },
  king_of_hill: { duration: 6 * 60, rounds: 1, maxPlayers: 2, reward: 140 },
  duel_1v1: { duration: 8 * 60, rounds: 1, maxPlayers: 2, reward: 140 },
  optimization: { duration: 10 * 60, rounds: 1, maxPlayers: 2, reward: 180 },
  duel_streak: { duration: 3 * 60, rounds: 3, maxPlayers: 2, reward: 160 }
};

function envInt(name: string, fallback: number) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
}

const MODE: Record<GameMode, { duration: number; rounds: number; maxPlayers: number; reward: number }> = Object.fromEntries(
  Object.entries(DEFAULT_MODE).map(([mode, cfg]) => [mode, {
    duration: envInt(`ADC_${mode.toUpperCase()}_DURATION_SECONDS`, cfg.duration),
    rounds: envInt(`ADC_${mode.toUpperCase()}_ROUNDS`, cfg.rounds),
    maxPlayers: envInt(`ADC_${mode.toUpperCase()}_MAX_PLAYERS`, cfg.maxPlayers),
    reward: envInt(`ADC_${mode.toUpperCase()}_REWARD`, cfg.reward)
  }])
) as Record<GameMode, { duration: number; rounds: number; maxPlayers: number; reward: number }>;

const MATCHMAKING_BOT_DELAY_MS = envInt("ADC_MATCHMAKING_BOT_DELAY_MS", 60_000);
const rooms = new Map<string, Room>();

function minimumPlayers(mode: GameMode) {
  if (mode === "team_2v2") return 4;
  if (mode === "battle_royale") return 4;
  return 2;
}

function roomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let tries = 0; tries < 100; tries++) {
    let code = "";
    for (let i = 0; i < 5; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!rooms.has(code)) return code;
  }
  return randomUUID().replace(/-/g, "").slice(0, 5).toUpperCase();
}

function playerView(player: Player) {
  return {
    id: player.id,
    name: player.name,
    ready: player.ready,
    isBot: player.isBot,
    solved: player.solved,
    rank: player.rank,
    score: player.score,
    team: player.team,
    lp: player.userId ? player.lp : undefined,
    launchRequested: !player.isBot ? !!player.launchRequested : undefined
  };
}

function averageLp(players: Player[]) {
  const list = players.filter((player) => !!player.userId && typeof player.lp === "number").map((player) => player.lp as number);
  if (!list.length) return undefined;
  return Math.round(list.reduce((sum, value) => sum + value, 0) / list.length);
}

function eloExpected(current: number, opponent: number) {
  return 1 / (1 + Math.pow(10, (opponent - current) / 400));
}

function complexityScore(hint: string) {
  if (hint.includes("O(1)")) return 1;
  if (hint.includes("O(n)") && !hint.includes("log")) return 2;
  if (hint.includes("n log n")) return 3;
  if (hint.includes("n²")) return 4;
  if (hint.includes("n³")) return 5;
  return 6;
}

function cleanName(value: unknown) {
  return String(value || "anonyme").normalize("NFKC").replace(/[<>\n\r]/g, "").trim().slice(0, 18) || "anonyme";
}

function cleanChat(value: unknown) {
  return String(value || "").normalize("NFKC").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/\r/g, "").trim().slice(0, 280);
}

export class GameManager {
  constructor(private io: Server) {}

  attach(socket: Socket) {
    const handshakeToken = typeof socket.handshake.auth?.token === "string" ? socket.handshake.auth.token : undefined;
    const session = verifyTokenPayload(handshakeToken || tokenFromCookieHeader(socket.handshake.headers.cookie));
    socket.data.userId = session?.userId;
    socket.data.sessionVersion = session?.sessionVersion ?? 0;
    socket.data.rateBuckets = new Map<string, RateBucket>();
    void this.disconnectIfBanned(socket);

    socket.on("create_room", async (payload) => {
      if (!await this.ensureAllowed(socket) || !this.consume(socket, "room", 8, 60_000)) return;
      try {
        const mode = this.validMode(payload?.mode);
        const level = this.validLevel(payload?.levelFilter);
        const room = this.createRoom(mode, level, true, false, undefined);
        room.hostSocketId = socket.id;
        await this.joinRoom(socket, room, cleanName(payload?.playerName), level);
        socket.emit("room_created", { roomId: room.id });
      } catch (error: any) {
        socket.emit("error", { message: error.message || "Impossible de créer le salon." });
      }
    });

    socket.on("join_lobby", async (payload) => {
      if (!await this.ensureAllowed(socket) || !this.consume(socket, "room", 12, 60_000)) return;
      try {
        const roomCodeValue = typeof payload?.roomCode === "string" ? payload.roomCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5) : undefined;
        let room: Room | undefined;
        if (roomCodeValue) {
          room = rooms.get(roomCodeValue);
          if (!room) throw new Error("Ce code de salon n'existe plus.");
        } else {
          const mode = this.validMode(payload?.mode);
          const level = this.validLevel(payload?.levelFilter);
          const soloMode = !!payload?.soloMode;
          const forcedProblemId = typeof payload?.forcedProblemId === "string" ? payload.forcedProblemId : undefined;
          if (forcedProblemId && !getProblem(forcedProblemId)) throw new Error("Exercice introuvable.");
          const playerLp = await this.currentUserLp(socket);
          room = !soloMode && !forcedProblemId ? this.findQuickRoom(mode, level, playerLp) : undefined;
          if (!room) room = this.createRoom(mode, level, false, soloMode, forcedProblemId);
        }

        if (room.state !== "lobby") throw new Error("La partie a déjà commencé.");
        if (room.players.filter((player) => !player.isBot).length >= MODE[room.mode].maxPlayers) throw new Error("Le salon est complet.");
        await this.joinRoom(socket, room, cleanName(payload?.playerName), roomCodeValue ? room.levelFilter : this.validLevel(payload?.levelFilter));

        if (room.soloMode) {
          this.fillBots(room, 2);
          const human = room.players.find((player) => player.socketId === socket.id);
          if (human) human.ready = true;
          room.botsFilled = true;
          this.emitLobby(room);
          this.beginCountdown(room, 1);
        } else if (!room.privateRoom) {
          this.scheduleMatchmakingFill(room);
          this.maybeStartPublicRoom(room);
        }
      } catch (error: any) {
        socket.emit("error", { message: error.message || "Impossible de rejoindre la partie." });
      }
    });

    socket.on("player_ready", async () => {
      if (!await this.ensureAllowed(socket) || !this.consume(socket, "ready", 12, 10_000)) return;
      const room = this.roomForSocket(socket);
      if (!room || room.state !== "lobby") return;
      const player = room.players.find((entry) => entry.socketId === socket.id);
      if (!player) return;
      player.ready = true;
      this.emitLobby(room);
      if (!room.privateRoom) this.maybeStartPublicRoom(room);
    });

    socket.on("launch_now", async () => {
      if (!await this.ensureAllowed(socket) || !this.consume(socket, "launch", 8, 10_000)) return;
      const room = this.roomForSocket(socket);
      if (!room || room.state !== "lobby") return;
      const player = room.players.find((entry) => entry.socketId === socket.id && !entry.isBot);
      if (!player) return;

      if (room.privateRoom) {
        if (room.hostSocketId !== socket.id) {
          socket.emit("error", { message: "Seul le créateur du salon peut lancer la partie." });
          return;
        }
        room.players.filter((entry) => !entry.isBot).forEach((entry) => { entry.ready = true; entry.launchRequested = true; });
        this.fillBots(room, Math.max(minimumPlayers(room.mode), room.players.length));
        room.botsFilled = room.players.some((entry) => entry.isBot);
        this.emitLobby(room);
        this.beginCountdown(room, 1);
        return;
      }

      if (!player.ready) {
        socket.emit("error", { message: "Indique d'abord que tu es prêt." });
        return;
      }
      player.launchRequested = true;
      this.emitLobby(room);
      const humans = room.players.filter((entry) => !entry.isBot);
      const unanimous = humans.length > 0 && humans.every((entry) => entry.ready && entry.launchRequested);
      if (!unanimous) return;

      if (room.botFillTimer) clearTimeout(room.botFillTimer);
      room.botFillTimer = undefined;
      this.fillBots(room, MODE[room.mode].maxPlayers);
      room.botsFilled = room.players.some((entry) => entry.isBot);
      this.emitLobby(room);
      this.beginCountdown(room, 1);
    });

    socket.on("run_tests", async (payload) => {
      if (!await this.ensureAllowed(socket) || !this.consume(socket, "run", 18, 60_000)) return;
      const room = this.roomForSocket(socket);
      if (!room?.problem || room.state !== "playing") return;
      try {
        const language = this.validLanguage(payload?.language, room.problem);
        const code = this.validCode(payload?.code);
        const visible = room.problem.tests.filter((test) => !test.hidden);
        const result = await judge(code, language, room.problem, visible);
        socket.emit("run_result", { ...result, passed: undefined });
      } catch (error: any) {
        socket.emit("run_result", { results: [], totalTests: 0, passedTests: 0, timeMs: 0, error: error.message || "Le juge est indisponible." });
      }
    });

    socket.on("submit_code", async (payload) => {
      if (!await this.ensureAllowed(socket) || !this.consume(socket, "submit", 12, 60_000)) return;
      const room = this.roomForSocket(socket);
      if (!room?.problem || room.state !== "playing") return;
      const player = room.players.find((entry) => entry.socketId === socket.id);
      if (!player || player.solved) return;
      if (room.mode === "sudden_death" && player.submittedOnce) {
        socket.emit("submit_result", { results: [], totalTests: room.problem.tests.length, passedTests: 0, timeMs: 0, passed: false, error: "Mort Subite : ta seule soumission a déjà été utilisée." });
        return;
      }

      let language: Language;
      let code: string;
      try {
        language = this.validLanguage(payload?.language, room.problem);
        code = this.validCode(payload?.code);
      } catch (error: any) {
        socket.emit("error", { message: error.message });
        return;
      }

      player.submittedOnce = true;
      player.code = code;
      player.language = language;
      try {
        const result = await judge(code, language, room.problem, room.problem.tests);
        const complexity = room.mode === "optimization" ? complexityHint(code, language) : undefined;
        if (result.passed) {
          player.solved = true;
          player.finishedAt = Date.now();
          player.complexityScore = complexity ? complexityScore(complexity) : undefined;
          if (room.mode !== "optimization") player.rank = ++room.finishCounter;
          player.score += 1;
          if (room.mode === "optimization") this.recomputeOptimizationRanks(room);
        }
        if (!player.isBot) this.releaseBotsWhenHumansDone(room);
        socket.emit("submit_result", { ...result, rank: player.rank, complexity });
        this.io.to(room.id).emit("player_update", { players: room.players.map(playerView) });
        if (this.shouldEndRound(room)) this.endRound(room);
      } catch (error: any) {
        socket.emit("submit_result", { results: [], totalTests: room.problem.tests.length, passedTests: 0, timeMs: 0, passed: false, error: error.message || "Le juge est indisponible." });
      }
    });

    socket.on("chat_message", async (payload) => {
      if (!await this.ensureAllowed(socket) || !this.consume(socket, "chat", 10, 15_000)) return;
      const room = this.roomForSocket(socket);
      const player = room?.players.find((entry) => entry.socketId === socket.id);
      const text = cleanChat(payload?.text);
      if (!room || room.state !== "playing" || !player || player.isBot || !text) return;
      this.io.to(room.id).emit("chat_message", {
        id: randomUUID(),
        socketId: socket.id,
        name: player.name,
        text,
        timestamp: Date.now()
      });
    });

    socket.on("leave_room", () => this.removeSocketFromRoom(socket));
    socket.on("quit_game", () => this.removeSocketFromRoom(socket));
    socket.on("disconnect", () => this.removeSocketFromRoom(socket));
  }

  private consume(socket: Socket, key: string, max: number, windowMs: number) {
    const buckets = socket.data.rateBuckets as Map<string, RateBucket> | undefined;
    if (!buckets) return false;
    const now = Date.now();
    const bucket = buckets.get(key);
    if (!bucket || now - bucket.startedAt >= windowMs) {
      buckets.set(key, { startedAt: now, count: 1 });
      return true;
    }
    if (bucket.count >= max) {
      socket.emit("error", { message: "Trop de requêtes. Réessaie dans quelques secondes." });
      return false;
    }
    bucket.count += 1;
    return true;
  }

  private async disconnectIfBanned(socket: Socket) {
    if (socket.data.userId && !await isUserSessionValid(socket.data.userId, socket.data.sessionVersion || 0)) {
      socket.emit("error", { message: "Session expirée ou compte suspendu." });
      socket.disconnect(true);
    }
  }

  private async ensureAllowed(socket: Socket) {
    if (socket.data.userId && !await isUserSessionValid(socket.data.userId, socket.data.sessionVersion || 0)) {
      socket.emit("error", { message: "Session expirée ou compte suspendu." });
      socket.disconnect(true);
      return false;
    }
    return true;
  }

  private validMode(value: unknown): GameMode {
    return value && typeof value === "string" && value in MODE ? value as GameMode : "normal";
  }

  private validLevel(value: unknown): LevelFilter {
    return ["pre_bac", "post_bac", "bac_nsi", "all"].includes(String(value)) ? value as LevelFilter : "all";
  }

  private validLanguage(value: unknown, problem: Problem): Language {
    const language = String(value) as Language;
    if (!["python", "c", "ocaml"].includes(language)) throw new Error("Langage non pris en charge.");
    if (problem.difficulty === "bac_nsi" && language !== "python") throw new Error("Les exercices Bac NSI se jouent en Python.");
    return language;
  }

  private validCode(value: unknown) {
    const code = String(value || "");
    if (!code.trim()) throw new Error("Le code est vide.");
    if (Buffer.byteLength(code, "utf8") > 100_000) throw new Error("Le code dépasse 100 ko.");
    return code;
  }

  private createRoom(mode: GameMode, levelFilter: LevelFilter, privateRoom: boolean, soloMode: boolean, forcedProblemId?: string): Room {
    const cfg = MODE[mode];
    const now = Date.now();
    const room: Room = {
      id: roomCode(),
      mode,
      levelFilter,
      state: "lobby",
      privateRoom,
      soloMode,
      forcedProblemId,
      players: [],
      round: 1,
      totalRounds: soloMode ? 1 : cfg.rounds,
      durationSeconds: cfg.duration,
      startTime: 0,
      usedProblemIds: [],
      botTimers: [],
      finishCounter: 0,
      matchmakingStartedAt: now,
      matchmakingEndsAt: !privateRoom && !soloMode ? now + MATCHMAKING_BOT_DELAY_MS : undefined,
      botsFilled: false
    };
    rooms.set(room.id, room);
    return room;
  }

  private activeRegisteredPlayers() {
    let count = 0;
    for (const socket of this.io.sockets.sockets.values()) if (socket.data.userId) count += 1;
    return count;
  }

  private matchingGap(room: Room) {
    const active = this.activeRegisteredPlayers();
    if (active <= 8) return Number.POSITIVE_INFINITY;
    const scarcityGap = active <= 20 ? 1000 : active <= 50 ? 650 : active <= 150 ? 420 : 260;
    const elapsedSeconds = Math.max(0, (Date.now() - room.matchmakingStartedAt) / 1000);
    return scarcityGap + elapsedSeconds * 10;
  }

  private findQuickRoom(mode: GameMode, levelFilter: LevelFilter, playerLp?: number) {
    const candidates = [...rooms.values()].filter((room) =>
      !room.privateRoom && !room.soloMode && room.state === "lobby" && room.mode === mode && room.players.filter((player) => !player.isBot).length < MODE[mode].maxPlayers
    );
    if (!candidates.length) return undefined;
    if (typeof playerLp !== "number") return candidates.sort((a, b) => a.matchmakingStartedAt - b.matchmakingStartedAt)[0];
    const ranked = candidates.map((room) => {
      const avg = averageLp(room.players);
      const gap = typeof avg === "number" ? Math.abs(avg - playerLp) : 0;
      return { room, gap, allowed: this.matchingGap(room) };
    }).filter(({ gap, allowed }) => gap <= allowed)
      .sort((a, b) => a.gap - b.gap || a.room.matchmakingStartedAt - b.room.matchmakingStartedAt);
    return ranked[0]?.room;
  }

  private async currentUserLp(socket: Socket) {
    if (!socket.data.userId) return undefined;
    const db = await readDB();
    const user = db.users.find((entry) => entry.id === socket.data.userId && !entry.bannedAt);
    return user?.totalLp;
  }

  private async joinRoom(socket: Socket, room: Room, suppliedName: string, preferredLevel: LevelFilter = room.levelFilter) {
    const old = this.roomForSocket(socket);
    if (old) this.removeSocketFromRoom(socket);
    const maxPlayers = MODE[room.mode].maxPlayers;
    if (!room.soloMode && room.players.some((player) => player.isBot) && room.players.length >= maxPlayers) {
      const botIndex = room.players.findIndex((player) => player.isBot);
      if (botIndex >= 0) room.players.splice(botIndex, 1);
    }
    const db = await readDB();
    const user = socket.data.userId ? db.users.find((entry) => entry.id === socket.data.userId) : undefined;
    if (user?.bannedAt) throw new Error("Ce compte est suspendu.");
    if (!room.privateRoom && !room.soloMode) {
      room.players.filter((entry) => !entry.isBot).forEach((entry) => { entry.launchRequested = false; });
    }
    const player: Player = {
      id: socket.id,
      socketId: socket.id,
      userId: user?.id,
      name: user?.username || suppliedName,
      ready: false,
      launchRequested: false,
      score: 0,
      team: room.mode === "team_2v2" ? this.nextTeam(room) : undefined,
      lp: user?.totalLp,
      preferredLevel
    };
    room.players.push(player);
    socket.data.roomId = room.id;
    socket.join(room.id);
    this.emitLobby(room);
  }

  private nextTeam(room: Room): "A" | "B" {
    const a = room.players.filter((player) => player.team === "A").length;
    const b = room.players.filter((player) => player.team === "B").length;
    return a <= b ? "A" : "B";
  }

  private fillBots(room: Room, targetPlayers: number) {
    const names = ["bot_dijkstra", "heap.exe", "lambda_bot", "ocaml_ghost", "segfault_0", "recurrence", "deque_bot", "graph_404", "memoize", "ptr_null"];
    while (room.players.length < Math.min(targetPlayers, MODE[room.mode].maxPlayers)) {
      const index = room.players.length + 1;
      room.players.push({
        id: `bot-${room.id}-${index}-${Math.random().toString(16).slice(2, 6)}`,
        name: names[(index - 1) % names.length],
        ready: true,
        isBot: true,
        score: 0,
        team: room.mode === "team_2v2" ? this.nextTeam(room) : undefined,
        lp: undefined
      });
    }
  }

  private scheduleMatchmakingFill(room: Room) {
    if (room.privateRoom || room.soloMode || room.botFillTimer || room.botsFilled || room.state !== "lobby") return;
    const delay = Math.max(0, (room.matchmakingEndsAt || Date.now()) - Date.now());
    room.botFillTimer = setTimeout(() => {
      room.botFillTimer = undefined;
      if (!rooms.has(room.id) || room.state !== "lobby") return;
      this.fillBots(room, MODE[room.mode].maxPlayers);
      room.botsFilled = true;
      this.emitLobby(room);
      this.maybeStartPublicRoom(room);
    }, delay);
  }

  private maybeStartPublicRoom(room: Room) {
    if (room.privateRoom || room.soloMode || room.state !== "lobby") return;
    const humanCount = room.players.filter((player) => !player.isBot).length;
    const fullHumans = humanCount >= MODE[room.mode].maxPlayers;
    const allReady = room.players.length > 0 && room.players.every((player) => player.ready);
    if (allReady && (fullHumans || room.botsFilled)) {
      if (room.botFillTimer) clearTimeout(room.botFillTimer);
      room.botFillTimer = undefined;
      this.beginCountdown(room, 4);
    }
  }

  private roomForSocket(socket: Socket) {
    return typeof socket.data.roomId === "string" ? rooms.get(socket.data.roomId) : undefined;
  }

  private emitLobby(room: Room) {
    this.io.to(room.id).emit("lobby_update", {
      roomId: room.id,
      mode: room.mode,
      levelFilter: room.levelFilter,
      players: room.players.map(playerView),
      state: room.state,
      countdown: room.countdown,
      matchmakingEndsAt: room.privateRoom || room.soloMode ? undefined : room.matchmakingEndsAt,
      botsFilled: room.botsFilled,
      privateRoom: room.privateRoom,
      hostPlayerId: room.privateRoom ? room.hostSocketId : undefined
    });
  }

  private beginCountdown(room: Room, seconds: number) {
    if (room.state !== "lobby" || room.countdownTimer) return;
    room.state = "countdown";
    room.countdown = seconds;
    if (room.botFillTimer) clearTimeout(room.botFillTimer);
    room.botFillTimer = undefined;
    this.emitLobby(room);
    room.countdownTimer = setInterval(() => {
      room.countdown = (room.countdown ?? 1) - 1;
      if ((room.countdown ?? 0) <= 0) {
        if (room.countdownTimer) clearInterval(room.countdownTimer);
        room.countdownTimer = undefined;
        this.startRound(room);
      } else this.emitLobby(room);
    }, 1000);
  }

  private problemLevelForRoom(room: Room): LevelFilter {
    if (room.soloMode || room.privateRoom) return room.levelFilter;
    const preferences = room.players
      .filter((player) => !player.isBot)
      .map((player) => player.preferredLevel)
      .filter((level): level is LevelFilter => !!level && level !== "all");
    if (!preferences.length) return room.levelFilter;
    const counts = new Map<LevelFilter, number>();
    for (const level of preferences) counts.set(level, (counts.get(level) || 0) + 1);
    const best = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const topCount = best[0]?.[1] || 0;
    const tied = best.filter((entry) => entry[1] === topCount).map((entry) => entry[0]);
    return tied[(room.round - 1) % tied.length] || room.levelFilter;
  }

  private startRound(room: Room) {
    if (!rooms.has(room.id)) return;
    room.state = "playing";
    room.finishCounter = 0;
    room.players.forEach((player) => {
      player.solved = false;
      player.rank = undefined;
      player.launchRequested = false;
      player.submittedOnce = false;
      player.code = undefined;
      player.language = undefined;
      player.complexityScore = undefined;
      player.finishedAt = undefined;
    });

    let problem: Problem | undefined;
    if (room.forcedProblemId && room.round === 1) problem = getProblem(room.forcedProblemId);
    const problemLevel = this.problemLevelForRoom(room);
    if (!problem) problem = randomProblem(problemLevel, room.mode === "buggy_code", room.usedProblemIds);
    room.problem = problem;
    room.usedProblemIds.push(problem.id);
    room.startTime = Date.now();

    this.io.to(room.id).emit("game_start", {
      problem: publicProblem(problem),
      players: room.players.map(playerView),
      startTime: room.startTime,
      durationSeconds: room.durationSeconds,
      mode: room.mode,
      round: room.round,
      totalRounds: room.totalRounds
    });

    room.botTimers.forEach(clearTimeout);
    room.botTimers = [];
    const fallbackDelay = Math.max(4_000, room.durationSeconds * 1000 - 2_500);
    const fallback = setTimeout(() => this.releaseAllBots(room, true), fallbackDelay);
    room.botTimers.push(fallback);

    if (room.endTimer) clearTimeout(room.endTimer);
    room.endTimer = setTimeout(() => this.endRound(room), room.durationSeconds * 1000);
  }

  private releaseBotsWhenHumansDone(room: Room) {
    const humans = room.players.filter((player) => !player.isBot);
    const done = humans.length && humans.every((player) => room.mode === "sudden_death" ? (player.solved || player.submittedOnce) : player.solved);
    if (done) this.releaseAllBots(room, false);
  }

  private releaseAllBots(room: Room, fallback: boolean) {
    if (room.state !== "playing" || !room.problem) return;
    const unsolvedBots = room.players.filter((player) => player.isBot && !player.solved);
    unsolvedBots.forEach((bot, index) => {
      const delay = fallback ? index * 150 : 650 + index * 350;
      const timer = setTimeout(() => {
        if (room.state !== "playing" || bot.solved || !room.problem) return;
        bot.solved = true;
        bot.finishedAt = Date.now();
        bot.code = room.problem.solutionPython;
        bot.language = "python";
        bot.complexityScore = room.mode === "optimization" ? 99 : undefined;
        // Un bot de remplissage ne prend jamais une place devant un humain et ne marque pas de point de manche.
        bot.rank = undefined;
        this.io.to(room.id).emit("player_update", { players: room.players.map(playerView) });
        if (this.shouldEndRound(room)) this.endRound(room);
      }, delay);
      room.botTimers.push(timer);
    });
  }

  private recomputeOptimizationRanks(room: Room) {
    const humans = room.players.filter((player) => !player.isBot && player.solved).sort((a, b) =>
      (a.complexityScore ?? 99) - (b.complexityScore ?? 99) || (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity)
    );
    humans.forEach((player, index) => player.rank = index + 1);
    room.players.filter((player) => player.isBot).forEach((player) => { player.rank = undefined; });
  }

  private shouldEndRound(room: Room) {
    const humans = room.players.filter((player) => !player.isBot);
    if (!humans.length) return true;
    if (room.mode === "sudden_death") return humans.every((player) => player.solved || player.submittedOnce) && room.players.every((player) => player.solved || !player.isBot);
    return room.players.length > 1 && room.players.every((player) => player.solved);
  }

  private isModeOver(room: Room) {
    if (room.totalRounds <= 1) return true;
    const winTarget = room.mode === "best_of_5" ? 3 : room.mode === "duel_streak" ? 2 : Infinity;
    if (room.players.some((player) => player.score >= winTarget)) return true;
    return room.round >= room.totalRounds;
  }

  private endRound(room: Room) {
    if (room.state !== "playing") return;
    room.state = "finished";
    if (room.endTimer) clearTimeout(room.endTimer);
    room.endTimer = undefined;
    room.botTimers.forEach(clearTimeout);
    room.botTimers = [];
    if (room.mode === "optimization") this.recomputeOptimizationRanks(room);

    // Le classement de manche est toujours humain d'abord : les bots ne peuvent pas voler une victoire.
    const humans = room.players.filter((player) => !player.isBot).sort((a, b) => {
      if (!!a.solved !== !!b.solved) return a.solved ? -1 : 1;
      if (room.mode === "optimization" && a.solved && b.solved) {
        return (a.complexityScore ?? 99) - (b.complexityScore ?? 99) || (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity);
      }
      if (a.solved && b.solved) return (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity);
      return a.name.localeCompare(b.name);
    });
    const bots = room.players.filter((player) => player.isBot).sort((a, b) => a.name.localeCompare(b.name));
    [...humans, ...bots].forEach((player, index) => { player.rank = index + 1; });

    if (room.mode === "team_2v2") {
      const scoreA = room.players.filter((player) => !player.isBot && player.team === "A").reduce((sum, player) => sum + (player.solved ? 1 : 0), 0);
      const scoreB = room.players.filter((player) => !player.isBot && player.team === "B").reduce((sum, player) => sum + (player.solved ? 1 : 0), 0);
      if (scoreA !== scoreB) room.players.filter((player) => !player.isBot && player.team === (scoreA > scoreB ? "A" : "B")).forEach((player) => player.score += 1);
    }

    const modeOver = this.isModeOver(room);
    if (modeOver && room.totalRounds > 1) {
      const ordered = [...room.players].sort((a, b) => b.score - a.score || (a.rank ?? 999) - (b.rank ?? 999));
      ordered.forEach((player, index) => player.rank = index + 1);
    }
    const codes = Object.fromEntries(room.players.filter((player) => player.code && player.language).map((player) => [player.id, { code: player.code!, language: player.language! }]));
    this.io.to(room.id).emit("game_end", {
      players: room.players.map(playerView),
      codes,
      round: room.round,
      totalRounds: room.totalRounds,
      modeOver,
      rated: this.roomIsRated(room)
    });

    if (modeOver) {
      this.persistResults(room).catch(console.error);
      setTimeout(() => {
        const current = rooms.get(room.id);
        if (current?.state === "finished") rooms.delete(room.id);
      }, 10 * 60 * 1000);
    } else {
      setTimeout(() => {
        if (!rooms.has(room.id)) return;
        room.round += 1;
        this.startRound(room);
      }, 3200);
    }
  }

  private roomIsRated(room: Room) {
    if (room.soloMode) return false;
    const registered = room.players.filter((player) => !player.isBot && player.userId);
    return registered.length >= 2;
  }

  private pairOutcome(a: Player, b: Player, room: Room) {
    if (room.mode === "team_2v2" && a.team && b.team && a.team !== b.team) {
      const scoreA = room.players.filter((player) => player.team === a.team).reduce((sum, player) => sum + player.score, 0);
      const scoreB = room.players.filter((player) => player.team === b.team).reduce((sum, player) => sum + player.score, 0);
      if (scoreA > scoreB) return 1;
      if (scoreA < scoreB) return 0;
      return 0.5;
    }
    if (a.score !== b.score) return a.score > b.score ? 1 : 0;
    if (!!a.solved !== !!b.solved) return a.solved ? 1 : 0;
    if (a.solved && b.solved) {
      const at = a.finishedAt ?? Infinity;
      const bt = b.finishedAt ?? Infinity;
      if (at < bt) return 1;
      if (at > bt) return 0;
    }
    return 0.5;
  }

  private async persistResults(room: Room) {
    if (!this.roomIsRated(room)) return;
    const registered = room.players.filter((player) => !player.isBot && player.userId);
    if (registered.length < 2) return

    await mutateDB((db) => {
      const entries = registered.map((player) => ({ player, user: db.users.find((user) => user.id === player.userId && !user.bannedAt) })).filter((entry): entry is { player: Player; user: DBUser } => !!entry.user);
      if (entries.length < 2) return;
      const population = db.users.filter((user) => !user.bannedAt).length;
      const deltas = new Map<string, number>();
      const now = Date.now();
      const repeatWindow = 6 * 60 * 60 * 1000;
      const repeatWeight = (user: DBUser, opponentId: string) => {
        const count = (user.recentRatedOpponents || []).filter((item) => item.userId === opponentId && now - item.at <= repeatWindow).length;
        if (count >= 3) return 0;
        if (count === 2) return 0.5;
        return 1;
      };

      for (const entry of entries) {
        let actual = 0;
        let expected = 0;
        let totalWeight = 0;
        for (const other of entries) {
          if (other.user.id === entry.user.id) continue;
          const weight = Math.min(repeatWeight(entry.user, other.user.id), repeatWeight(other.user, entry.user.id));
          if (weight <= 0) continue;
          actual += this.pairOutcome(entry.player, other.player, room) * weight;
          expected += eloExpected(entry.user.totalLp, other.user.totalLp) * weight;
          totalWeight += weight;
        }
        if (!totalWeight) {
          deltas.set(entry.user.id, 0);
          continue;
        }
        actual /= totalWeight;
        expected /= totalWeight;
        const provisionalBoost = entry.user.ratingGames < 10 ? 1.35 : entry.user.ratingGames < 25 ? 1.15 : 1;
        const populationK = population < 50 ? 40 : population < 250 ? 32 : 24;
        const k = populationK * provisionalBoost;
        deltas.set(entry.user.id, Math.max(-64, Math.min(64, Math.round(k * (actual - expected)))));
      }

      for (const entry of entries) {
        const delta = deltas.get(entry.user.id) ?? 0;
        const won = entries.every((other) => other.user.id === entry.user.id || this.pairOutcome(entry.player, other.player, room) >= 1);
        entry.user.totalLp = Math.max(0, entry.user.totalLp + delta);
        entry.user.weeklyLp += Math.max(0, delta);
        entry.user.peakLp = Math.max(entry.user.peakLp || entry.user.totalLp, entry.user.totalLp);
        entry.user.ratingGames = (entry.user.ratingGames || 0) + 1;
        const freshHistory = (entry.user.recentRatedOpponents || []).filter((item) => now - item.at <= 24 * 60 * 60 * 1000);
        for (const other of entries) if (other.user.id !== entry.user.id) freshHistory.push({ userId: other.user.id, at: now });
        entry.user.recentRatedOpponents = freshHistory.slice(-80);
        entry.user.gamesPlayed += 1;
        if (won) {
          entry.user.gamesWon += 1;
          entry.user.streak += 1;
        } else {
          entry.user.streak = 0;
        }
      }
    });
  }

  private removeSocketFromRoom(socket: Socket) {
    const room = this.roomForSocket(socket);
    if (!room) return;
    room.players = room.players.filter((player) => player.socketId !== socket.id);
    socket.leave(room.id);
    socket.data.roomId = undefined;
    if (!room.players.some((player) => !player.isBot)) {
      if (room.countdownTimer) clearInterval(room.countdownTimer);
      if (room.endTimer) clearTimeout(room.endTimer);
      if (room.botFillTimer) clearTimeout(room.botFillTimer);
      room.botTimers.forEach(clearTimeout);
      rooms.delete(room.id);
      return;
    }
    if (room.state === "lobby" || room.state === "countdown") {
      if (room.privateRoom && room.hostSocketId === socket.id) {
        room.hostSocketId = room.players.find((player) => !player.isBot)?.socketId;
      }
      room.players.filter((player) => !player.isBot).forEach((player) => { player.launchRequested = false; });
      if (room.state === "countdown" && !room.players.every((player) => player.ready)) {
        if (room.countdownTimer) clearInterval(room.countdownTimer);
        room.countdownTimer = undefined;
        room.state = "lobby";
        room.countdown = undefined;
        if (!room.privateRoom) this.scheduleMatchmakingFill(room);
      }
      this.emitLobby(room);
    } else {
      this.io.to(room.id).emit("player_update", { players: room.players.map(playerView) });
      if (room.players.filter((player) => !player.isBot).length <= 1) this.endRound(room);
    }
  }
}
