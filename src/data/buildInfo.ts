import type { Locale } from '../content/model.ts'

/** Datos de la compilación para la línea de versión (version-visible, design.md decisión 2). Los fija `vite.config.ts`. */
export interface BuildInfo {
  /** Campo `version` de `package.json`, sin la `v`. */
  version: string
  /** Commit corto (siete caracteres); `null` si la compilación no tuvo datos del commit. */
  commit: string | null
  /** Rama de la compilación; `null` si no se supo. */
  branch: string | null
  /** Día de la compilación en UTC, `AAAA-MM-DD`. */
  date: string
}

declare const __BUILD_INFO__: BuildInfo

/** Lo que `vite.config.ts` sustituyó al compilar. */
export const BUILD_INFO: BuildInfo = __BUILD_INFO__

/** Rama de producción: compilada desde ella, la línea no muestra el nombre de la rama. */
export const PRODUCTION_BRANCH = 'main'

const SEP = ' · '

/**
 * Texto de la línea de versión (design.md decisión 1): `v0.2.4 · b62b587 · 7 dic 2026` en producción,
 * con la rama antes del commit en otra rama, y `v0.2.4 · local` sin datos del commit.
 * Solo la fecha sigue el idioma.
 */
export function formatVersionLine(info: BuildInfo, locale: Locale): string {
  const v = `v${info.version}`
  if (!info.commit) return [v, 'local'].join(SEP)
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${info.date}T00:00:00Z`))
  const branch = info.branch && info.branch !== PRODUCTION_BRANCH ? [info.branch] : []
  return [v, ...branch, info.commit, date].join(SEP)
}
