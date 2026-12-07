import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Plus, X } from "lucide-react";
import { FieldLabel } from "./FieldLabel";

interface Props {
  label: string;
  icon?: LucideIcon;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}

// Campo de tags livres (digita + Enter/botão "Adicionar" -> chip removível).
// Usado no Brinde pra personalização, onde não existe uma lista fixa de
// opções como no vestuário — cada pedido pode pedir qualquer coisa.
export function TagInput({ label, icon, value, onChange, placeholder }: Props) {
  const [draft, setDraft] = useState("");

  function addTag() {
    const text = draft.trim();
    if (!text || value.includes(text)) {
      setDraft("");
      return;
    }
    onChange([...value, text]);
    setDraft("");
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  return (
    <div className="field">
      <FieldLabel icon={icon}>{label}</FieldLabel>
      <div className="tag-input-row">
        <input
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
        />
        <button type="button" className="tag-add-btn" onClick={addTag}>
          <Plus size={14} /> Adicionar
        </button>
      </div>
      {value.length > 0 && (
        <div className="tag-chip-list">
          {value.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
              <button type="button" onClick={() => removeTag(tag)} aria-label={`Remover ${tag}`}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
