import type { Locale } from '../content/model.ts'
import { BUILD_INFO, formatVersionLine } from '../data/buildInfo.ts'

/** Línea de versión (version-visible, design.md decisión 1): texto pequeño y seleccionable; no es un enlace ni un botón. */
export default function VersionLine({ locale, className }: { locale: Locale; className?: string }) {
  return (
    <p className={className} data-testid="version-line">
      {formatVersionLine(BUILD_INFO, locale)}
    </p>
  )
}
