import { describe, expect, it } from 'vitest'
import rawSpectra from '../../src/data/spectra.json'
import { appStateReducer, readInitialAppState, toShareState } from '../../src/lib/appState.ts'
import { RELATIVITY_CARDS } from '../../src/lib/data.ts'
import { computeFocusSet, computeSecondaryFocusSet } from '../../src/lib/focus.ts'
import { JOURNEYS, findJourney } from '../../src/lib/journeys.ts'
import { neighborsOf } from '../../src/lib/neighbors.ts'
import { wavelengthToRgb } from '../../src/lib/spectrum.ts'
import { buildSearch } from '../../src/lib/urlState.ts'
import { getLinesScene, MENDELEEV_SEQUENCE } from '../../src/lenses/lines.ts'
import { buildPropertyTrendPaths, getPropertyScene } from '../../src/lenses/property.ts'
import { clampUnit, lerpScreenTile } from '../../src/stage/screenTransition.ts'

describe('v1.1–v2.0 urlState ve appState', () => {
  it('tüm yeni parametreleri kayıpsız yazar ve geri okur', () => {
    const query = buildSearch({
      lens: 'property',
      view: 'oblique',
      color: 'property',
      colorProp: 'density',
      colorLog: true,
      phaseTempK: 298.15,
      year: 1900,
      relativity: true,
      showEstimates: true,
      bridges: true,
      focus: false,
      columns: 18,
      group3: 'iupac',
      selectedZ: 79,
      compareZ: 80,
      axisX: 'covalent_radius',
      axisY: 'en_pauling',
      property3d: false,
      xLog: true,
      yLog: false,
      exactPositions: true,
      trendMode: 'period',
    })
    expect(query).toContain('mercek=ozellik')
    expect(query).toContain('gercek=1')
    expect(query).toContain('egilim=periyot')
    expect(query).toContain('el=Au')
    expect(query).toContain('karsilastir=Hg')
    expect(query).toContain('kopru=1')
    expect(query).toContain('tahmin=1')
    expect(query).toContain('odak=0')

    const parsed = readInitialAppState(query)
    expect(parsed.lens).toBe('property')
    expect(parsed.exactPositions).toBe(true)
    expect(parsed.trendMode).toBe('period')
    expect(parsed.selectedZ).toBe(79)
    expect(parsed.compareZ).toBe(80)
    expect(parsed.bridgesOn).toBe(true)
    expect(parsed.showEstimates).toBe(true)
    expect(parsed.focusOn).toBe(false)
    expect(parsed.colorMode).toBe('property')
    expect(parsed.colorProperty).toBe('density')
    expect(parsed.colorLog).toBe(true)
    expect(buildSearch(toShareState(parsed))).toBe(query)
  })

  it('rehberli keşif URL parametresini ve adımlarını uygular', () => {
    const state = readInitialAppState('?kesif=helium-two-places&adim=2')
    expect(state.activeJourneyId).toBe('helium-two-places')
    expect(state.journeyStepIndex).toBe(1)
    expect(state.lens).toBe('tower')
    expect(state.selectedZ).toBe(2)

    const next = appStateReducer(state, { type: 'STEP_JOURNEY', delta: 1 })
    expect(next.journeyStepIndex).toBe(2)
    expect(next.lens).toBe('similarity')
  })
})

describe('Rehberli keşifler', () => {
  it('4 geçerli bilimsel keşif ve tutarlı atom numaraları içerir', () => {
    expect(JOURNEYS.length).toBe(4)
    for (const j of JOURNEYS) {
      expect(findJourney(j.id)).toBe(j)
      expect(j.steps.length).toBeGreaterThanOrEqual(2)
      for (const s of j.steps) {
        expect(s.title.length).toBeGreaterThan(3)
        expect(s.body.length).toBeGreaterThan(15)
        expect(s.patch.selectedZ).toBeGreaterThanOrEqual(1)
        expect(s.patch.selectedZ).toBeLessThanOrEqual(118)
      }
    }
  })

  it('görelilik yolculuğundaki her sayı bir görelilik kartında kaynaklı olarak kayıtlı (AGENTS.md §2.1)', () => {
    const journey = findJourney('mercury-gold-relativity')!
    // Yolculuğun ilk adımındaki oda sıcaklığı (298 K) faz katmanının ayarıdır, kaynaklı bir iddia değil.
    const roomTemp = 298
    const cardValues = new Set(
      RELATIVITY_CARDS.flatMap((card) => card.claims.map((c) => `${c.value}\u00A0${c.unit}`)),
    )
    for (const step of journey.steps) {
      for (const m of step.body.matchAll(/(\d+(?:,\d+)?)\u00A0(K|eV)/g)) {
        const value = Number(m[1]!.replace(',', '.'))
        if (m[2] === 'K' && value === roomTemp) continue
        expect(cardValues, `${step.title}: ${m[0]}`).toContain(`${value}\u00A0${m[2]}`)
      }
    }
  })
})

describe('Karşılaştırma yolu 3 kademeli odak hiyerarşisi', () => {
  it('yol aktifken yol dışındaki komşuları ikincil odak kümesine ayırır', () => {
    const input = {
      enabled: true,
      selectedZ: 1,
      compareZ: 10,
      linkedZ: [2, 3],
      bridgeZ: [],
      pathZ: [1, 2, 10],
    }
    const primary = computeFocusSet(input)
    const secondary = computeSecondaryFocusSet(input)
    expect(primary?.has(1)).toBe(true)
    expect(primary?.has(2)).toBe(true)
    expect(primary?.has(10)).toBe(true)
    expect(secondary?.has(3)).toBe(true)
    expect(secondary?.has(2)).toBe(false)
  })
})

describe('Özellik uzayı: gerçek konumlar ve eğilim çizgileri', () => {
  it('exactPositions açıkken çakışma itmesi uygulanmaz ve periyot/grup eğilimleri üretilir', () => {
    const resolved = getPropertyScene({
      is3d: false,
      x: 'atomic_radius',
      y: 'ionization_energy_1',
      z: 'en_pauling',
      xLog: false,
      yLog: false,
      zLog: false,
      showEstimates: false,
      exactPositions: false,
      trendMode: 'period',
    })
    const exact = getPropertyScene({
      is3d: false,
      x: 'atomic_radius',
      y: 'ionization_energy_1',
      z: 'en_pauling',
      xLog: false,
      yLog: false,
      zLog: false,
      showEstimates: false,
      exactPositions: true,
      trendMode: 'group',
    })
    expect(resolved.hadCollisions).toBe(true)
    expect(exact.hadCollisions).toBe(false)
    expect(resolved.trendPaths.length).toBeGreaterThanOrEqual(5)
    expect(exact.trendPaths.length).toBeGreaterThanOrEqual(10)
    expect(buildPropertyTrendPaths(new Map(), 'off', null)).toEqual([])
  })
})

describe('Kimyasal hatlar: Mendeleev sırası (Villars–Pettifor)', () => {
  it('118 elementi benzersiz biçimde 6 yatay şeride yerleştirir ve doğrusal komşuluk üretir', () => {
    expect(MENDELEEV_SEQUENCE.length).toBe(118)
    expect(new Set(MENDELEEV_SEQUENCE.map((e) => e.z)).size).toBe(118)

    const scene2d = getLinesScene({
      is3d: false,
      order: 'mendeleev',
      elevationProp: 'melting_point',
      elevationLog: false,
      showEstimates: false,
    })
    expect(scene2d.scene.positions.size).toBe(118)

    const first = MENDELEEV_SEQUENCE[0]!
    const second = MENDELEEV_SEQUENCE[1]!
    const third = MENDELEEV_SEQUENCE[2]!
    expect(neighborsOf({ kind: 'lines', order: 'mendeleev' }, first.z)).toEqual([second.z])
    expect(neighborsOf({ kind: 'lines', order: 'mendeleev' }, second.z)).toEqual([first.z, third.z])
  })
})

describe('NIST görünür emisyon tayfı ve dalga boyu rengi', () => {
  it('gerçek NIST çizgilerini (H, Na, Hg) ölçülü ve Og için absent taşır', () => {
    const h = rawSpectra.elements['1']
    const na = rawSpectra.elements['11']
    const hg = rawSpectra.elements['80']
    const og = rawSpectra.elements['118']

    expect(h.status).toBe('measured')
    expect(h.lines.some((l) => Math.abs(l.nm - 656.28) < 0.2)).toBe(true)
    expect(h.lines.some((l) => Math.abs(l.nm - 486.14) < 0.2)).toBe(true)

    expect(na.status).toBe('measured')
    expect(na.lines.some((l) => Math.abs(l.nm - 589.0) < 0.3)).toBe(true)

    expect(hg.status).toBe('measured')
    expect(hg.lines.some((l) => Math.abs(l.nm - 546.07) < 0.2)).toBe(true)

    expect(og.status).toBe('absent')
    expect(og.lines.length).toBe(0)
  })

  it('380–750 nm aralığında geçerli sRGB değerleri döndürür', () => {
    expect(wavelengthToRgb(380)).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
    expect(wavelengthToRgb(550)).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
    expect(wavelengthToRgb(656.3)).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
    expect(wavelengthToRgb(750)).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
  })
})

describe('Ekran uzayı geçişi', () => {
  it('lerpScreenTile t ∈ [0, 1] aralığında sıçramasız monoton ilerler', () => {
    const a = { x: 100, y: 200, scale: 1, zIndex: 10, opacity: 1 }
    const b = { x: 400, y: 50, scale: 1.5, zIndex: 40, opacity: 0.5 }
    expect(clampUnit(-0.2)).toBe(0)
    expect(clampUnit(1.4)).toBe(1)
    const mid = lerpScreenTile(a, b, 0.5)
    expect(mid.x).toBe(250)
    expect(mid.y).toBe(125)
    expect(mid.scale).toBe(1.25)
    const end = lerpScreenTile(a, b, 1.3)
    expect(end.x).toBe(400)
    expect(end.y).toBe(50)
  })
})
