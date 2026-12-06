/**
 * O site é servido na raiz do domínio nos dois alvos de deploy:
 * - GitHub Pages com domínio próprio (agenda-tech-brasil-site.js.org).
 *   O actions/configure-pages injeta `output: "export"` e `basePath: ""`
 *   neste objeto, então mantenha as propriedades na forma `chave: valor`.
 * - Vercel (VERCEL=1): servidor Node, rotas /api/* dinâmicas.
 */
const isVercel = Boolean(process.env.VERCEL)
const isDev = process.env.NODE_ENV === 'development'

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '',
  env: {
    NEXT_PUBLIC_BASE_PATH: '',
    // 'static' = GitHub Pages (sem /api/*); o Swagger usa a API da Vercel
    NEXT_PUBLIC_DEPLOY_TARGET: isVercel ? 'vercel' : isDev ? 'dev' : 'static',
  },
}

export default nextConfig
