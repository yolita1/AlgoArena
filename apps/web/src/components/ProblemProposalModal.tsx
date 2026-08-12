import { useState } from "react";
import { submitProblem } from "../api";
import type { ProblemProposal } from "../types";
import { PromptButton } from "./Panel";

const empty: ProblemProposal = {
  title: "",
  description: "",
  inputSpec: "",
  outputSpec: "",
  constraints: "",
  exampleInput: "",
  exampleOutput: "",
  difficulty: "bac_nsi",
  category: "algorithmique",
  solutionPython: "",
  tests: [
    { input: "", output: "" },
    { input: "", output: "" },
    { input: "", output: "" }
  ]
};

export default function ProblemProposalModal({ onClose, onSubmitted }: { onClose: () => void; onSubmitted: () => void }) {
  const [form, setForm] = useState<ProblemProposal>(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function field<K extends keyof ProblemProposal>(key: K, value: ProblemProposal[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function testField(index: number, key: "input" | "output", value: string) {
    setForm((current) => ({
      ...current,
      tests: current.tests.map((test, i) => i === index ? { ...test, [key]: value } : test)
    }));
  }

  function addTest() {
    setForm((current) => current.tests.length >= 12 ? current : { ...current, tests: [...current.tests, { input: "", output: "" }] });
  }

  function removeTest(index: number) {
    if (index < 2) return;
    setForm((current) => current.tests.length <= 2 ? current : { ...current, tests: current.tests.filter((_, i) => i !== index) });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const proposal = {
        ...form,
        tests: form.tests.map((test, index) => index === 0 ? { input: form.exampleInput || test.input, output: form.exampleOutput || test.output } : test)
      };
      await submitProblem(proposal);
      onSubmitted();
      onClose();
    } catch (err: any) {
      setError(err.message || "Impossible d'envoyer le problème.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal proposal-modal" role="dialog" aria-modal="true" aria-label="Proposer un problème" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head"><span>PROPOSER UN PROBLÈME</span><button onClick={onClose}>[x]</button></div>
        <form className="proposal-form" onSubmit={submit}>
          <div className="proposal-grid">
            <label>titre<input value={form.title} onChange={(e) => field("title", e.target.value)} maxLength={90} required /></label>
            <label>niveau<select value={form.difficulty} onChange={(e) => field("difficulty", e.target.value as ProblemProposal["difficulty"])}><option value="pre_bac">Lycée</option><option value="bac_nsi">Bac NSI</option><option value="post_bac">Prépa</option></select></label>
            <label>catégorie<input value={form.category} onChange={(e) => field("category", e.target.value)} maxLength={40} /></label>
            <label className="proposal-wide">énoncé<textarea value={form.description} onChange={(e) => field("description", e.target.value)} maxLength={1200} required /></label>
            <label className="proposal-wide">entrée<textarea value={form.inputSpec} onChange={(e) => field("inputSpec", e.target.value)} maxLength={1000} required /></label>
            <label className="proposal-wide">sortie<textarea value={form.outputSpec} onChange={(e) => field("outputSpec", e.target.value)} maxLength={1000} required /></label>
            <label className="proposal-wide">contraintes<textarea value={form.constraints} onChange={(e) => field("constraints", e.target.value)} maxLength={800} /></label>
            <label>exemple, entrée<textarea value={form.exampleInput} onChange={(e) => { field("exampleInput", e.target.value); testField(0, "input", e.target.value); }} required /></label>
            <label>exemple, sortie<textarea value={form.exampleOutput} onChange={(e) => { field("exampleOutput", e.target.value); testField(0, "output", e.target.value); }} required /></label>
            {form.tests.slice(1).map((test, offset) => {
              const index = offset + 1;
              return (
                <div className="proposal-test-block proposal-wide" key={index}>
                  <div className="proposal-test-head"><span>test caché {index}</span>{index >= 2 && form.tests.length > 2 && <button type="button" onClick={() => removeTest(index)}>supprimer</button>}</div>
                  <div className="proposal-test-grid">
                    <label>entrée<textarea value={test.input} onChange={(e) => testField(index, "input", e.target.value)} required /></label>
                    <label>sortie<textarea value={test.output} onChange={(e) => testField(index, "output", e.target.value)} required /></label>
                  </div>
                </div>
              );
            })}
            <div className="proposal-wide proposal-test-add"><button type="button" onClick={addTest} disabled={form.tests.length >= 12}>+ ajouter un test caché</button><span>{form.tests.length}/12 tests</span></div>
            <label className="proposal-wide">solution de référence Python<textarea className="proposal-code" value={form.solutionPython} onChange={(e) => field("solutionPython", e.target.value)} maxLength={30000} required /></label>
          </div>
          <p className="proposal-note">La proposition reste privée jusqu'à validation par l'administration. La solution de référence est testée dans le bac à sable avant acceptation.</p>
          {error && <div className="form-error">! {error}</div>}
          <div className="proposal-actions"><PromptButton type="submit" disabled={busy}>{busy ? "envoi..." : "envoyer pour validation"}</PromptButton></div>
        </form>
      </div>
    </div>
  );
}
