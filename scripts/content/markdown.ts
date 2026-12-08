import { Marked, type Tokens } from 'marked'
import sanitizeHtml from 'sanitize-html'
import { createHighlighter, type Highlighter, type LanguageRegistration, type ThemeRegistration } from 'shiki'
import type { BodySectionKey } from '../../src/content/model.ts'

/** Lenguajes que carga Shiki con su gramática incluida. */
export const CODE_LANGS = ['python', 'http', 'json', 'bash', 'typescript'] as const
/** `sql` usa una gramática propia (`SQL_GRAMMAR`); `text`: tipografía y fondo de código, sin resaltado (Shiki lo trata como texto plano). */
export type CodeLang = (typeof CODE_LANGS)[number] | 'sql' | 'text'

/**
 * Palabras clave de SQL que se resaltan (design.md de pista-sql, decisión 8): la constante `KW` de
 * `legacy/SQL de Entrevista.html`, completada con las que usa el contenido de la pista. Se reconocen sin
 * distinguir mayúsculas.
 */
export const SQL_KEYWORDS = [
  // Constante KW del original, en su orden.
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'NULL', 'IS', 'IN', 'AS', 'ON', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER',
  'CROSS', 'GROUP', 'BY', 'HAVING', 'ORDER', 'LIMIT', 'OFFSET', 'ASC', 'DESC', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
  'TRUNCATE', 'DROP', 'TABLE', 'CREATE', 'ALTER', 'ADD', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'UNIQUE', 'CHECK', 'DEFAULT',
  'CONSTRAINT', 'INDEX', 'WITH', 'RECURSIVE', 'UNION', 'ALL', 'DISTINCT', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'COUNT', 'SUM', 'AVG',
  'MIN', 'MAX', 'COALESCE', 'BEGIN', 'COMMIT', 'ROLLBACK', 'EXPLAIN', 'ANALYZE', 'OVER', 'PARTITION', 'ROW_NUMBER', 'RANK',
  'DENSE_RANK', 'LAG', 'LEAD', 'EXISTS', 'LIKE', 'ILIKE', 'BETWEEN', 'SERIAL', 'INTEGER', 'INT', 'BIGINT', 'NUMERIC', 'VARCHAR', 'TEXT',
  'BOOLEAN', 'DATE', 'TIMESTAMPTZ', 'TIMESTAMP', 'UUID', 'JSONB', 'CASCADE', 'TRANSACTION', 'ISOLATION', 'LEVEL', 'READ', 'COMMITTED',
  'SERIALIZABLE', 'RESTART', 'IDENTITY', 'GENERATED', 'ALWAYS', 'USING', 'LOWER', 'NOW', 'INTERVAL',
  // Añadidas por el contenido de la pista SQL.
] as const

/**
 * Gramática de SQL (decisión 8 de pista-sql): comentarios `--`, cadenas entre comillas simples (con `''` dentro),
 * números y palabras clave. Usa los ámbitos que ya colorea el tema `cerebro`; los números no tienen color propio,
 * como en el resto de lenguajes.
 */
export const SQL_GRAMMAR: LanguageRegistration = {
  name: 'sql',
  scopeName: 'source.sql.cerebro',
  patterns: [
    { name: 'comment.line.double-dash.sql', match: '--.*$' },
    { name: 'string.quoted.single.sql', match: "'(?:[^']|'')*'" },
    { name: 'constant.numeric.sql', match: '\\b\\d+(?:\\.\\d+)?\\b' },
    { name: 'keyword.other.sql', match: `(?i)\\b(?:${SQL_KEYWORDS.join('|')})\\b` },
  ],
  repository: {},
}

/** Paleta de bloques de código de mockups/ui-v2.html (`pre`, `.c`, `.k`, `.s`). */
const cerebroTheme: ThemeRegistration = {
  name: 'cerebro',
  type: 'dark',
  colors: { 'editor.background': '#00000000', 'editor.foreground': '#cfd3ea' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#5f6388' } },
    {
      scope: ['keyword', 'storage', 'storage.type', 'keyword.control', 'keyword.operator.logical', 'constant.language', 'support.type.builtin'],
      settings: { foreground: '#7dd3fc' },
    },
    { scope: ['string', 'string.quoted', 'punctuation.definition.string'], settings: { foreground: '#fcd34d' } },
  ],
}

let highlighter: Promise<Highlighter> | null = null
export function getHighlighter(): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: [cerebroTheme], langs: [...CODE_LANGS, SQL_GRAMMAR] })
  return highlighter
}

/** Lenguajes de valla admitidos y su lenguaje de resaltado. Cualquier otro es un error de validación (sections.ts). */
export const FENCE_ALIASES: Record<string, CodeLang> = {
  py: 'python',
  python: 'python',
  http: 'http',
  json: 'json',
  bash: 'bash',
  sh: 'bash',
  ts: 'typescript',
  typescript: 'typescript',
  sql: 'sql',
  text: 'text',
  txt: 'text',
}

/**
 * Lenguaje del código de un ítem de opción múltiple (decisión 8 de pista-sql): el que declara `lang`, con los
 * mismos nombres que una valla; sin `lang`, Python, como antes de este cambio.
 */
export function exerciseCodeLanguage(lang: string | undefined): CodeLang {
  return lang === undefined ? 'python' : FENCE_ALIASES[lang.toLowerCase()]
}

/**
 * Regla de lenguaje (decisiones 2 y 11 de pista-python): si la valla declara un lenguaje, ese lenguaje manda
 * (un lenguaje no admitido no llega aquí: la validación lo rechaza).
 * Si no lo declara, se mantiene la regla anterior: `code:server` es python; en `code:wire`, `bad` y `good`
 * el bloque es python si contiene `def `, `@app.` o `import `, y http en caso contrario; en el resto, http.
 */
export function codeLanguage(section: BodySectionKey | null, code: string, fence: string | undefined): CodeLang {
  // Solo cuenta la primera palabra de la valla: lo que sigue son marcas para los scripts de verificación
  // (```sql sin-ejecutar, decisión 4 de pista-sql), que el lector no ve.
  const declared = FENCE_ALIASES[(fence ?? '').trim().split(/\s+/)[0].toLowerCase()]
  if (declared) return declared
  if (section === 'code:server') return 'python'
  if (section === 'code:wire' || section === 'bad' || section === 'good') {
    return /def |@app\.|import /.test(code) ? 'python' : 'http'
  }
  return 'http'
}

const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: ['p', 'b', 'strong', 'i', 'em', 'code', 'ul', 'ol', 'li', 'a', 'br', 'blockquote', 'pre', 'span', 'sup', 'sub', 'del', 'kbd'],
  allowedAttributes: { a: ['href', 'data-node'], pre: ['data-raw'] },
  allowedSchemes: ['http', 'https'],
  allowProtocolRelative: false,
}

/** Sanea HTML de texto (no de código ya resaltado). */
export function sanitize(html: string): string {
  return sanitizeHtml(html, SANITIZE)
}

export type MentionResolver = (id: string) => { href: string; name: string } | null

function replaceMentions(md: string, resolve: MentionResolver): string {
  return md.replace(/\[\[([a-z0-9]+(?:-[a-z0-9]+)*)\]\]/g, (whole, id: string) => {
    const r = resolve(id)
    return r ? `<a href="${r.href}" data-node="${id}">${r.name.replace(/</g, '&lt;')}</a>` : whole
  })
}

/**
 * Marca de paso fuera del proyecto de ejemplo (design.md de pista-sql, decisión 17): el título termina en ` {fuera}`.
 * La compilación la quita del título y señala el paso.
 */
export const FUERA_MARK = /[ \t]+\{fuera\}$/

/**
 * Paso fuera de la tienda (design.md de pista-sql, decisión 17): el paso entero, de su título al título siguiente,
 * va dentro de `<div data-fuera>`, con un `<p data-fuera-tag>` vacío delante del título. El lector pone en él la
 * etiqueta en el idioma de la app ("No está en la tienda").
 */
export const FUERA_OPEN = '<div data-fuera=""><p data-fuera-tag=""></p>'

/** Cierra cada `<div data-fuera>` antes del título de paso siguiente o al final de la sección. */
function closeFueraSteps(html: string): string {
  if (!html.includes(FUERA_OPEN)) return html
  return html
    // Empieza un paso en cada `<div data-fuera>` y en cada `<h4>` que no sea el título de uno de ellos.
    .split(/(?=<div data-fuera="">|(?<!<p data-fuera-tag=""><\/p>)<h4>)/)
    .map((part) => (part.startsWith(FUERA_OPEN) ? part.replace(/(\s*)$/, '</div>$1') : part))
    .join('')
}

/**
 * Convierte una sección Markdown a HTML saneado, con los bloques de código resaltados por Shiki.
 * Un título de paso (`### …`, decisión 2 de contenido-claro) sale como `<h4>`, con su texto inline saneado aparte:
 * así el saneado general sigue sin admitir encabezados y cualquier otro nivel se trata como antes. Si el título
 * termina en ` {fuera}`, la marca se quita y el paso se señala (decisión 17 de pista-sql).
 */
export async function renderMarkdown(md: string, section: BodySectionKey | null, resolve: MentionResolver = () => null): Promise<string> {
  const hl = await getHighlighter()
  /** Fragmentos ya resueltos (código resaltado, títulos de paso) que no pasan por el saneado general. */
  const raw: string[] = []
  const hold = (htmlFragment: string) => `<pre data-raw="${raw.push(htmlFragment) - 1}"></pre>`
  const inline = new Marked()
  const marked = new Marked({
    renderer: {
      code(token: Tokens.Code) {
        const lang = codeLanguage(section, token.text, token.lang)
        return hold(hl.codeToHtml(token.text, { lang, theme: 'cerebro' }))
      },
      heading(token: Tokens.Heading) {
        if (token.depth !== 3) return false
        const fuera = FUERA_MARK.exec(token.text)
        if (!fuera) return hold(`<h4>${sanitize(this.parser.parseInline(token.tokens))}</h4>`)
        const title = inline.parseInline(token.text.slice(0, fuera.index)) as string
        return hold(`${FUERA_OPEN}<h4>${sanitize(title)}</h4>`)
      },
    },
  })
  const html = sanitize(await marked.parse(replaceMentions(md, resolve)))
  return closeFueraSteps(html.replace(/<pre data-raw="(\d+)"><\/pre>/g, (_, i: string) => raw[Number(i)]))
}

/** Resalta un bloque de código suelto (p. ej. el `code` de un ítem de opción múltiple). */
export async function highlightCode(code: string, lang: CodeLang): Promise<string> {
  const hl = await getHighlighter()
  return hl.codeToHtml(code.replace(/\s+$/, ''), { lang, theme: 'cerebro' })
}

/** Markdown inline (enunciados y opciones de ejercicios) a HTML saneado. */
export async function renderInline(md: string, resolve: MentionResolver = () => null): Promise<string> {
  const marked = new Marked()
  return sanitize(await marked.parseInline(replaceMentions(md, resolve)))
}
