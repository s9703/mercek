import { useCallback, useEffect, useMemo, useState } from 'react'
import { CornerControl } from './controls/CornerControl.tsx'
import { FontCompare } from './controls/FontCompare.tsx'
import { SearchBar } from './controls/SearchBar.tsx'
import { tr } from './i18n/tr.ts'
import { getClassicLayout } from './lenses/classic.ts'
import {
  ELEMENTS,
  ELEMENTS_BY_Z,
  type ClassicColumns,
  type DepthMode,
  type Group3Option,
  type PropertyId,
} from './lib/data.ts'
import { searchElements } from './lib/search.ts'
import { Stage } from './stage/Stage.tsx'

type DirectionCandidate = 'c' | 'a'
type FontCandidate = 'atkinson' | 'source'

interface InitialParams {
  direction: DirectionCandidate
  font: FontCandidate
  depth: DepthMode
  columns: ClassicColumns
  group3: Group3Option
  compareFonts: boolean
}

function readInitialParams(): InitialParams {
  if (typeof window === 'undefined') {
    return {
      direction: 'c',
      font: 'atkinson',
      depth: 'student',
      columns: 18,
      group3: 'iupac',
      compareFonts: false,
    }
  }
  const params = new URLSearchParams(window.location.search)
  const yon = params.get('yon')
  const font = params.get('font')
  const derinlik = params.get('derinlik')
  const sutun = params.get('sutun')
  const grup3 = params.get('grup3')
  return {
    direction: yon === 'a' ? 'a' : 'c',
    font: font === 'source' ? 'source' : 'atkinson',
    depth: derinlik === 'teknik' ? 'technical' : 'student',
    columns: sutun === '32' ? 32 : 18,
    group3: grup3 === 'la_ac' || grup3 === 'lu_lr' ? grup3 : 'iupac',
    compareFonts: params.get('karsilastir') === 'font',
  }
}

const TECHNICAL_SAMPLE_PROPERTY: PropertyId = 'en_pauling'
const LETTER_RE = /^\p{L}$/u

export function App() {
  const initial = useMemo(() => readInitialParams(), [])

  const [columns, setColumns] = useState<ClassicColumns>(initial.columns)
  const [group3, setGroup3] = useState<Group3Option>(initial.group3)
  const [depth, setDepth] = useState<DepthMode>(initial.depth)
  const [selectedZ, setSelectedZ] = useState<number | null>(null)
  const [focusedZ, setFocusedZ] = useState<number>(1)
  const [searchOpen, setSearchOpen] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [announcement, setAnnouncement] = useState<string>('')

  useEffect(() => {
    document.documentElement.dataset.yon = initial.direction
    document.documentElement.dataset.font = initial.font
  }, [initial.direction, initial.font])

  const spec = useMemo(() => getClassicLayout(columns, group3), [columns, group3])
  const searchResult = useMemo(
    () => (searchOpen ? searchElements(ELEMENTS, searchQuery) : null),
    [searchOpen, searchQuery],
  )

  const handleColumnsChange = useCallback((next: ClassicColumns) => {
    setColumns(next)
    setAnnouncement(next === 18 ? tr.announce.classic18 : tr.announce.classic32)
  }, [])

  const handleGroup3Change = useCallback((next: Group3Option) => {
    setGroup3(next)
  }, [])

  const handleDepthChange = useCallback((next: DepthMode) => {
    setDepth(next)
    setAnnouncement(next === 'student' ? tr.announce.depthStudent : tr.announce.depthTechnical)
  }, [])

  const handleSelect = useCallback((z: number) => {
    setFocusedZ(z)
    setSelectedZ((prev) => {
      if (prev === z) {
        setAnnouncement(tr.announce.selectionCleared)
        return null
      }
      const el = ELEMENTS_BY_Z.get(z)
      if (el) {
        setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
      }
      return z
    })
  }, [])

  const handleCloseSearch = useCallback(() => {
    setSearchOpen(false)
    setSearchQuery('')
  }, [])

  const handleSubmitFirstMatch = useCallback(() => {
    if (!searchResult || searchResult.orderedIds.length === 0) return
    const firstZ = searchResult.orderedIds[0]
    if (firstZ === undefined) return
    setFocusedZ(firstZ)
    setSelectedZ(firstZ)
    const el = ELEMENTS_BY_Z.get(firstZ)
    if (el) {
      setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
    }
    const button = document.querySelector<HTMLButtonElement>(`button[data-z="${firstZ}"]`)
    button?.focus()
  }, [searchResult])

  useEffect(() => {
    if (initial.compareFonts) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'

      if (event.key === 'Escape') {
        if (searchOpen) {
          event.preventDefault()
          handleCloseSearch()
        } else if (selectedZ !== null) {
          event.preventDefault()
          setSelectedZ(null)
          setAnnouncement(tr.announce.selectionCleared)
        }
        return
      }

      if (inInput) return

      if (event.key === '/') {
        event.preventDefault()
        setSearchOpen(true)
        return
      }

      // Büyük D (Shift+D): Derinlik Öğrenci ↔ Teknik (AGENTS.md §3.5).
      // Küçük 'd' ise "demir" gibi ad aramasına doğrudan başlar.
      if (event.key === 'D') {
        event.preventDefault()
        setDepth((prev) => {
          const next = prev === 'student' ? 'technical' : 'student'
          setAnnouncement(next === 'student' ? tr.announce.depthStudent : tr.announce.depthTechnical)
          return next
        })
        return
      }

      if (LETTER_RE.test(event.key)) {
        event.preventDefault()
        setSearchOpen(true)
        setSearchQuery(event.key)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [initial.compareFonts, searchOpen, selectedZ, handleCloseSearch])

  if (initial.compareFonts) {
    return <FontCompare />
  }

  return (
    <main aria-label={tr.app.title}>
      <div className="srOnly" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <SearchBar
        open={searchOpen}
        query={searchQuery}
        matchCount={searchResult ? searchResult.orderedIds.length : null}
        onOpen={() => setSearchOpen(true)}
        onChange={setSearchQuery}
        onSubmitFirst={handleSubmitFirstMatch}
        onClose={handleCloseSearch}
      />

      <Stage
        elements={ELEMENTS}
        spec={spec}
        depth={depth}
        metricProperty={TECHNICAL_SAMPLE_PROPERTY}
        selectedZ={selectedZ}
        focusedZ={focusedZ}
        matchedIds={searchResult ? searchResult.matchedIds : null}
        onSelect={handleSelect}
        onFocusZ={setFocusedZ}
      />

      <CornerControl
        columns={columns}
        group3={group3}
        iupacFallbackToLuLr={spec.iupacFallbackToLuLr}
        depth={depth}
        onColumnsChange={handleColumnsChange}
        onGroup3Change={handleGroup3Change}
        onDepthChange={handleDepthChange}
      />
    </main>
  )
}
