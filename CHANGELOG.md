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

### Alterado

- Cards redesenhados mantendo a estrutura original: data em destaque, tempo relativo, tipo e ações no rodapé.
- Barra de filtros fixa com fundo desfocado; contagem de eventos por mês.
- Swagger/Scalar usam o servidor atual como primeiro servidor, para o "Try it out" funcionar em qualquer ambiente.
- `next.config.mjs` detecta a Vercel (`VERCEL=1`) e remove o `basePath` nesse caso.
- Fonte Inter carregada do próprio repositório (`next/font/local`), sem depender do Google Fonts no build.
- Links de contribuição apontam para a organização `agenda-tech-brasil`.

### Corrigido

- URLs de `imagem` com aspas ou `>` sobrando no fim agora são limpas antes de exibir.
- Conflito de `favicon.ico` (erro 500) e `site.webmanifest` inexistente (404).
- Classes de cor do selo de tipo não eram geradas pelo Tailwind (`src/lib` fora do `content`).
- Input de data com texto branco no tema claro (drawer mobile).
- Workflow do GitHub Pages remove as rotas de API dinâmicas antes do export estático.
