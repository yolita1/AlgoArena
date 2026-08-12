import { useState } from "react";
import { login, register } from "../api";
import type { User } from "../types";
import { PromptButton } from "./Panel";

export default function AuthModal({ onClose, onAuth }: { onClose: () => void; onAuth: (user: User) => void }) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [institution, setInstitution] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = tab === "login" ? await login(email, password) : await register(username, email, password, institution);
      onAuth(result.user);
      onClose();
    } catch (err: any) {
      setError(err.message || "Échec de l'authentification");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal terminal-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span>COMPTE</span>
          <button onClick={onClose}>[x]</button>
        </div>
        <div className="auth-tabs">
          <button className={tab === "login" ? "is-active" : ""} onClick={() => setTab("login")}>connexion</button>
          <button className={tab === "register" ? "is-active" : ""} onClick={() => setTab("register")}>inscription</button>
        </div>
        <form onSubmit={submit} className="auth-form">
          {tab === "register" && (
            <>
              <label>nom de joueur<input value={username} onChange={(e) => setUsername(e.target.value)} minLength={2} maxLength={18} required /></label>
              <label>établissement <span className="optional-field">optionnel</span><input value={institution} onChange={(e) => setInstitution(e.target.value)} maxLength={120} placeholder="Lycée Thiers, Sorbonne Université..." /></label>
            </>
          )}
          <label>e-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>mot de passe<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={10} required /></label>
          {error && <div className="form-error">! {error}</div>}
          <PromptButton type="submit" disabled={busy}>{busy ? "authentification..." : tab === "login" ? "ouvrir la session" : "créer le compte"}</PromptButton>
        </form>
      </div>
    </div>
  );
}
