# Changelog

Todas as mudanças relevantes deste projeto são documentadas aqui.
O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Adicionado

- Botão "Adicionar à agenda" em cada card: Google Agenda, Outlook e `.ics`.
- Menu "Exportar agenda": assinar o feed no Google Agenda, baixar os eventos filtrados ou copiar a URL do calendário.
- Rota estática `/calendar.ics` (funciona no GitHub Pages) e rota dinâmica `/api/calendar` com filtros (Vercel).
- Busca livre por nome, cidade ou estado.
- Seção "Próximos eventos" no topo e link compartilhável por evento (`/#id`).
- Visualização ampliada do banner do evento.
- `site.webmanifest`.
- Abas **Todos · Próximos · Este mês** com contagem e indicador animado.
- Sumário de meses na lateral (estilo Notion) no desktop e faixa de meses no celular, acompanhando a rolagem.
- Botão flutuante (RainbowButton) que segue a intenção da rolagem: "Topo" ao subir, "Hoje" ao descer; some perto do topo, com o card de hoje na tela e ao parar de rolar.
- Filtros agrupados por significado: **Quando** (ano, mês, período com atalhos e "De/Até"), **Onde** (estado) e **Formato** (chips).
- Tema **Claro · Escuro · Sistema**.
- Efeito cascata nos cards ao rolar e skeletons (shimmer) para imagens e carregamento.
- SEO: JSON-LD `Event` (schema.org) dos próximos eventos, `sitemap.xml`, `robots.txt`, `llms.txt` e metadados revisados.
- Swagger do site estático usa a API da Vercel no "Try it out" (CORS liberado em `/api/*`).

### Alterado

- Cards redesenhados mantendo a estrutura original: data em destaque, tempo relativo, tipo e ações no rodapé.
- Barra de filtros fixa com fundo desfocado; contagem de eventos por mês.
- Swagger/Scalar usam o servidor atual como primeiro servidor, para o "Try it out" funcionar em qualquer ambiente.
- `next.config.mjs` detecta a Vercel (`VERCEL=1`) e remove o `basePath` nesse caso.
- Fonte Inter carregada do próprio repositório (`next/font/local`), sem depender do Google Fonts no build.
- Links de contribuição apontam para a organização `agenda-tech-brasil`.
- Cards com borda neutra e hover sutil (véu de fundo), como no X; passado indicado por borda tracejada e imagem em cinza, sem reduzir o contraste do texto.
- Cores por formato: presencial azul, online verde, híbrido roxo, em selos legíveis nos dois temas.
- Logo oficial do Google Agenda no menu "Adicionar à agenda".
- Rodapé reorganizado (Projeto, Para devs, créditos).
- Dados frescos no navegador via API de conteúdo do GitHub (cache de 60s).

### Corrigido

- URLs de `imagem` com aspas ou `>` sobrando no fim agora são limpas antes de exibir.
- Conflito de `favicon.ico` (erro 500) e `site.webmanifest` inexistente (404).
- Classes de cor do selo de tipo não eram geradas pelo Tailwind (`src/lib` fora do `content`).
- Input de data com texto branco no tema claro (drawer mobile).
- Workflow do GitHub Pages remove as rotas de API dinâmicas antes do export estático.
- Contraste WCAG 2.1 AA em todos os textos nos temas claro e escuro (selos, cinzas, verdes, links do rodapé).
- Menus acessíveis por teclado (foco no item, setas, Home/End, Esc) e foco visível nos cards.
- Rolagem suave até "Hoje" era interrompida pela faixa de meses.
- Deploy do Pages: `next.config.mjs` com `basePath: ''` explícito (o site fica na raiz do domínio js.org e o `configure-pages` não entende propriedade abreviada).
