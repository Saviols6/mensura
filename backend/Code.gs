/**
 * Mensura · backend da lista de espera (Google Apps Script).
 *
 * Grava numa planilha PRIVADA:
 *   - "eventos":   view, cta_click, form_start (sem dado pessoal)
 *   - "cadastros": contato + resposta da pergunta qualificadora (dado pessoal, LGPD)
 *   - "resumo":    funil por origem (viram → clicaram → cadastraram)
 *
 * Como publicar: ver README.md, seção "Backend".
 */

const ABAS = {
  eventos: ["data", "tipo", "origem", "visitante", "detalhe", "pagina"],
  cadastros: ["data", "contato", "fornecedores", "origem", "visitante", "consentimento"],
};
const TIPOS_EVENTO = ["view", "cta_click", "form_start"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const agora = new Date();
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (d.tipo === "signup") {
      if (!d.contato || d.consentimento !== true) return resposta({ ok: false });
      ss.getSheetByName("cadastros").appendRow([
        agora, limpa(d.contato, 120), limpa(d.fornecedores, 10), limpa(d.origem, 40), limpa(d.visitante, 60), "sim",
      ]);
    } else if (TIPOS_EVENTO.indexOf(d.tipo) !== -1) {
      ss.getSheetByName("eventos").appendRow([
        agora, d.tipo, limpa(d.origem, 40), limpa(d.visitante, 60), limpa(d.detalhe, 40), limpa(d.pagina, 80),
      ]);
    }
    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// Evita injeção de fórmula: "+5581..." ou "=..." viraria fórmula na planilha.
function limpa(v, max) {
  const s = String(v == null ? "" : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Rode uma vez pelo editor (Executar → setup) para criar as abas, o resumo e a atualização automática. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(ABAS).forEach(nome => {
    const aba = ss.getSheetByName(nome) || ss.insertSheet(nome);
    aba.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]]).setFontWeight("bold");
    aba.setFrozenRows(1);
  });
  if (!ss.getSheetByName("resumo")) ss.insertSheet("resumo", 0);

  // Remove a aba vazia padrão ("Página1" / "Sheet1")
  ["Página1", "Sheet1"].forEach(nome => {
    const aba = ss.getSheetByName(nome);
    if (aba && aba.getLastRow() === 0) ss.deleteSheet(aba);
  });

  // Recalcula o resumo a cada 30 min (sem duplicar o gatilho)
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === "atualizarResumo")
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("atualizarResumo").timeBased().everyMinutes(30).create();

  atualizarResumo();
}

/** Menu "Mensura" na planilha, para atualizar o resumo na hora. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Mensura").addItem("Atualizar resumo", "atualizarResumo").addToUi();
}

/**
 * Funil por origem calculado no script (sem fórmulas, funciona em qualquer idioma da planilha).
 * viram = visitantes únicos; clicaram = visitantes únicos que clicaram; cadastraram = linhas em "cadastros".
 */
function atualizarResumo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const eventos = ss.getSheetByName("eventos").getDataRange().getValues().slice(1);
  const cadastros = ss.getSheetByName("cadastros").getDataRange().getValues().slice(1);

  const porOrigem = {};
  const linha = o => porOrigem[o] || (porOrigem[o] = { viram: new Set(), clicaram: new Set(), cadastraram: 0 });
  eventos.forEach(([, tipo, origem, visitante]) => {
    if (!origem) return;
    if (tipo === "view") linha(origem).viram.add(visitante);
    if (tipo === "cta_click") linha(origem).clicaram.add(visitante);
  });
  cadastros.forEach(([, , , origem]) => { if (origem) linha(origem).cadastraram++; });

  const taxa = (a, b) => (b ? a / b : "");
  const linhas = Object.keys(porOrigem).sort().map(o => {
    const x = porOrigem[o];
    return [o, x.viram.size, x.clicaram.size, x.cadastraram, taxa(x.cadastraram, x.clicaram.size), taxa(x.cadastraram, x.viram.size)];
  });

  const r = ss.getSheetByName("resumo");
  r.clear();
  r.getRange("A1:F1").setValues([[
    "origem", "viram (visitantes únicos)", "clicaram no botão", "cadastraram", "clique → cadastro", "visita → cadastro",
  ]]).setFontWeight("bold");
  if (linhas.length) {
    r.getRange(2, 1, linhas.length, 6).setValues(linhas);
    r.getRange(2, 5, linhas.length, 2).setNumberFormat("0.0%");
  }
  r.getRange("H1").setValue("Ignore a linha \"teste\" (turma, amigos e família não contam como demanda).");
  r.getRange("H2").setValue("Atualizado em " + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), "dd/MM/yyyy HH:mm"));
  r.setFrozenRows(1);
  r.autoResizeColumns(1, 6);
}
