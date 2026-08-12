import { useState } from "react";
import { updateProfile } from "../api";
import type { User } from "../types";
import { ratingGrade } from "../data/rating";
import Brand from "./Brand";
import { Panel, PromptButton } from "./Panel";

export default function ProfileScreen({
  user,
  onBack,
  onLogout,
  onUserUpdate
}: {
  user: User;
  onBack: () => void;
  onLogout: () => void;
  onUserUpdate: (user: User) => void;
}) {
  const winRate = user.gamesPlayed ? Math.round((user.gamesWon / user.gamesPlayed) * 100) : 0;
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email || "");
  const [institution, setInstitution] = useState(user.institution || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function saveProfile() {
    setSaving(true);
    setMessage("");
    try {
      const updated = await updateProfile({
        username,
        email,
        institution,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined
      });
      onUserUpdate(updated);
      setUsername(updated.username);
      setEmail(updated.email || "");
      setInstitution(updated.institution || "");
      setCurrentPassword("");
      setNewPassword("");
      setMessage("modifications enregistrées");
    } catch (error: any) {
      setMessage(error.message || "échec de l'enregistrement");
    } finally {
      setSaving(false);
    }
  }

  const remainingCalibration = Math.max(0, 10 - user.gamesPlayed);

  return (
    <main className="screen profile-screen">
      <div className="page-topbar">
        <Brand compact />
        <PromptButton onClick={onBack}>retour accueil</PromptButton>
      </div>

      <div className="profile-heading">
        <div>
          <h1>{user.username}</h1>
          {user.email && <p>{user.email}</p>}
        </div>
        <div className="profile-grade">
          <span>{ratingGrade(user.totalLp)}</span>
          <strong>{user.totalLp} ELO</strong>
        </div>
      </div>

      <div className="profile-grid profile-grid--final">
        <Panel title="CLASSEMENT">
          <div className="profile-rank-name">{ratingGrade(user.totalLp)}</div>
          <div className="big-stat">{user.totalLp}<small> ELO</small></div>
          <div className="stat-list">
            <span>record <b>{user.peakLp}</b></span>
            <span>gains semaine <b>+{user.weeklyLp}</b></span>
          </div>
          {remainingCalibration > 0 && (
            <div className="profile-provisional">
              classement provisoire, {remainingCalibration} partie{remainingCalibration > 1 ? "s" : ""} avant stabilisation
            </div>
          )}
        </Panel>

        <Panel title="PARTIES">
          <div className="big-stat">{winRate}<small>%</small></div>
          <div className="profile-stat-caption">taux de victoire</div>
          <div className="stat-list">
            <span>jouées <b>{user.gamesPlayed}</b></span>
            <span>gagnées <b>{user.gamesWon}</b></span>
            <span>série <b>×{user.streak}</b></span>
          </div>
        </Panel>

        <Panel title="COMPTE" className="profile-institution-panel">
          <div className="profile-account-grid">
            <label>
              <span className="field-label">nom de joueur</span>
              <div className="terminal-input-wrap">
                <span>›</span>
                <input value={username} onChange={(e) => setUsername(e.target.value)} minLength={2} maxLength={18} autoComplete="username" />
              </div>
            </label>

            <label>
              <span className="field-label">e-mail</span>
              <div className="terminal-input-wrap">
                <span>›</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={180} autoComplete="email" />
              </div>
            </label>

            <label className="profile-account-wide">
              <span className="field-label">établissement</span>
              <div className="terminal-input-wrap">
                <span>›</span>
                <input value={institution} onChange={(e) => setInstitution(e.target.value)} maxLength={120} placeholder="Lycée, université, école..." />
              </div>
            </label>

            <label>
              <span className="field-label">mot de passe actuel</span>
              <div className="terminal-input-wrap">
                <span>›</span>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} maxLength={128} autoComplete="current-password" placeholder="requis pour e-mail ou mot de passe" />
              </div>
            </label>

            <label>
              <span className="field-label">nouveau mot de passe</span>
              <div className="terminal-input-wrap">
                <span>›</span>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={10} maxLength={128} autoComplete="new-password" placeholder="laisser vide pour conserver" />
              </div>
            </label>
          </div>

          <div className="profile-institution-actions">
            <PromptButton onClick={saveProfile} disabled={saving}>
              {saving ? "enregistrement..." : "enregistrer les modifications"}
            </PromptButton>
            {message && <span className="profile-save-message">{message}</span>}
          </div>
        </Panel>
      </div>

      <PromptButton danger onClick={onLogout}>fermer la session</PromptButton>
    </main>
  );
}
