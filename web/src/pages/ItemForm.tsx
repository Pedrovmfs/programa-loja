import { useEffect, useState } from "react";
import {
  ClipboardList,
  Shirt,
  Gift,
  CircleDot,
  Layers,
  Palette,
  Droplet,
  MoveHorizontal,
  Square,
  Sparkles,
  MapPin,
  Ruler,
  Baby,
  MessageSquare,
  Plus,
  Package,
  Tag,
  Hash,
  Save,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { api, ApiError } from "../api";
import { CheckboxGroup } from "../components/CheckboxGroup";
import { TagInput } from "../components/TagInput";
import { SectionTitle } from "../components/SectionTitle";
import { FieldLabel } from "../components/FieldLabel";
import { QuantityStepper } from "../components/QuantityStepper";
import type { Item } from "../types";
import {
  VESTUARIO_MODELOS,
  MODELO_CAMPOS,
  GOLA_OPCOES,
  MATERIAL_OPCOES,
  MANGA_OPCOES,
  PUNHO_OPCOES,
  TIPO_PERSONALIZACAO_OPCOES,
  localPersonalizacaoOpcoes,
  BRINDE_PRODUTOS,
} from "../types";

type Categoria = "vestuario" | "brinde";

const ADULTO_TAMANHOS = [
  { key: "grade_adulto_pp", label: "PP" },
  { key: "grade_adulto_p", label: "P" },
  { key: "grade_adulto_m", label: "M" },
  { key: "grade_adulto_g", label: "G" },
  { key: "grade_adulto_gg", label: "GG" },
] as const;

const ADULTO_EXTRA_TAMANHOS = [
  { key: "grade_adulto_g1", label: "G1" },
  { key: "grade_adulto_g2", label: "G2" },
  { key: "grade_adulto_g3", label: "G3" },
  { key: "grade_adulto_g4", label: "G4" },
  { key: "grade_adulto_g5", label: "G5" },
  { key: "grade_adulto_g6", label: "G6" },
] as const;

const INFANTIL_TAMANHOS = [
  { key: "grade_infantil_2", label: "2" },
  { key: "grade_infantil_4", label: "4" },
  { key: "grade_infantil_6", label: "6" },
  { key: "grade_infantil_8", label: "8" },
  { key: "grade_infantil_10", label: "10" },
] as const;

const EMPTY_VESTUARIO = {
  produto: VESTUARIO_MODELOS[0] as string,
  gola: "",
  material: "",
  cor_principal: "",
  cor_secundaria: "",
  manga: "",
  punho: "",
  tipo_personalizacao: [] as string[],
  local_personalizacao: [] as string[],
  grade_adulto_pp: 0,
  grade_adulto_p: 0,
  grade_adulto_m: 0,
  grade_adulto_g: 0,
  grade_adulto_gg: 0,
  grade_adulto_g1: 0,
  grade_adulto_g2: 0,
  grade_adulto_g3: 0,
  grade_adulto_g4: 0,
  grade_adulto_g5: 0,
  grade_adulto_g6: 0,
  grade_infantil_2: 0,
  grade_infantil_4: 0,
  grade_infantil_6: 0,
  grade_infantil_8: 0,
  grade_infantil_10: 0,
  observacao: "",
};

const EMPTY_BRINDE = {
  produto: BRINDE_PRODUTOS[0] as string,
  tamanho_detalhe: "",
  quantidade: 1,
  tipo_personalizacao: [] as string[],
  local_personalizacao: [] as string[],
  observacao: "",
};

function produtoSelectFor(produto: string, modelos: readonly string[]): string {
  return modelos.includes(produto) ? produto : "Outro";
}

function itemToVestuarioForm(item: Item): typeof EMPTY_VESTUARIO {
  return {
    produto: item.produto,
    gola: item.gola ?? "",
    material: item.material ?? "",
    cor_principal: item.cor_principal ?? "",
    cor_secundaria: item.cor_secundaria ?? "",
    manga: item.manga ?? "",
    punho: item.punho ?? "",
    tipo_personalizacao: item.tipo_personalizacao ?? [],
    local_personalizacao: item.local_personalizacao ?? [],
    grade_adulto_pp: item.grade_adulto_pp,
    grade_adulto_p: item.grade_adulto_p,
    grade_adulto_m: item.grade_adulto_m,
    grade_adulto_g: item.grade_adulto_g,
    grade_adulto_gg: item.grade_adulto_gg,
    grade_adulto_g1: item.grade_adulto_g1,
    grade_adulto_g2: item.grade_adulto_g2,
    grade_adulto_g3: item.grade_adulto_g3,
    grade_adulto_g4: item.grade_adulto_g4,
    grade_adulto_g5: item.grade_adulto_g5,
    grade_adulto_g6: item.grade_adulto_g6,
    grade_infantil_2: item.grade_infantil_2,
    grade_infantil_4: item.grade_infantil_4,
    grade_infantil_6: item.grade_infantil_6,
    grade_infantil_8: item.grade_infantil_8,
    grade_infantil_10: item.grade_infantil_10,
    observacao: item.observacao ?? "",
  };
}

function itemToBrindeForm(item: Item): typeof EMPTY_BRINDE {
  return {
    produto: item.produto,
    tamanho_detalhe: item.tamanho_detalhe ?? "",
    quantidade: item.quantidade ?? 1,
    tipo_personalizacao: item.tipo_personalizacao ?? [],
    local_personalizacao: item.local_personalizacao ?? [],
    observacao: item.observacao ?? "",
  };
}

export function ItemForm({
  pedidoId,
  editingItem,
  onAdded,
  onUpdated,
  onCancelEdit,
}: {
  pedidoId: number;
  editingItem?: Item | null;
  onAdded: (item: Item) => void;
  onUpdated?: (item: Item) => void;
  onCancelEdit?: () => void;
}) {
  const [categoria, setCategoria] = useState<Categoria>("vestuario");
  const [vestuario, setVestuario] = useState(EMPTY_VESTUARIO);
  const [brinde, setBrinde] = useState(EMPTY_BRINDE);
  const [produtoSelect, setProdutoSelect] = useState<string>(VESTUARIO_MODELOS[0] as string);
  const [brindeSelect, setBrindeSelect] = useState<string>(BRINDE_PRODUTOS[0] as string);
  const [mostrarExtras, setMostrarExtras] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function fieldClass(name: string) {
    return fieldErrors[name] ? "field error" : "field";
  }
  function fieldErrorMsg(name: string) {
    return fieldErrors[name] ? <p className="error-text">{fieldErrors[name]}</p> : null;
  }

  useEffect(() => {
    if (!editingItem) return;
    setCategoria(editingItem.categoria);
    if (editingItem.categoria === "vestuario") {
      setVestuario(itemToVestuarioForm(editingItem));
      setProdutoSelect(produtoSelectFor(editingItem.produto, VESTUARIO_MODELOS));
      setMostrarExtras(
        ADULTO_EXTRA_TAMANHOS.some((t) => (editingItem[t.key as keyof Item] as number) > 0)
      );
    } else {
      setBrinde(itemToBrindeForm(editingItem));
      setBrindeSelect(produtoSelectFor(editingItem.produto, BRINDE_PRODUTOS));
    }
    setError(null);
    setFieldErrors({});
  }, [editingItem]);

  function clearFieldError(key: string) {
    setFieldErrors((f) => {
      if (!(key in f)) return f;
      const { [key]: _removed, ...rest } = f;
      return rest;
    });
  }

  function setV<K extends keyof typeof EMPTY_VESTUARIO>(key: K, value: (typeof EMPTY_VESTUARIO)[K]) {
    setVestuario((f) => ({ ...f, [key]: value }));
    clearFieldError(key);
  }
  function setB<K extends keyof typeof EMPTY_BRINDE>(key: K, value: (typeof EMPTY_BRINDE)[K]) {
    setBrinde((f) => ({ ...f, [key]: value }));
    clearFieldError(key);
  }

  function handleCategoriaChange(next: Categoria) {
    setCategoria(next);
    setFieldErrors({});
    setError(null);
  }

  const campos = MODELO_CAMPOS[vestuario.produto as keyof typeof MODELO_CAMPOS] ?? {
    gola: true,
    manga: true,
    punho: true,
  };
  const localOpcoes = localPersonalizacaoOpcoes(vestuario.produto);

  function handleProdutoChange(produto: string) {
    // reseta gola/manga/punho ao trocar de modelo — evita carregar um valor
    // que não faz sentido pro novo tipo de peça (ex: "Manga Longa" ao trocar
    // de Camiseta pra Short, que nem tem manga)
    const novosCampos = MODELO_CAMPOS[produto as keyof typeof MODELO_CAMPOS] ?? { gola: true, manga: true, punho: true };
    const novosLocais = localPersonalizacaoOpcoes(produto);
    setVestuario((f) => ({
      ...f,
      produto,
      gola: novosCampos.gola ? f.gola : "",
      manga: novosCampos.manga ? f.manga : "",
      punho: novosCampos.punho ? f.punho : "",
      // remove locais de personalização que não existem mais no novo modelo
      // (ex: "Manga Direita" selecionado e depois trocou pra Short)
      local_personalizacao: f.local_personalizacao.filter((l) => novosLocais.includes(l)),
    }));
    clearFieldError("produto");
    clearFieldError("gola");
    clearFieldError("manga");
  }

  function handleProdutoSelectChange(value: string) {
    setProdutoSelect(value);
    if (value === "Outro") {
      // só limpa se o produto atual era um modelo fixo — preserva o texto
      // já digitado se a pessoa tiver ido e voltado pra "Outro".
      if ((VESTUARIO_MODELOS as readonly string[]).includes(vestuario.produto)) handleProdutoChange("");
    } else {
      handleProdutoChange(value);
    }
  }

  function handleBrindeSelectChange(value: string) {
    setBrindeSelect(value);
    if (value === "Outro") {
      if ((BRINDE_PRODUTOS as readonly string[]).includes(brinde.produto)) setB("produto", "");
    } else {
      setB("produto", value);
    }
  }

  const totalAdulto =
    ADULTO_TAMANHOS.reduce((sum, t) => sum + vestuario[t.key], 0) +
    ADULTO_EXTRA_TAMANHOS.reduce((sum, t) => sum + vestuario[t.key], 0);
  const totalInfantil = INFANTIL_TAMANHOS.reduce((sum, t) => sum + vestuario[t.key], 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSaving(true);
    try {
      const payload = categoria === "vestuario" ? { categoria, ...vestuario } : { categoria, ...brinde };
      if (editingItem) {
        const item = await api.atualizarItem(pedidoId, editingItem.id, payload);
        onUpdated?.(item);
      } else {
        const item = await api.addItem(pedidoId, payload);
        onAdded(item);
      }
      if (categoria === "vestuario") {
        setVestuario(EMPTY_VESTUARIO);
        setProdutoSelect(VESTUARIO_MODELOS[0] as string);
        setMostrarExtras(false);
      } else {
        setBrinde(EMPTY_BRINDE);
        setBrindeSelect(BRINDE_PRODUTOS[0] as string);
      }
    } catch (err) {
      if (err instanceof ApiError && err.issues.length > 0) {
        const map: Record<string, string> = {};
        for (const issue of err.issues) {
          const key = String(issue.path[0]);
          if (!map[key]) map[key] = issue.message;
        }
        setFieldErrors(map);
        setError("Corrija os campos destacados abaixo.");
      } else {
        setError(err instanceof ApiError ? err.message : "Erro ao salvar item");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <SectionTitle icon={ClipboardList}>{editingItem ? "Editar Item" : "2. Adicionar Item"}</SectionTitle>
      {error && <div className="alert error">{error}</div>}

      <div className="categoria-toggle">
        <button
          type="button"
          data-cat="vestuario"
          className={categoria === "vestuario" ? "active" : ""}
          onClick={() => handleCategoriaChange("vestuario")}
        >
          <Shirt size={16} /> Vestuário
        </button>
        <button
          type="button"
          data-cat="brinde"
          className={categoria === "brinde" ? "active" : ""}
          onClick={() => handleCategoriaChange("brinde")}
        >
          <Gift size={16} /> Brinde
        </button>
      </div>

      {categoria === "vestuario" ? (
        <>
          <div className="field-grid">
            <div className={fieldClass("produto")}>
              <FieldLabel icon={Shirt}>Modelo *</FieldLabel>
              <select value={produtoSelect} onChange={(e) => handleProdutoSelectChange(e.target.value)}>
                {VESTUARIO_MODELOS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              {produtoSelect !== "Outro" && fieldErrorMsg("produto")}
            </div>
            {produtoSelect === "Outro" && (
              <div className={`${fieldClass("produto")} especifique-field`}>
                <FieldLabel icon={Shirt}>Especifique o Modelo *</FieldLabel>
                <input
                  value={vestuario.produto}
                  onChange={(e) => setV("produto", e.target.value)}
                  placeholder="Ex: Abadá, Camisa Polo..."
                />
                {fieldErrorMsg("produto")}
              </div>
            )}
            {campos.gola && (
              <div className={fieldClass("gola")}>
                <FieldLabel icon={CircleDot}>Gola *</FieldLabel>
                <select value={vestuario.gola} onChange={(e) => setV("gola", e.target.value)}>
                  <option value="">Selecione</option>
                  {GOLA_OPCOES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                {fieldErrorMsg("gola")}
              </div>
            )}
            <div className={fieldClass("material")}>
              <FieldLabel icon={Layers}>Material (Tecido) *</FieldLabel>
              <select value={vestuario.material} onChange={(e) => setV("material", e.target.value)}>
                <option value="">Selecione</option>
                {MATERIAL_OPCOES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              {fieldErrorMsg("material")}
            </div>
            <div className={fieldClass("cor_principal")}>
              <FieldLabel icon={Palette}>Cor Principal *</FieldLabel>
              <input value={vestuario.cor_principal} onChange={(e) => setV("cor_principal", e.target.value)} />
              {fieldErrorMsg("cor_principal")}
            </div>
            <div className="field">
              <FieldLabel icon={Droplet}>Cor Secundária</FieldLabel>
              <input value={vestuario.cor_secundaria} onChange={(e) => setV("cor_secundaria", e.target.value)} />
            </div>
            {campos.manga && (
              <div className={fieldClass("manga")}>
                <FieldLabel icon={MoveHorizontal}>Manga *</FieldLabel>
                <select value={vestuario.manga} onChange={(e) => setV("manga", e.target.value)}>
                  <option value="">Selecione</option>
                  {MANGA_OPCOES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                {fieldErrorMsg("manga")}
              </div>
            )}
            {campos.punho && (
              <div className="field">
                <FieldLabel icon={Square}>Punho</FieldLabel>
                <select value={vestuario.punho} onChange={(e) => setV("punho", e.target.value)}>
                  <option value="">Selecione</option>
                  {PUNHO_OPCOES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <CheckboxGroup
            label="Tipo de Personalização"
            icon={Sparkles}
            options={TIPO_PERSONALIZACAO_OPCOES}
            value={vestuario.tipo_personalizacao}
            onChange={(v) => setV("tipo_personalizacao", v)}
          />
          <CheckboxGroup
            label="Local da Personalização"
            icon={MapPin}
            options={localOpcoes}
            value={vestuario.local_personalizacao}
            onChange={(v) => setV("local_personalizacao", v)}
          />

          <div className={fieldClass("grade_adulto_pp")}>
            <div className="field-label-row">
              <FieldLabel icon={Ruler}>Grade de Tamanhos — Adulto</FieldLabel>
              {totalAdulto > 0 && (
                <span className="qty-total-badge">
                  {totalAdulto} peça{totalAdulto !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            {fieldErrorMsg("grade_adulto_pp")}
            <table className="grade-table">
              <thead>
                <tr>
                  {ADULTO_TAMANHOS.map((t) => (
                    <th key={t.key}>{t.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {ADULTO_TAMANHOS.map((t) => (
                    <td key={t.key} className={vestuario[t.key] > 0 ? "grade-filled" : undefined}>
                      <QuantityStepper value={vestuario[t.key]} onChange={(v) => setV(t.key, v)} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            <button type="button" className="extra-sizes-toggle" onClick={() => setMostrarExtras((v) => !v)}>
              {mostrarExtras ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {mostrarExtras ? "Ocultar tamanhos extras" : "Mostrar tamanhos extras (G1-G6)"}
            </button>
            {mostrarExtras && (
              <table className="grade-table" style={{ marginTop: 6 }}>
                <thead>
                  <tr>
                    {ADULTO_EXTRA_TAMANHOS.map((t) => (
                      <th key={t.key}>{t.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {ADULTO_EXTRA_TAMANHOS.map((t) => (
                      <td key={t.key} className={vestuario[t.key] > 0 ? "grade-filled" : undefined}>
                        <QuantityStepper value={vestuario[t.key]} onChange={(v) => setV(t.key, v)} />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            )}
          </div>

          <div className="field">
            <div className="field-label-row">
              <FieldLabel icon={Baby}>Grade de Tamanhos — Infantil</FieldLabel>
              {totalInfantil > 0 && (
                <span className="qty-total-badge">
                  {totalInfantil} peça{totalInfantil !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <table className="grade-table">
              <thead>
                <tr>
                  {INFANTIL_TAMANHOS.map((t) => (
                    <th key={t.key}>{t.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {INFANTIL_TAMANHOS.map((t) => (
                    <td key={t.key} className={vestuario[t.key] > 0 ? "grade-filled" : undefined}>
                      <QuantityStepper value={vestuario[t.key]} onChange={(v) => setV(t.key, v)} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="field" style={{ marginTop: 12 }}>
            <FieldLabel icon={MessageSquare}>Observação</FieldLabel>
            <textarea
              rows={2}
              placeholder="Descreva observações importantes sobre este item..."
              value={vestuario.observacao}
              onChange={(e) => setV("observacao", e.target.value)}
            />
          </div>
        </>
      ) : (
        <>
          <div className="field-grid">
            <div className={fieldClass("produto")}>
              <FieldLabel icon={Package}>Modelo *</FieldLabel>
              <select value={brindeSelect} onChange={(e) => handleBrindeSelectChange(e.target.value)}>
                {BRINDE_PRODUTOS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {brindeSelect !== "Outro" && fieldErrorMsg("produto")}
            </div>
            {brindeSelect === "Outro" && (
              <div className={`${fieldClass("produto")} especifique-field`}>
                <FieldLabel icon={Package}>Especifique o Produto *</FieldLabel>
                <input
                  value={brinde.produto}
                  onChange={(e) => setB("produto", e.target.value)}
                  placeholder="Ex: Chaveiro, Squeeze..."
                />
                {fieldErrorMsg("produto")}
              </div>
            )}
            <div className="field">
              <FieldLabel icon={Tag}>Tamanho / Detalhe</FieldLabel>
              <input value={brinde.tamanho_detalhe} onChange={(e) => setB("tamanho_detalhe", e.target.value)} />
            </div>
            <div className={fieldClass("quantidade")}>
              <FieldLabel icon={Hash}>Quantidade *</FieldLabel>
              <QuantityStepper value={brinde.quantidade} onChange={(v) => setB("quantidade", v)} min={1} />
              {fieldErrorMsg("quantidade")}
            </div>
          </div>

          <TagInput
            label="Tipo de Personalização"
            icon={Sparkles}
            placeholder="Ex: Bordado, Silk, DTF..."
            value={brinde.tipo_personalizacao}
            onChange={(v) => setB("tipo_personalizacao", v)}
          />
          <TagInput
            label="Local da Personalização"
            icon={MapPin}
            placeholder="Ex: Frente, Lateral, Tampa..."
            value={brinde.local_personalizacao}
            onChange={(v) => setB("local_personalizacao", v)}
          />

          <div className="field" style={{ marginTop: 12 }}>
            <FieldLabel icon={MessageSquare}>Observação</FieldLabel>
            <textarea
              rows={2}
              placeholder="Descreva observações importantes sobre este item..."
              value={brinde.observacao}
              onChange={(e) => setB("observacao", e.target.value)}
            />
          </div>
        </>
      )}

      <div className="actions-row">
        {editingItem && (
          <button type="button" className="secondary" onClick={onCancelEdit} disabled={saving}>
            <X size={16} /> Cancelar
          </button>
        )}
        <button className="primary" type="submit" disabled={saving}>
          {editingItem ? (
            <>
              <Save size={16} /> {saving ? "Salvando..." : "Salvar Alterações"}
            </>
          ) : (
            <>
              <Plus size={16} /> {saving ? "Adicionando..." : "Adicionar à Lista"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
