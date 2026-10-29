# Mensura — Regras de trabalho

Projeto acadêmico (Design Thinking 2026.2) de Gabriel Dutra Chaves e Sávio Giovani.
Mensura é um app de **cotação inteligente** para quem compra material em pequeno negócio.
Fonte da verdade: `A5_Negocio_Gabriel_Savio.pdf` (A5) e `CP1_Relatorio` (CP1). Se houver conflito, vale o A5 (mais recente).
**Leia também `PROGRESSO.md`** (estado atual, arquitetura, pendências) e atualize-o ao terminar.

## Idioma e tom
- Tudo em português do Brasil, linguagem de balcão: direta, sem jargão de startup ("procurement", "SaaS", "B2B" não aparecem para o público).
- Falar com quem compra ("você"), não com investidor.

## Público (A5, Parte 1)
- Responsáveis por compras em pequenos negócios (MEI/ME) e autônomos que compram o próprio material:
  P1 clínica odontológica (secretária usa, dentista paga), P2 loja de roupas, P3 artista, P5 costureira.
- **Fora:** representante comercial (P4) — compra direto de fábrica e não mostrou interesse.
- Começo em Pernambuco.

## Dores que a comunicação pode usar (com evidência)
- D1 tempo excessivo (P3 perde manhã ou tarde; P1 parte do dia da secretária; P2 revisão a cada ~15 dias)
- D2 sem ferramenta de comparação — decide por experiência/relacionamento (P1, P2, P3, P5)
- D3 preço não basta — frete, prazo e confiança pesam igual (P1, P2, P3, P5)
- D4 informação espalhada em planilha e caderno; D5 reposição urgente "no olhômetro"; D7 achou mais barato depois

## O que PODE ser prometido (fica no MVP)
- A1 fornecedores e preços de cada item num lugar só
- A2 alerta de reposição antes do item acabar
- A3 comparação por custo total (preço + frete + prazo)
- A4 alerta de queda ou alta de preço
- C1 efeito das compras no caixa e economia gerada
- Onboarding assistido no 1º mês; suporte por WhatsApp

## O que NUNCA pode aparecer (cortado ou não validado)
- Busca automática / scraping de preços em sites — o app só conhece o que o usuário registra
- Marketplace ou fornecedores vendendo pelo app
- Motor de precificação / sugestão de preço de venda
- **Previsão** de fluxo de caixa (mostrar efeito no caixa pode; prever não)
- IA generativa, recomendação "inteligente" automática, notificação por WhatsApp como recurso
- Números de economia, depoimentos ou citações inventados. Exemplos numéricos sempre marcados como ilustrativos.

## Preço
- R$ 39,90/mês com teste grátis — é **hipótese** (A5, Parte 5, afirmação 2). Na página: "preço previsto".

## Lista de espera e LGPD
- Pedir o mínimo: 1 contato (WhatsApp ou e-mail) + 1 pergunta qualificadora + consentimento.
- Pergunta qualificadora: "De quantos fornecedores diferentes você compra?" — mede o que o A5 diz que importa
  (quem compra de mais de um fornecedor e trocaria por preço).
- A página deixa claro que é lista de espera de produto em construção.
- Contatos ficam no Supabase (projeto "mensura", tabela `inscricoes`, leitura bloqueada por RLS), **fora de qualquer arquivo entregue ou commitado**. Uso exclusivo para o retorno prometido.
- E-mail de confirmação automático só para quem deixou e-mail (via Apps Script/Gmail). Nada automático por WhatsApp.
- Nunca colocar contatos reais em código, prints, relatórios ou nesta pasta.

## Medição
- Funil: viram (visitantes únicos) → clicaram no botão → se cadastraram, por origem (`?origem=`).
- Cada canal de divulgação ganha sua própria `origem` e uma linha em `operacao/registro-divulgacao.csv` com alcance aproximado.
- Colegas de turma, amigos e família **não contam**: usar `?origem=teste` e descartar essa linha.
- Taxa de conversão só é reportada com o denominador (alcance aproximado do canal).

## Estrutura
- `site/index.html` — a landing page (arquivo único, sem build) com o pop-up da lista de espera. Configuração no objeto `CONFIG` no topo do script. GSAP local em `site/vendor/gsap/`, fotos em `site/img/` (créditos em `credits.json`).
- Supabase "mensura" — tabelas `inscricoes` e `eventos`; funil em `privado.resumo_funil`.
- `backend/Code.gs` — Google Apps Script que só envia o e-mail de confirmação (chamado pelo gatilho do Supabase).
- Preview local: `python -m http.server 5500 --directory site` → http://localhost:5500/?origem=teste
- `operacao/` — registro de divulgação e gerador de QR por canal.
- Publicado em https://mensura-mvp.netlify.app (Netlify Drop: atualizar arrastando a pasta `site/` em Deploys).
