# Mensura · progresso e passagem de bastão

Arquivo vivo. Quem trabalhar no projeto (pessoa ou agente de código) **lê isto primeiro**, junto com `CLAUDE.md`
(regras do que pode e não pode aparecer na página), e **atualiza a seção "Estado atual" ao terminar**.

Última atualização: 2026-10-29

## Como rodar localmente
- Servidor estático na porta 5500: `python -m http.server 5500 --directory site` → http://localhost:5500/?origem=teste
  (no Claude Code desktop, a configuração "site" em `.claude/launch.json` faz isso).
- Em localhost (ou abrindo o arquivo direto) a página grava tudo com `origem = "teste"` automaticamente.
  Depois de testar, apagar: `delete from public.inscricoes where origem='teste'; delete from public.eventos where origem='teste';`
- Sem build: a página é um arquivo só, `site/index.html`. GSAP fica local em `site/vendor/gsap/` (v3.15.0).

## Arquitetura
| Parte | Onde | O que faz |
| --- | --- | --- |
| Landing | `site/index.html` | Página + pop-up (`<dialog id="modal">`) da lista de espera. Config no objeto `CONFIG` no topo do script. |
| Banco | Supabase, projeto **mensura** (`rihvupejdslfuwysmzdq`, sa-east-1) | `public.inscricoes` (contato, tipo_contato, fornecedores, origem, visitante, consentimento) e `public.eventos` (view, cta_click, form_open, form_start). |
| Acesso | RLS | A chave publicável só **insere**; ninguém lê pela API. Contato duplicado (mesmo e-mail/WhatsApp) volta 409 e a página mostra "Você já estava na lista". |
| E-mail | gatilho `privado.pedir_email_confirmacao` → `backend/Code.gs` (Apps Script) | Inscrição com e-mail dispara `net.http_post` para o Apps Script, que envia a confirmação pelo Gmail `mensuralive@gmail.com` (limite 100/dia). WhatsApp não recebe mensagem automática (regra do projeto). |
| Funil | `select * from privado.resumo_funil;` no SQL Editor | viram → clicaram → abriram o form → cadastraram, por origem. |
| Segredo | `backend/segredo.local.txt` (no .gitignore) | Mesmo valor de `privado.config` chave `segredo`; vai em Propriedades do script `SEGREDO`. |

## Estado atual
Feito:
- [x] Projeto Supabase "mensura" criado, tabelas + RLS + gatilho de e-mail + view do funil (migrations `lista_de_espera`, `pg_net_no_schema_extensions`).
- [x] Inscrição pelo pop-up testada: grava em `inscricoes`; eventos chegam em `eventos`.
- [x] Landing redesenhada (tom sóbrio, azul-marinho, General Sans), bússola mantida no hero lendo o cursor.
- [x] Hero refeito a partir de uma referência do usuário (moldura clara arredondada, menu no topo, selo acima do título,
      título fino, botão branco elevado, painéis do produto à direita). Os painéis mostram: gráfico interativo do custo total
      da luva (passar o cursor), aviso de reposição e a bússola com "R$ 16,40" (exemplo ilustrativo).
      A prova social da referência ("30+ times") virou "4 conversas com quem compra" (dado real das entrevistas); nada de número inventado.
      O inspetor da taste-skill reprova selo, sombras e botão com sombra: são escolha do usuário, rodar com
      `--allow eyebrow,shadow,button-fx,hairline` (o separador dos cards de preço também vem da referência).
- [x] Pop-up de inscrição (abre por todos os botões "Entrar na lista de espera"; o cartão da seção final pré-preenche o contato).
- [x] GSAP instalado e usado (título com máscara, entradas por seção, parallax na foto do perfil).
- [x] Skills instaladas: impeccable (`.claude/skills/impeccable`), taste-skill (`.agents/skills/design-taste-frontend`).

Pendente (precisa de pessoa):
- [ ] **Apps Script:** colar o novo `backend/Code.gs` no projeto atual, criar a propriedade `SEGREDO`
      (valor em `backend/segredo.local.txt`), rodar `testarEnvio` uma vez para autorizar o Gmail, e em
      Implantar → Gerenciar implantações → editar → **Nova versão** (mantém a mesma URL `/exec`).
- [ ] Testar uma inscrição real com e-mail próprio (`?origem=teste`) e conferir se o e-mail chega.
- [x] Publicado no Netlify (2026-10-29). Arrastar a **pasta `site` inteira** (com `img/` e `vendor/`), não só o `index.html`.
- [x] Commit `8c2bd6b` em `main` (não enviado ao GitHub). O binário do impeccable ficou fora do git: em outra máquina, rodar `npx impeccable install`.

- [x] Inspetor da taste-skill: 0 FAIL em 1440/768/390
      (`node .claude/skills/design-taste-frontend/scripts/inspect.mjs site/index.html`; capturas em `.taste-skill/inspect/`).
      Avisos que ficaram: 19 tamanhos de fonte (parte vem dos fragmentos de interface), nenhum vídeo, um respiro antes da chamada final.
- [x] Copy sem nicho (pedido do usuário em 2026-10-29): a página fala com "negócios que cotam preços e compram material
      de fornecedores". Saíram clínica, loja de roupas, artista e costureira (textos, abas e fotos). Itens do quadro e do
      gráfico agora são genéricos (caixa de papelão, fita, etiqueta, toner…), com os mesmos números ilustrativos.
- [x] "O que o Mensura faz": as chaves começam desligadas e ligam uma a uma conforme a rolagem (ScrollTrigger, desligam ao
      voltar). Sem GSAP ou com movimento reduzido, começam ligadas.
- [x] "Quanto custa" em dois cards (ideia do componente React pricing-02 recriada em HTML/CSS/GSAP, porque o site não tem
      build): "Do jeito de hoje" e "Com o Mensura" (recomendado, borda animada, lista com ✓, entrada deslizando).
- [x] "Para quem é" virou foto + lista de situações (quem compra, o que, de quem, onde anota). Rodapé novo, claro como o hero.
- [x] Fotos: caderno, caixas na prateleira, almoxarifado e estoque (Wikimedia Commons, créditos no rodapé).
- [x] Faixa de fotos reduzida a duas (caderno e reposição), menores e lado a lado. Quadro "Cada item, comparado" com só
      3 itens (etiqueta, caixa de papelão aberta, toner): R$ 151,90 no total, R$ 29,30 a menos que pelo menor preço de etiqueta.
- [x] Faixa de fotos removida e linha de créditos tirada do rodapé (pedido do usuário).
- [x] Cores: uma escala única de azul (`--blue-50` a `--blue-900`, mesmo tom do azul da marca) no `:root`; o azul-marinho quase
      preto saiu. Cinzas e tinta levemente azulados. Laranja (fornecedor A), amarelo (repor), verde e vermelho (status) ficam.
- [x] Espaçamento: `--gap-section` menor e uniforme; sem vãos duplos entre seções.
- [x] Profundidade: todas as seções viram painéis com a moldura do hero (`--edge`, `--radius-panel`, `--depth`,
      `--depth-dark`) sobre o fundo `--frame-bg`. Marca do rodapé escurecida para 4,5:1.
- [x] "O que o Mensura faz": faixas ligadas alternam só azul (`--accent`) e cinza (`--surface-2`).
- [x] Cartão "4 conversas com quem compra" removido do hero; foto das caixas (CC BY-SA) saiu do projeto e dos créditos.
- [ ] **E-mail de confirmação BLOQUEADO (2026-10-29):** o usuário está sem acesso à conta Google do Mensura, dona do
      Apps Script. Teste do Supabase → URL do script respondeu `{"ok":true}` (código antigo ainda no ar). Saídas:
      (a) recuperar o acesso e seguir o README; ou (b) criar um Apps Script novo em outra conta Google, colar
      `backend/Code.gs`, criar `SEGREDO`, implantar como app da Web e trocar a URL em `privado.config`
      (`update privado.config set valor = '<nova url>' where chave = 'apps_script_url';`). Até lá, inscrições
      gravam no Supabase normalmente, só sem e-mail.
- [x] Licença das fotos: crédito discreto num "Créditos das fotos" recolhível no fim do rodapé (escolha do usuário).
      Ao trocar ou incluir fotos CC BY / CC BY-SA, atualizar esse bloco.
- [x] Google Analytics (tag `G-JZ3VELH2GP`) no `<head>` do `site/index.html` (2026-11-03). Conta tudo, inclusive
      localhost e `?origem=teste`: para relatório, filtrar por hostname `mensura-mvp.netlify.app` e excluir `origem=teste`.
      O funil oficial continua sendo `privado.resumo_funil` no Supabase.
- [x] Botões padronizados (2026-11-03): todos (`.btn` e `.btn-soft`) têm a borda azul girando do card recomendado de
      "Quanto custa" (`@property --giro` + `conic-gradient` no border-box; a cor do botão vem de `--fill`). Para no
      movimento reduzido. O inspetor acusa `gradient` nisso: é pedido do usuário.
- [x] Supabase: o projeto gratuito **pausa sozinho** depois de dias sem uso e aí a página não grava nada.
      Reativado em 2026-11-03 (painel → projeto mensura → Restore). Conferir de vez em quando.
- [x] Testado no navegador: pop-up abre, grava no Supabase, contato repetido mostra "Você já estava na lista". Linhas de teste apagadas.

Pendente (pode ser feito por agente):
- [ ] Reduzir a quantidade de tamanhos de fonte (meta: ~5 fora dos fragmentos de interface).
- [ ] Planilha antiga do Apps Script deixou de receber dados; decidir se exporta o histórico para o Supabase.

## Decisões tomadas (não reabrir sem motivo)
- Banco: Supabase (projeto novo, gratuito). E-mail: Gmail via Apps Script (sem domínio próprio, Resend não serve).
- Visual: sóbrio/corporativo, mantendo a bússola animada no hero.
- Formulário: 1 contato (WhatsApp ou e-mail) + "De quantos fornecedores você compra?" + consentimento. Nada além disso (LGPD).
- Fotos do universo dos clientes vêm do Wikimedia Commons, com crédito no rodapé (`site/img/credits.json`).

## Para outro agente de código
- Não colocar contatos reais em código, prints, relatórios ou nesta pasta.
- Não commitar `backend/segredo.local.txt`.
- Cada mudança na página: abrir em http://localhost:5500/?origem=teste e testar o pop-up.
- Ao terminar, atualizar "Estado atual" acima com o que foi feito e o que ficou faltando.
