# Blog — Adam Gabriel Garcia de Souza

Blog pessoal em português sobre **Infraestrutura como Código, NixOS e DevOps na educação**, fiel ao PCCT "Otimização do Gerenciamento de Ambientes de TI em Instituições de Ensino com NixOS e Nix Flakes" (IFAM Campus Maués, 2025). HTML, CSS e JavaScript puros — sem framework, sem build, pronto para GitHub Pages (branch `main`, pasta `/`).

## Como rodar localmente

```sh
python3 -m http.server 8000
# abra http://localhost:8000
```

Abrir `index.html` direto do sistema de arquivos não funciona para os posts (o fetch de JSON exige um servidor).

## Como publicar no GitHub Pages

1. Envie o conteúdo para o repositório `blog` (branch `main`, raiz).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.
3. O site fica em `https://adamgabriel1.github.io/blog/`. O `.nojekyll` já está incluído.
4. O tema já é salvo em `localStorage` e o script inline no `<head>` evita flash de tema errado.

## Como adicionar um post

Edite `posts/posts.json` e adicione um objeto no início do array `posts` (a listagem ordena por `data` decrescente):

```json
{
  "slug": "meu-novo-post",
  "titulo": "Título do post",
  "data": "2026-01-15",
  "resumo": "Resumo curto usado na listagem e na meta description.",
  "tags": ["NixOS"],
  "conteudo": "Conteúdo em **Markdown**...",
  "autor": "Adam Gabriel Garcia de Souza",
  "tempoLeitura": "6 min",
  "destaque": false
}
```

Depois atualize `feed.xml` com um `<item>` equivalente. O `conteudo` aceita: títulos `#` a `####`, parágrafos, listas `-` e `1.`, citações `>`, código em bloco ```` ``` ````, código inline, negrito, itálico, links e separadores `---`. Todo HTML de entrada é escapado antes da formatação.

## Schema dos dados

`posts/posts.json`: `{ "posts": [ { slug, titulo, data (AAAA-MM-DD), resumo, tags[], conteudo (Markdown), autor, tempoLeitura, destaque (bool) } ] }`.

`config.json` não existe aqui de propósito: o blog não usa seções comutáveis (isso é do template do portfólio).

## Por que parser Markdown embutido (e não `marked` via CDN)?

Sem build e sem dependência externa: um parser próprio de ~120 linhas (`js/md.js`) cobre o subconjunto usado nos posts, não pode quebrar por mudança de versão de CDN e mantém a página leve. Se um dia o Markdown dos posts ficar complexo, troque por `marked` com **versão fixa** (ex.: `marked@12.0.2`).

## Estrutura

```
index.html   # listagem (destaques + todos os posts)
post.html    # renderiza 1 post via ?post=slug (title/meta/OG por post)
404.html     # página não encontrada
feed.xml     # RSS 2.0
css/styles.css  js/md.js (parser)  js/app.js (tema + render)
posts/posts.json
.nojekyll  .gitignore  CHECKLIST.md
```
