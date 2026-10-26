# Mensura · Landing page e lista de espera

```
site/index.html                      landing page (arquivo único)
backend/Code.gs                      Apps Script que grava eventos e cadastros
operacao/qr.html                     gera um QR por canal de divulgação
operacao/registro-divulgacao.csv     onde divulgaram e para quantas pessoas
CLAUDE.md                            regras do projeto (o que pode e o que não pode prometer)
```

## 1. Backend (planilha privada)
1. Crie uma Planilha Google **na conta de vocês, sem compartilhar**. Nome sugerido: `Mensura · lista de espera (PRIVADO)`.
2. Extensões → Apps Script. Cole o conteúdo de `backend/Code.gs` e salve.
3. Selecione a função `setup` e clique em Executar (autorize). Isso cria as abas `eventos`, `cadastros` e `resumo`.
4. Implantar → Nova implantação → tipo **App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**. Copie a URL `.../exec`.
5. Em `site/index.html`, preencha no objeto `CONFIG`:
   - `endpoint`: a URL `.../exec`
   - `contatoLGPD`: e-mail ou WhatsApp para pedidos de exclusão

Com `endpoint` vazio a página funciona em modo de teste: nada é enviado, os eventos aparecem só no console.

## 2. Publicar (grátis)
- **Netlify Drop**: arraste a pasta `site/` em app.netlify.com/drop.
- **GitHub Pages**: suba só a pasta `site/` num repositório público e ative Pages.

Nunca suba a planilha, exportações de cadastros ou prints com contatos.

## 3. Divulgar e medir
- Cada canal ganha um link próprio: `https://mensura-mvp.netlify.app/?origem=nome-do-canal` (ex.: `sebrae-oficina-out`, `whatsapp-lojistas-centro`, `presencial-feira`).
- Gere o QR em `operacao/qr.html` e mostre na tela do celular na abordagem direta.
- Para cada canal, registre uma linha em `operacao/registro-divulgacao.csv` com o **alcance aproximado** (membros do grupo, pessoas na oficina, pessoas abordadas).
- Turma, amigos e família: usem `?origem=teste`. Essa linha não conta como demanda.
- A aba `resumo` mostra por origem: **viram** (visitantes únicos) → **clicaram** → **cadastraram**.
- Taxa de conversão para o relatório: `cadastros ÷ alcance aproximado do canal` (denominador do CSV), além de `cadastros ÷ visitantes`.

A pergunta qualificadora ("de quantos fornecedores você compra?") alimenta a planilha de mercado: quem compra de 1 só fornecedor tem menos motivo para comparar (A5, Parte 3 e afirmação 1 da Parte 5).

## LGPD
- Coletamos o mínimo: um contato, uma resposta e o aceite.
- Uso exclusivo: avisar quando o teste abrir. Não compartilhar, não usar para outra coisa.
- Pedido de exclusão: apagar a linha na aba `cadastros`.
- Ao fim do projeto, apaguem a aba `cadastros`.
