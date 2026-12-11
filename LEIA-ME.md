# Site VitãoTub — guia rápido

Site estático (HTML + CSS + JS), pronto para o **GitHub Pages**. Não precisa instalar nada.

## Como publicar
1. Apague os arquivos antigos do repositório e envie **todo o conteúdo desta pasta** (inclusive o arquivo `.nojekyll`).
2. Mantenha o arquivo `CNAME` (`www.vitaotub.com`).
3. *Settings → Pages*: branch `main`, pasta `/ (root)`.

Endereços: `/` (início), `/produtos`, `/bio` (página de links, estilo linktree) — o GitHub Pages abre `bio.html` também como `/bio`.

> Abrindo os arquivos direto no navegador (sem publicar) tudo aparece, **mas o player de vídeo não toca dentro do popup**: o YouTube bloqueia vídeos incorporados em páginas abertas de arquivo (erro 153). Depois de publicado, o vídeo toca dentro do site.

## Atualizar sem mexer em código: `painel.html`
Abra `www.vitaotub.com/painel.html` (ou o arquivo no computador). Duas abas:
- **Produto** — cole o link, preencha nome/preço/foto/cupom. A loja e o logo são detectados pelo link. Copie o bloco e cole em `data/produtos.js`, logo abaixo de `itens: [`.
- **Vídeos** — cole os links dos vídeos e copie as listas prontas para `data/videos.js`.

## Seção "Meus Vídeos"
**Automático (padrão, sem API):** com `maisVistos: []` e `recentes: []` vazias em `data/videos.js`, o site pergunta ao YouTube a cada visita quais são os vídeos mais recentes e os mais populares do canal (só vídeos; lives e shorts ficam de fora). Se o YouTube não responder, mostra a lista "reserva" do mesmo arquivo.
**Manual (opcional):** para fixar vídeos específicos, cole os links (`https://youtu.be/...`) nas listas, uma linha por vídeo; a lista preenchida vale no lugar do automático. `recentes`: o mais novo primeiro (o 1º é o "Último vídeo" da `/bio`). Acrescente ` | Título` depois do link para o título aparecer sempre. O `painel.html` (aba Vídeos) monta as listas. Depois: *Commit changes* no GitHub.
Observação: no modo automático não aparece número de visualizações.

## Mediakit (seção "VitãoTub em números")
O site **não mostra números**: apresenta o que o mediakit contém e leva a marca ao PDF (`mediakit.pdf`, na mesma pasta do `index.html`).
**Para atualizar:** baixe o mediakit novo no YouTube Studio, renomeie para `mediakit.pdf` e substitua o arquivo no GitHub (*Add file → Upload files*, mesmo nome). O link do site não muda. Depois, em `data/canal.js`, troque a data em `mediakit.atualizadoEm`.
Atenção: tudo que estiver no PDF (inclusive contato) fica público.

## Vídeo de apresentação (topo da página inicial)
Em `assets/js/config.js`, campo `apresentacaoId`: cole só o ID do vídeo (o que vem depois de `v=` no link). Hoje: `AiokHrfAg0w`.
Todos os vídeos do site abrem num popup com botão de fechar. **Atenção:** se você abrir o site direto do arquivo (duplo clique no `index.html`), o YouTube bloqueia o player embutido e o popup mostra um aviso com o botão "Assistir no YouTube". Com o site publicado (https) o vídeo toca dentro do popup.

## Idioma (PT/EN) e tema (claro/escuro)
- O botão **PT / EN** e o botão de **tema** ficam no topo de todas as páginas (na `/bio`, no canto superior esquerdo). A escolha fica salva no navegador. Na primeira visita, o idioma segue o do navegador do visitante (português → PT; outros → EN). Dá para forçar com `?lang=en` ou `?lang=pt` no endereço.
- Os textos em inglês estão em `assets/js/i18n.js` (tabela "português → inglês"). Se mudar um texto em português nas páginas, atualize o par correspondente ali.
- Produtos: para traduzir um produto, acrescente `en: { nome: "...", descricao: "...", categoria: "..." }` ao bloco dele (os exemplos já têm). Sem isso, o texto em português aparece nas duas línguas.
- Políticas e Termos têm o texto em inglês dentro da própria página (blocos `l-pt` / `l-en`).
- O `painel.html` continua só em português (é uma ferramenta sua).

## Outros arquivos que você pode editar
| Quero… | Edite |
|---|---|
| Links das redes, link do canal, vídeo de apresentação | `assets/js/config.js` |
| Logo de uma loja (arquivo próprio) | `img/lojas/` + campo `logo` em `data/produtos.js` |
| Fotos de produtos próprias | `img/produtos/` |

O site não tem formulário de contato nem e-mail: o contato é por Telegram, Instagram e GitHub (seção "Vamos Conversar?").

## Observações
- Os logos das lojas são os ícones oficiais de cada site, carregados automaticamente pelo domínio (serviço de favicons do Google).
- `service-worker.js` é um arquivo de limpeza do app (PWA) antigo; pode ser apagado depois de alguns meses.
- Ícones: Font Awesome Free (CC BY 4.0).

## Página de projetos (`projetos.html`)
Mostra 4 cards: Site VitãoTub (GitHub), canal VitãoTub, canal Tutoriais Insolentes e FAP (Fedora Advantage Panel). Para editar textos, links ou chips, altere os blocos `<article class="proj">` no próprio `projetos.html` (a tradução em inglês fica em `assets/js/i18n.js`, na seção "projetos").

## Produtos: captura automática e dados manuais
**Como funciona:** você só cadastra o link (e o nome). Todo dia, e a cada alteração em `data/produtos.js`, o GitHub Actions (`.github/workflows/capturar-produtos.yml`) roda `scripts/capturar-produtos.mjs`, lê a página de cada produto (dados estruturados JSON-LD e tags og/product) e grava **foto, preço e descrição** em `data/produtos-auto.js` (arquivo gerado, não edite). Para rodar na hora: aba **Actions → Capturar dados dos produtos → Run workflow**. Também funciona local: `node scripts/capturar-produtos.mjs`.

**O que o site exibe**
- Produto normal: foto, preço e descrição capturados; o que você digitou fica como reserva se a captura falhar. O **nome** é sempre o que você digitou.
- Produto com **`manual: true`**: usa SÓ o que você digitou (nunca o capturado).
- Itens `exemplo: true` não são capturados.

**Como cadastrar dados manualmente** (loja bloqueia a captura, preço errado, foto ruim):
1. Abra `painel.html`, preencha link, nome, descrição, preço, foto etc. e marque **"Dados manuais"**.
2. Copie o bloco gerado (terá a linha `manual: true`) e cole em `data/produtos.js`, logo abaixo de `itens: [`.
3. Ou, num produto que já existe, apenas acrescente `manual: true,` e preencha `preco`, `imagem`, `descricao`.
Para voltar ao automático, apague a linha `manual: true`.

**Limites honestos:** lojas como Amazon, Shopee e Mercado Livre costumam bloquear robôs ou montar a página por JavaScript; nesses casos a captura falha, o site mantém o último dado capturado (ou o que você digitou) e o erro fica registrado em `data/produtos-auto.js`. O **preço** é o dado menos confiável (pode variar por região/oferta e mudar após a captura diária) — se o preço for crítico, use `manual: true`. A foto é carregada direto do endereço da loja; se sair do ar, o cartão mostra um ícone.
