# Mensura · Landing page e lista de espera

```
site/index.html                      landing page + pop-up da lista de espera (arquivo único, sem build)
site/vendor/gsap/                    GSAP 3.15 (animações), local
site/img/                            fotos do Wikimedia Commons (créditos em credits.json e no rodapé)
backend/Code.gs                      Apps Script que envia o e-mail de confirmação
operacao/qr.html                     gera um QR por canal de divulgação
operacao/registro-divulgacao.csv     onde divulgaram e para quantas pessoas
CLAUDE.md / AGENTS.md                regras do projeto (o que pode e o que não pode prometer)
PROGRESSO.md                         estado atual, arquitetura e pendências
```

Rodar localmente: `python -m http.server 5500 --directory site` → http://localhost:5500 (em localhost tudo grava com origem `teste`).

## 1. Backend
**Banco (Supabase, projeto "mensura")**: tabelas `inscricoes` e `eventos` já criadas, com RLS (a página só insere).
A chave publicável e a URL ficam no objeto `CONFIG` de `site/index.html`.

**E-mail de confirmação (Apps Script)**: quando entra uma inscrição com e-mail, o Supabase chama o Apps Script, que envia pelo Gmail.
1. No projeto do Apps Script, substitua o código por `backend/Code.gs` e salve.
2. Configurações do projeto → Propriedades do script → adicione `SEGREDO` com o valor de `backend/segredo.local.txt` (arquivo local, fora do git).
3. Selecione `testarEnvio` e clique em Executar (autorize o Gmail). Chega um e-mail de teste para você.
4. Implantar → Gerenciar implantações → editar (lápis) → Versão: **Nova versão** → Implantar. A URL `.../exec` continua a mesma.

## 2. Publicar (grátis)
- **Netlify Drop**: arraste a pasta `site/` em app.netlify.com/drop.
- **GitHub Pages**: suba só a pasta `site/` num repositório público e ative Pages.

Nunca suba a planilha, exportações de cadastros ou prints com contatos.

## 3. Divulgar e medir
- Cada canal ganha um link próprio: `https://mensura-mvp.netlify.app/?origem=nome-do-canal` (ex.: `sebrae-oficina-out`, `whatsapp-lojistas-centro`, `presencial-feira`).
- Gere o QR em `operacao/qr.html` e mostre na tela do celular na abordagem direta.
- Para cada canal, registre uma linha em `operacao/registro-divulgacao.csv` com o **alcance aproximado** (membros do grupo, pessoas na oficina, pessoas abordadas).
- Turma, amigos e família: usem `?origem=teste`. Essa linha não conta como demanda.
- No Supabase (SQL Editor), `select * from privado.resumo_funil;` mostra por origem: **viram** (visitantes únicos) → **clicaram** → **abriram o form** → **cadastraram**.
- Taxa de conversão para o relatório: `cadastros ÷ alcance aproximado do canal` (denominador do CSV), além de `cadastros ÷ visitantes`.

A pergunta qualificadora ("de quantos fornecedores você compra?") alimenta a análise de mercado: quem compra de 1 só fornecedor tem menos motivo para comparar (A5, Parte 3 e afirmação 1 da Parte 5).

## LGPD
- Coletamos o mínimo: um contato, uma resposta e o aceite.
- Uso exclusivo: avisar quando o teste abrir. Não compartilhar, não usar para outra coisa.
- Pedido de exclusão: no SQL Editor, `delete from public.inscricoes where contato = '...';`.
- Ao fim do projeto, apaguem os dados: `truncate public.inscricoes;`.
