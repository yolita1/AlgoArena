import type { ReactNode } from "react";

export function Panel({ title, code, children, className = "" }: { title?: string; code?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`panel ${className}`}>
      {(title || code) && (
        <header className="panel-head">
          <span>{title}</span>
          {code && <span className="panel-code">{code}</span>}
        </header>
      )}
      <div className="panel-body">{children}</div>
    </section>
  );
}

export function PromptButton({ children, active, danger, onClick, disabled, type = "button", className = "" }: {
  children: ReactNode;
  active?: boolean;
  danger?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`prompt-btn ${active ? "is-active" : ""} ${danger ? "is-danger" : ""} ${className}`}
    >
      <span className="prompt-marker">›</span>{children}
    </button>
  );
}
