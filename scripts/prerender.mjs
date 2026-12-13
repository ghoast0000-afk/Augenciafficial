import { mkdir, readFile, writeFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { build, createServer } from 'vite'

// Publish a multi-page build with shared, cacheable assets and a separate
// WebGL chunk. The workspace's standard single-file build remains available.
await build({ configFile: false, plugins: [react(), tailwind()] })
const template = await readFile('dist/index.html', 'utf8')
const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

const server = await createServer({
  cacheDir: 'node_modules/.vite-publish',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  ssr: { noExternal: ['gsap', 'lenis'] },
})
try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx')
  const { publicPaths, pageMeta } = await server.ssrLoadModule('/src/meta.ts')
  const urls = []
  for (const path of [...publicPaths, '/404']) {
    const meta = pageMeta(path)
    const content = renderToString(createElement(App, { initialPath: path }))
    let html = template
      .replace(/<title>.*?<\/title>/, () => `<title>${escape(meta.title)}</title>`)
      .replace(
        /<meta name="description"[^>]*>/,
        () => `<meta name="description" content="${escape(meta.description)}" />`,
      )
      .replace(/<link rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${meta.url}" />`)
      .replace(
        /<meta property="og:(title|type|description|url|image)"[^>]*>/g,
        (_, key) => `<meta property="og:${key}" content="${escape(meta[key])}" />`,
      )
      .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`)
      .replace(/<noscript>.*?<\/noscript>/, '')
    if (path !== '/' && path !== '/contact')
      html = html.replace(/<link rel="preload"[^>]*as="image"[^>]*>/g, '')
    if (meta.type === 'article' || path.startsWith('/services/')) {
      const studio = { '@type': 'Organization', name: 'Augencia', url: 'https://augencia.com/' }
      const details =
        meta.type === 'article'
          ? {
              '@type': 'Article',
              headline: meta.title.replace(' | Augencia', ''),
              author: studio,
              publisher: studio,
              image: meta.image,
            }
          : { '@type': 'Service', name: meta.title.replace(' | Augencia', ''), provider: studio }
      const schema = JSON.stringify({
        '@context': 'https://schema.org',
        ...details,
        url: meta.url,
        description: meta.description,
      }).replaceAll('<', '\\u003c')
      html = html.replace('</head>', () => `<script type="application/ld+json">${schema}</script></head>`)
    }
    if (path === '/404') {
      await writeFile('dist/404.html', html.replace('</head>', '<meta name="robots" content="noindex"></head>'))
    } else {
      const directory = `dist${path === '/' ? '' : path}`
      await mkdir(directory, { recursive: true })
      await writeFile(`${directory}/index.html`, html)
      urls.push(`  <url><loc>${meta.url}</loc></url>`)
    }
  }
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  )
  console.log(`Exported ${urls.length} routes and sitemap.xml`)
} finally {
  await server.close()
}
