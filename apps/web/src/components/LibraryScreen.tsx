import { useMemo, useState } from "react";
import { getMyProblemSubmissions } from "../api";
import { categoryLabel, levelLabel } from "../data/modes";
import type { ProblemSubmission, ProblemSummary, User } from "../types";
import Brand from "./Brand";
import { Panel, PromptButton } from "./Panel";
import ProblemProposalModal from "./ProblemProposalModal";

export default function LibraryScreen({ problems, user, onBack, onPractice, onAuth }: { problems: ProblemSummary[]; user: User | null; onBack: () => void; onPractice: (id: string) => void; onAuth: () => void }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ProblemSummary | null>(problems[0] ?? null);
  const [level, setLevel] = useState("all");
  const [proposalOpen, setProposalOpen] = useState(false);
  const [mine, setMine] = useState<ProblemSubmission[]>([]);
  const [showMine, setShowMine] = useState(false);

  const filtered = useMemo(() => problems.filter((problem) => {
    const q = query.trim().toLowerCase();
    const matchesText = !q || `${problem.title} ${problem.description} ${categoryLabel(problem.category)}`.toLowerCase().includes(q);
    const matchesLevel = level === "all" || problem.difficulty === level;
    return matchesText && matchesLevel;
  }), [problems, query, level]);

  async function openMine() {
    if (!user) return onAuth();
    try { setMine(await getMyProblemSubmissions()); }
    catch { setMine([]); }
    setShowMine(true);
  }

  return (
    <main className="screen library-screen">
      <div className="page-topbar">
        <Brand compact />
        <div className="page-actions-inline">
          <PromptButton onClick={() => user ? setProposalOpen(true) : onAuth()}>proposer un problème</PromptButton>
          {user && <PromptButton onClick={openMine}>mes propositions</PromptButton>}
          <PromptButton onClick={onBack}>retour accueil</PromptButton>
        </div>
      </div>
      <div className="page-title-block">
        <h1>Bibliothèque</h1>
        <p>{problems.length} exercices disponibles.</p>
      </div>

      {showMine && (
        <Panel title="MES PROPOSITIONS" className="my-submissions-panel">
          <div className="submission-status-list">
            {mine.map((submission) => (
              <div key={submission.id} className={`submission-status-row status-${submission.status}`}>
                <strong>{submission.problem.title}</strong>
                <span>{submission.status === "pending" ? "en attente" : submission.status === "approved" ? "accepté" : "refusé"}</span>
                <small>{submission.adminNote || ""}</small>
              </div>
            ))}
            {!mine.length && <div className="empty-state">aucune proposition.</div>}
          </div>
          <PromptButton onClick={() => setShowMine(false)}>fermer</PromptButton>
        </Panel>
      )}

      <div className="library-layout">
        <Panel title="EXERCICES" className="library-index">
          <div className="library-tools">
            <div className="terminal-input-wrap"><span>›</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="rechercher..." /></div>
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="all">Tous les niveaux</option>
              <option value="pre_bac">Lycée</option>
              <option value="bac_nsi">Bac NSI</option>
              <option value="post_bac">Prépa</option>
            </select>
          </div>
          <div className="problem-list">
            {filtered.map((problem, i) => (
              <button key={problem.id} className={`problem-row ${selected?.id === problem.id ? "is-selected" : ""}`} onClick={() => setSelected(problem)}>
                <span className="problem-row-index">{String(i + 1).padStart(3, "0")}</span>
                <span className="problem-row-main"><strong>{problem.title}</strong><small>{categoryLabel(problem.category)}  {levelLabel(problem.difficulty)}</small></span>
                <span>{selected?.id === problem.id ? "◀" : ""}</span>
              </button>
            ))}
            {filtered.length === 0 && <div className="empty-state">aucun exercice trouvé</div>}
          </div>
        </Panel>

        <Panel title="PROBLÈME" className="problem-sheet">
          {selected ? (
            <>
              <div className="problem-meta"><span>{levelLabel(selected.difficulty)}</span><span>{categoryLabel(selected.category)}</span></div>
              <h2>{selected.title}</h2>
              <p className="problem-description">{selected.description}</p>
              <div className="spec-grid">
                <div><span>ENTRÉE</span><p>{selected.inputSpec}</p></div>
                <div><span>SORTIE</span><p>{selected.outputSpec}</p></div>
                <div className="spec-wide"><span>CONTRAINTES</span><p>{selected.constraints}</p></div>
              </div>
              <div className="example-grid">
                <pre><span>entrée</span>{selected.exampleInput}</pre>
                <pre><span>sortie</span>{selected.exampleOutput}</pre>
              </div>
              <PromptButton onClick={() => onPractice(selected.id)}>pratiquer cet exercice</PromptButton>
            </>
          ) : <div className="empty-state">sélectionne un exercice</div>}
        </Panel>
      </div>

      {proposalOpen && <ProblemProposalModal onClose={() => setProposalOpen(false)} onSubmitted={() => openMine()} />}
    </main>
  );
}
