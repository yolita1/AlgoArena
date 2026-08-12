import { useState } from "react";
import { PromptButton } from "./Panel";

export default function RoomModal({ onClose, onJoin }: { onClose: () => void; onJoin: (code: string) => void }) {
  const [code, setCode] = useState("");
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal terminal-modal small-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head"><span>REJOINDRE UN SALON</span><button onClick={onClose}>[x]</button></div>
        <div className="modal-copy">Entre le code à 5 caractères transmis par l'hôte.</div>
        <div className="terminal-input-wrap terminal-input-wrap--large">
          <span>›</span>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5))} autoFocus placeholder="A7K2Q" />
        </div>
        <PromptButton onClick={() => code.length === 5 && onJoin(code)} disabled={code.length !== 5}>rejoindre le salon</PromptButton>
      </div>
    </div>
  );
}
