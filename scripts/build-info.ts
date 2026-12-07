/**
 * Datos de la línea de versión, fijados al compilar (version-visible, design.md decisión 2):
 * primero las variables de Workers Builds, después Git y, si no hay ninguno, la línea "local".
 */
import { execFileSync } from 'node:child_process'
import type { BuildInfo } from '../src/data/buildInfo.ts'

export interface GitInfo {
  commit: string | null
  branch: string | null
}

/** Commit y rama de la copia de trabajo; `null` si Git no está instalado o `cwd` no es un repositorio. */
export function readGit(cwd: string): GitInfo | null {
  const git = (args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  try {
    const commit = git(['rev-parse', 'HEAD'])
    const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'])
    // Con un commit suelto (HEAD separado) Git responde "HEAD": no hay rama.
    return { commit: commit || null, branch: branch && branch !== 'HEAD' ? branch : null }
  } catch {
    return null
  }
}

interface Sources {
  /** `version` de `package.json`. */
  version: string
  /** Variables de entorno de la compilación (`process.env`). */
  env: Readonly<Record<string, string | undefined>>
  /** Se llama solo si faltan las variables de Workers Builds. */
  git: () => GitInfo | null
  now: Date
}

export function resolveBuildInfo({ version, env, git, now }: Sources): BuildInfo {
  const ciCommit = env.WORKERS_CI_COMMIT_SHA?.trim() || null
  const ciBranch = env.WORKERS_CI_BRANCH?.trim() || null
  const local = ciCommit && ciBranch ? null : git()
  const commit = ciCommit ?? local?.commit ?? null
  return {
    version,
    commit: commit ? commit.slice(0, 7) : null,
    branch: commit ? (ciBranch ?? local?.branch ?? null) : null,
    date: now.toISOString().slice(0, 10),
  }
}
