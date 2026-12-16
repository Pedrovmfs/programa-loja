// Ficha Técnica de Brinde — Opção A: uma ficha por item, com campos editáveis
// de personalização (em vez das opções fixas de checkbox usadas no
// vestuário, já que brinde aceita qualquer tag digitada, sem lista fechada).
import { Document, Paragraph, TextRun, Table } from "docx";
import type { Item, Pedido } from "../../types.js";
import * as S from "./shared.js";
import { subOsLabel } from "./fichaTecnica.js";
import { loadLogoBuffer } from "./logo.js";

function tagsText(tags: string[] | null): string {
  return tags && tags.length > 0 ? tags.join(", ") : "—";
}

export function buildFichaTecnicaBrindeDoc(pedido: Pedido, item: Item): Document {
  const subOsText = pedido.os_number && item.sub_os ? subOsLabel(pedido.os_number, item.sub_os) : "—";
  const logoBuffer = loadLogoBuffer();

  const children: (Paragraph | Table)[] = [];

  children.push(S.buildHeader(logoBuffer, "Ficha Técnica de Brinde"));
  children.push(S.orangeDivider());

  children.push(
    S.infoTable([
      [
        ["Nº OS", subOsText],
        ["Vendedor", pedido.vendedor ?? ""],
        ["Prioridade", pedido.prioridade === "urgente" ? "Urgente" : "Normal"],
      ],
      [
        ["Cliente", pedido.cliente],
        ["Data", new Date().toLocaleDateString("pt-BR")],
        ["Entrega", pedido.data_entrega ?? ""],
      ],
    ])
  );
  children.push(S.spacer(140));

  // 1. DADOS DO BRINDE
  children.push(S.sectionBanner("1. Dados do Brinde"));
  children.push(S.spacer(100));
  children.push(
    S.infoTable([
      [["Produto", item.produto]],
      [["Tamanho / Detalhe", item.tamanho_detalhe ?? ""]],
      [["Quantidade", String(item.quantidade ?? 0)]],
    ])
  );
  children.push(S.spacer(130));

  // 2. PERSONALIZAÇÃO
  children.push(S.sectionBanner("2. Personalização"));
  children.push(S.spacer(100));
  children.push(
    S.infoTable([
      [["Tipo de Personalização", tagsText(item.tipo_personalizacao)]],
      [["Local da Personalização", tagsText(item.local_personalizacao)]],
    ])
  );
  children.push(S.spacer(130));

  // 3. ARTE / ESTAMPA
  children.push(S.sectionBanner("3. Arte / Estampa"));
  children.push(S.spacer(140));
  children.push(S.pasteBox(S.CONTENT_WIDTH_DXA, "COLE A ARTE AQUI"));
  children.push(S.spacer(130));

  // 4. OBSERVAÇÕES IMPORTANTES
  children.push(S.sectionBanner("4. Observações Importantes"));
  children.push(S.spacer(140));
  children.push(S.observacaoBox(item.observacao ?? ""));
  children.push(S.spacer(130));

  // 5. RESPONSÁVEIS
  children.push(S.sectionBanner("5. Responsáveis"));
  children.push(S.spacer(140));
  children.push(
    S.dataTable({
      headers: ["", "NOME", "DATA"],
      rows: [
        ["Arte / Criação", "", ""],
        ["Produção", "", ""],
        ["Conferência Final", "", ""],
      ],
      colWidths: [3067, 5419, 2301],
      headerFill: S.INK,
    })
  );
  children.push(S.spacer(150));

  children.push(S.footerBar());

  return new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: S.PAGE_WIDTH_DXA, height: 16839 },
            margin: { top: S.MARGIN_DXA, bottom: S.MARGIN_DXA, left: S.MARGIN_DXA, right: S.MARGIN_DXA },
          },
        },
        children,
      },
    ],
  });
}
