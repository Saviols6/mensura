/**
 * Mensura · e-mail de confirmação da lista de espera (Google Apps Script).
 *
 * As inscrições e o funil ficam no Supabase (projeto "mensura"). Quando entra uma
 * inscrição com e-mail, um gatilho do banco chama este Web App, que envia a
 * confirmação a partir da conta Google dona do script (limite do Gmail: 100/dia).
 *
 * Configuração: Configurações do projeto → Propriedades do script → SEGREDO
 * (mesmo valor de privado.config 'segredo' no Supabase; ver backend/segredo.local.txt).
 */

const REMETENTE = "Mensura";
const CONTATO_LGPD = "mensuralive@gmail.com";

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const segredo = PropertiesService.getScriptProperties().getProperty("SEGREDO");
    if (!segredo || d.segredo !== segredo) return resposta({ ok: false });
    if (d.tipo !== "confirmacao" || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || "")) return resposta({ ok: false });

    MailApp.sendEmail({
      to: d.email,
      name: REMETENTE,
      replyTo: CONTATO_LGPD,
      subject: "Você está na lista de espera do Mensura",
      htmlBody: corpoHtml(),
      body: corpoTexto(),
    });
    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false });
  }
}

function corpoTexto() {
  return [
    "Olá!",
    "",
    "Sua inscrição na lista de espera do Mensura foi confirmada.",
    "",
    "O Mensura ainda está em construção. Quando o teste grátis abrir, a gente te avisa por este e-mail, começando por Pernambuco.",
    "",
    "Seu contato serve só para esse aviso. Para sair da lista e apagar seus dados, é só responder este e-mail.",
    "",
    "Equipe Mensura",
  ].join("\n");
}

function corpoHtml() {
  return '<div style="font-family:Arial,Helvetica,sans-serif;color:#0f1b2d;max-width:520px;margin:0 auto;padding:24px;line-height:1.6">'
    + '<p style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#1f3a63;margin:0 0 16px"><b>Mensura</b> · Cotação inteligente</p>'
    + '<h1 style="font-size:22px;margin:0 0 12px">Você está na lista de espera.</h1>'
    + '<p style="margin:0 0 12px">O Mensura ainda está em construção. Quando o teste grátis abrir, a gente te avisa por este e-mail, começando por Pernambuco.</p>'
    + '<p style="margin:0 0 24px;color:#4a5568">Seu contato serve só para esse aviso. Para sair da lista e apagar seus dados, é só responder este e-mail.</p>'
    + '<p style="margin:0;color:#4a5568">Equipe Mensura</p>'
    + '</div>';
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Rode uma vez pelo editor (Executar → testarEnvio) para autorizar o envio de e-mail. */
function testarEnvio() {
  MailApp.sendEmail({ to: Session.getActiveUser().getEmail(), name: REMETENTE, subject: "Teste · confirmação Mensura", htmlBody: corpoHtml(), body: corpoTexto() });
}
