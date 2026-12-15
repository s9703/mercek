import { describe, expect, it } from 'vitest'
import { tr } from '../../src/i18n/tr.ts'

/**
 * "Nasıl kullanılır?" rehberi arayüzdeki her mercek, seçenek ve katmanı adıyla anlatmalıdır.
 * Arayüzde yeni bir düğme adı eklenir ya da değişirse bu test rehberin güncellenmesini ister.
 */
describe('Nasıl kullanılır? rehberi', () => {
  const terms = tr.help.sections.flatMap((s) => s.items.map((i) => i.term)).join('\n')

  it('alt çubuktaki ve üst çubuktaki bütün denetim adlarını anlatır', () => {
    const labels = [
      tr.lenses.tower,
      tr.lenses.property,
      tr.lenses.similarity,
      tr.lenses.classic,
      tr.lenses.lines,
      tr.tower.front,
      tr.tower.oblique,
      tr.tower.side,
      tr.tower.top,
      tr.tower.blockFocusLabel,
      tr.classic.columns18,
      tr.classic.columns32,
      tr.classic.group3Label,
      tr.classic.group3Iupac,
      tr.classic.group3LaAc,
      tr.classic.group3LuLr,
      tr.propertySpace.presetLabel,
      tr.propertySpace.trendLabel,
      tr.propertySpace.trendPeriod,
      tr.propertySpace.trendGroup,
      tr.propertySpace.exactPositions,
      tr.similarity.magpie,
      tr.similarity.mat2vec,
      tr.lines.filterLabel,
      tr.lines.orderLabel,
      tr.lines.orderCategory,
      tr.lines.orderMendeleev,
      tr.lines.elevationLabel,
      tr.layers.category,
      tr.layers.block,
      tr.layers.property,
      tr.layers.phase,
      tr.layers.timeLabel,
      tr.layers.relativityLabel,
      tr.layers.estimatesLabel,
      tr.bridges.toggleLabel,
      tr.focus.toggleLabel,
      tr.inspector.orbitalTab2d,
      tr.inspector.orbitalTab3d,
      tr.inspector.orbitalTabRadial,
      tr.compare.button,
      tr.compare.pathTitle,
      tr.journeys.button,
      tr.share.copyLink,
      tr.share.exportBtn,
      tr.controls.aboutLink,
      tr.controls.methodLink,
      tr.theme.groupLabel,
      ...Object.values(tr.bar.optionsLabel),
    ]
    const missing = [...new Set(labels)].filter((label) => !terms.includes(label))
    expect(missing).toEqual([])
  })

  it('her madde boş olmayan bir açıklama taşır ve bölüm kimlikleri benzersizdir', () => {
    const ids = tr.help.sections.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const section of tr.help.sections) {
      expect(section.items.length).toBeGreaterThan(0)
      for (const item of section.items) expect(item.desc.length).toBeGreaterThan(20)
    }
  })

  it('kullanıcıya doğrudan seslenmez (AGENTS.md §5)', () => {
    const text = tr.help.sections.flatMap((s) => s.items.map((i) => `${i.term} ${i.desc}`)).join(' ')
    expect(text).not.toMatch(/\b(seçin|tıklayın|bakın|yazın|açın|siz|sen)\b/u)
    expect(text).not.toMatch(/!/)
  })
})
