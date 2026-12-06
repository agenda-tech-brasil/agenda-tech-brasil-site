/**
 * Dois alvos de deploy:
 * - Vercel (variável VERCEL=1 definida pela própria Vercel): servidor Node,
 *   rotas /api/* dinâmicas funcionando e domínio na raiz → sem basePath.
 * - GitHub Pages (export estático): mantém o basePath do repositório.
 */
const isVercel = Boolean(process.env.VERCEL)
const isDev = process.env.NODE_ENV === 'development'
const basePath = isVercel || isDev ? '' : '/agenda-tech-brasil-site'

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
}

export default nextConfig
