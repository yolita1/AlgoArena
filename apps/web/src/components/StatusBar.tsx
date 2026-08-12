import type { User } from "../types";
import { ratingGrade } from "../data/rating";

export default function StatusBar({ user }: { user: User | null; connection: "offline" | "online" | "connecting" }) {
  if (!user) return null;
  return (
    <div className="statusbar statusbar--user-only">
      <div className="statusbar-right">{user.username.toUpperCase()} {ratingGrade(user.totalLp)} {user.totalLp} ELO</div>
    </div>
  );
}
