# Agenda Tech Brasil

https://github.com/user-attachments/assets/40f47da8-5997-4aaa-b22e-96c78eaef702

🔗 **Acesse:** https://agenda-tech-brasil-site.js.org

**Agenda Tech Brasil** é um projeto que lista eventos técnicos em várias áreas da tecnologia, como desenvolvimento, cloud computing, e mais! Este projeto utiliza [Next.js](https://nextjs.org) e dados dinâmicos carregados de um arquivo JSON da agenda tech brasil.

## 🚀 Funcionalidades

- Listagem de eventos técnicos com informações detalhadas:
  - Tipo de evento (presencial, online ou híbrido)
  - Localização, data e tempo relativo ("em 3 dias", "acontecendo agora")
  - Banner do evento (campo `imagem` do JSON) com visualização ampliada
- Busca livre por nome, cidade ou estado, além dos filtros de ano, mês, tipo e período
- Seção "Próximos eventos" com atalho até o card
- **Adicionar à agenda** em cada evento: Google Agenda, Outlook ou arquivo `.ics` (Apple Calendar)
- **Exportar agenda**: assinar todos os eventos no Google Agenda (feed que se atualiza sozinho) ou baixar os eventos filtrados em `.ics`
- Link compartilhável por evento (`/#id-do-evento`)
- Abas Todos / Próximos / Este mês, sumário de meses e botão Topo/Hoje
- Tema claro, escuro ou do sistema; contraste WCAG AA
- SEO com dados estruturados de eventos (schema.org), sitemap e `llms.txt`

---

## 📖 API e calendários

| Rota | O que faz | GitHub Pages | Vercel |
| --- | --- | :---: | :---: |
| `/api/docs` | Swagger UI e Scalar | ✅ | ✅ |
| `/calendar.ics` | Feed iCalendar com todos os eventos (usado no "Assinar no Google Agenda") | ✅ | ✅ |
| `/api/events` | Eventos em JSON com filtros (`year`, `type`, `month`, `location`…) | ❌ | ✅ |
| `/api/calendar` | Feed `.ics` filtrável, ex.: `?uf=SP&type=presencial&upcoming=true` | ❌ | ✅ |

- Produção: https://agenda-tech-brasil-site.js.org/api/docs
- Local: http://localhost:3000/api/docs

O "Try it out" do Swagger sempre aponta para o servidor em que a página está aberta.

---

## ☁️ Deploy

O mesmo código funciona em dois alvos (veja `next.config.mjs`):

- **GitHub Pages** (atual, domínio js.org na raiz): export estático via GitHub Actions. O `actions/configure-pages` injeta `output: "export"` no `next.config.mjs` (mantenha as propriedades como `chave: valor`), e as rotas dinâmicas `/api/events` e `/api/calendar` são removidas antes do build.
- **Vercel**: detectado pela variável `VERCEL=1`; roda com servidor e todas as rotas `/api/*` funcionam.

### Usar o domínio js.org na Vercel

1. Importe o repositório na Vercel e adicione o domínio `agenda-tech-brasil-site.js.org` em *Settings → Domains*.
2. Abra um PR no [js-org/js.org](https://github.com/js-org/js.org) alterando a linha do projeto em `cnames_active.js` para:

   ```js
   "agenda-tech-brasil-site": "cname.vercel-dns.com", // noCF
   ```

3. Depois do merge do PR, a Vercel valida o domínio e emite o HTTPS.

---

## 🛠️ Tecnologias Utilizadas

- **Next.js**: Framework React para aplicações web modernas.
- **TypeScript**: Suporte para tipagem estática.
- **GitHub Pages / Vercel**: Hospedagem e deploy contínuo.
- **JSON Dinâmico**: Carregamento de dados diretamente de um banco de dados local `db.json`.

---

## 📦 Como Rodar o Projeto Localmente

1. Clone o repositório:

   ```bash
   git clone https://github.com/fabiobrasileiroo/agenda-tech-brasil-site.git
   cd agenda-tech-brasil-site
   ```

2. Instale as dependências:

   ```bash
   npm install
   # ou
   yarn install
   # ou
   pnpm install
   ```

3. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   # ou
   yarn dev
   # ou
   pnpm dev
   ```

4. Abra [http://localhost:3000](http://localhost:3000) no navegador para visualizar o projeto.
5. Como contribuir?
   [Link da estrutura do projeto](https://github.com/agenda-tech-brasil/agenda-tech-brasil-site/blob/main/STRUCTURE.md)

---

## 📚 Aprenda Mais Sobre Next.js

- [Documentação do Next.js](https://nextjs.org/docs)
- [Tutorial interativo do Next.js](https://nextjs.org/learn)
- [Repositório no GitHub](https://github.com/vercel/next.js)

---

## 🔗 Créditos e Dados do Projeto

Os dados dinâmicos exibidos no site são carregados de um arquivo `db.json` do projeto [AgendaTech]([https://github.com/abacatinhos/](https://github.com/agenda-tech-brasil/agenda-tech-brasil/blob/main/src/db/database.json)).

