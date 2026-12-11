/// <reference types="node" />
/**
 * Etiqueta del ejemplo fuera de la tienda (design.md de pista-sql, decisión 17; specs/app-shell, "Etiqueta del ejemplo
 * fuera de la tienda"), con los temas reales. Que la etiqueta se lea completa y el código no pierda ancho en un
 * teléfono se mira en el navegador; aquí se comprueban las reglas de estilo que lo aseguran.
 */
import { fireEvent, screen } from '@testing-library/react'
import fs from 'node:fs'
import path from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '../i18n/index.ts'
import { mockMedia, renderApp } from './renderApp.tsx'

async function openCode(url: string) {
  renderApp(url)
  await screen.findByRole('heading', { level: 1, name: /\S/ })
  fireEvent.click(screen.getByRole('tab', { name: url.startsWith('/en') ? 'In code' : 'En código' }))
  return screen.getByRole('tabpanel')
}

/** Pasos de una sección del lector: título y etiqueta (o null si el paso no está marcado). */
const stepsIn = (section: Element) =>
  [...section.querySelectorAll(':scope > h4, :scope > [data-fuera] > h4')].map((h4) => {
    const box = h4.parentElement!.matches('[data-fuera]') ? h4.parentElement! : null
    return { title: h4.textContent, tag: box?.querySelector(':scope > [data-fuera-tag]')?.textContent ?? null }
  })

beforeEach(() => {
  localStorage.clear()
  mockMedia()
  void i18n.changeLanguage('es')
})

describe('Etiqueta del ejemplo fuera de la tienda', () => {
  it('Paso fuera de la tienda: los pasos 4 y 5 de claves-y-constraints llevan la etiqueta y el borde abarca su texto y su código', async () => {
    const panel = await openCode('/es/sql/claves-y-constraints')
    const section = panel.querySelector('[data-section="code:example"]')!
    expect(stepsIn(section).map((s) => s.tag)).toEqual([null, null, null, 'No está en la tienda', 'No está en la tienda', null])
    const boxes = [...section.querySelectorAll(':scope > [data-fuera]')]
    expect(boxes).toHaveLength(2)
    expect(boxes[0].querySelector('h4')).toHaveTextContent('Paso 4. Si la tienda lo hiciera: CHECK')
    for (const box of boxes) {
      expect(box.querySelector(':scope > p:not([data-fuera-tag])')).not.toBeNull()
      expect(box.querySelector(':scope > pre')).not.toBeNull()
    }
    expect(section.innerHTML).not.toContain('{fuera}')
  })

  it('Momento publicado de HTTP y REST: en rest-vs-alternativas el momento 1 no lleva etiqueta y el 2, el 3 y el 4 sí', async () => {
    const panel = await openCode('/es/rest/rest-vs-alternativas')
    const wire = panel.querySelector('[data-section="code:wire"]')!
    expect(stepsIn(wire).map((s) => s.tag)).toEqual([null, 'No está en la tienda', 'No está en la tienda', 'No está en la tienda'])
  })

  it('Etiqueta en inglés: "Not in the store"', async () => {
    void i18n.changeLanguage('en')
    const panel = await openCode('/en/sql/claves-y-constraints')
    const tags = stepsIn(panel.querySelector('[data-section="code:example"]')!).map((s) => s.tag)
    expect(tags).toEqual([null, null, null, 'Not in the store', 'Not in the store', null])
  })

  it('Tema sin pasos marcados: en Decoradores ningún paso muestra la etiqueta ni el borde', async () => {
    const panel = await openCode('/es/python/decoradores')
    expect(stepsIn(panel.querySelector('[data-section="code:example"]')!).length).toBeGreaterThan(1)
    expect(panel.querySelector('[data-fuera], [data-fuera-tag]')).toBeNull()
  })

  it('Teléfono: el borde va en el margen del cuerpo (el código no pierde ancho) y la etiqueta y el título no se recortan', () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'src/shell/Reader.module.css'), 'utf8')
    const rule = (sel: string) => css.slice(css.indexOf(`${sel} {`), css.indexOf('}', css.indexOf(`${sel} {`)))
    const box = rule('.steps > [data-fuera]')
    const px = (re: RegExp) => Number(re.exec(box)![1])
    // Margen negativo = relleno + borde: el contenido conserva el ancho de los demás pasos.
    expect(px(/margin: 22px 0 0 -(\d+)px/)).toBe(px(/padding-left: (\d+)px/) + px(/border-left: (\d+)px/))
    // El cuerpo del lector deja al menos ese margen a la izquierda, también en teléfono (16 px).
    expect(px(/margin: 22px 0 0 -(\d+)px/)).toBeLessThanOrEqual(16)
    const tag = rule('.steps > [data-fuera] > [data-fuera-tag]')
    expect(tag).toContain('display: inline-block')
    expect(tag).not.toMatch(/overflow|ellipsis|nowrap/)
    expect(rule('.steps > [data-fuera] > h4')).toContain('overflow-wrap: anywhere')
  })

  // pista-poo, decisión 6: el mismo borde y la misma etiqueta en todas las pistas, y que en POO, cuyo color es el
  // violeta, el paso marcado se distinga de la raya de los títulos normales.
  it('Mismo aspecto en todas las pistas y paso marcado en POO: borde discontinuo y etiqueta de un gris neutro, que no es el color de ninguna pista', () => {
    const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), 'utf8')
    const css = read('src/shell/Reader.module.css')
    const rule = (sel: string) => css.slice(css.indexOf(`${sel} {`), css.indexOf('}', css.indexOf(`${sel} {`)))
    const box = rule('.steps > [data-fuera]')
    const tag = rule('.steps > [data-fuera] > [data-fuera-tag]')
    expect(box).toMatch(/border-left: \d+px dashed var\(--muted\)/)
    expect(tag).toContain('color: var(--muted)')
    // Ni el borde ni la etiqueta dependen de la pista: se ven igual en SQL, en HTTP y REST y en POO.
    for (const r of [box, tag]) expect(r).not.toMatch(/--track|--violet|--cyan|--green/)
    // La raya de un título normal sigue siendo continua y del color de la pista.
    expect(rule('.steps > h4')).toMatch(/border-left: \d+px solid color-mix\(in srgb, var\(--track\)/)
    // El gris no es el color de ninguna pista declarada.
    const muted = /--muted: (#[0-9a-f]{6});/i.exec(read('src/styles/tokens.css'))![1].toLowerCase()
    const trackColors = [...read('content/tracks.yaml').matchAll(/color: "(#[0-9a-f]{6})"/gi)].map((m) => m[1].toLowerCase())
    expect(trackColors.length).toBeGreaterThanOrEqual(5)
    expect(trackColors).not.toContain(muted)
  })
})
