import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { generatePuzzle, randomSeed } from '../generator'
import type { Difficulty, PuzzleConfig, PuzzleStyle } from '../types/puzzle'
import PuzzleCanvas from '../components/PuzzleCanvas'
import { encodePuzzleConfig, puzzleShareUrl } from '../utils/url'
import { shareOrCopy } from '../utils/share'
import { saveCreatedPuzzle } from '../utils/storage'

const STYLES: { value: PuzzleStyle; label: string; hint: string }[] = [
  { value: 'organic', label: 'Organic', hint: 'Irregular, fluid blobs' },
  { value: 'geometric', label: 'Geometric', hint: 'Angular polygons' },
  { value: 'abstract', label: 'Abstract', hint: 'A blend of both' },
  { value: 'poster', label: 'Poster', hint: 'Bold graphic shapes' },
]

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
]

const COLOR_COUNTS = [4, 5, 6, 8]

export default function Create() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [style, setStyle] = useState<PuzzleStyle>('abstract')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [numColors, setNumColors] = useState(5)
  const [seed, setSeed] = useState<string | null>(null)
  const [shareStatus, setShareStatus] = useState<'idle' | 'shared' | 'copied'>('idle')

  const trimmed = message.trim()
  const canGenerate = trimmed.length > 0 && trimmed.length <= 40

  const config: PuzzleConfig | null = useMemo(() => {
    if (!seed || !trimmed) return null
    return { message: trimmed, seed, style, difficulty, numColors, width: 800, height: 800 }
  }, [seed, trimmed, style, difficulty, numColors])

  const puzzle = useMemo(() => {
    if (!config) return null
    return generatePuzzle(config.message, config)
  }, [config])

  const handleGenerate = () => {
    if (!canGenerate) return
    setSeed(randomSeed())
    setShareStatus('idle')
  }

  const handleRegenerate = () => {
    setSeed(randomSeed())
    setShareStatus('idle')
  }

  const handleCopy = async () => {
    if (!config) return
    saveCreatedPuzzle(config)
    const url = puzzleShareUrl(config)
    const result = await shareOrCopy(url)
    setShareStatus(result === 'failed' ? 'idle' : result)
    if (result !== 'idle') window.setTimeout(() => setShareStatus('idle'), 2200)
  }

  const handlePlayYourself = () => {
    if (!config) return
    saveCreatedPuzzle(config)
    navigate(`/p/${encodePuzzleConfig(config)}`)
  }

  const handleCreateAnother = () => {
    setSeed(null)
    setMessage('')
    setShareStatus('idle')
  }

  return (
    <div className="min-h-[100dvh] bg-ink px-5 pb-16 pt-8">
      <div className="mx-auto max-w-md">
        <button
          onClick={() => navigate('/')}
          className="mb-8 font-mono text-[11px] uppercase tracking-wide text-muted transition-colors hover:text-paper"
        >
          ← Colour Reveal
        </button>

        <h1 className="font-display text-3xl italic text-paper">Create a puzzle</h1>
        <p className="mt-2 font-grotesk text-sm text-muted">
          Hide a message inside an abstract composition. Only the person who colours it in will find it.
        </p>

        <div className="mt-8 space-y-7">
          <Field label="Hidden message">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={40}
              placeholder="I'M SORRY"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-lg border border-line bg-transparent px-4 py-3 font-grotesk text-lg text-paper placeholder:text-muted/50 focus:border-paper/50 focus:outline-none"
            />
            <span className="mt-1.5 block font-mono text-[10px] text-muted">{trimmed.length}/40</span>
          </Field>

          <Field label="Style">
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map((s) => (
                <Segment key={s.value} active={style === s.value} onClick={() => setStyle(s.value)}>
                  <span className="block font-grotesk text-sm">{s.label}</span>
                  <span className="block font-mono text-[10px] text-muted">{s.hint}</span>
                </Segment>
              ))}
            </div>
          </Field>

          <Field label="Difficulty">
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTIES.map((d) => (
                <Segment key={d.value} active={difficulty === d.value} onClick={() => setDifficulty(d.value)}>
                  <span className="font-grotesk text-sm">{d.label}</span>
                </Segment>
              ))}
            </div>
          </Field>

          <Field label="Number of colours">
            <div className="grid grid-cols-4 gap-2">
              {COLOR_COUNTS.map((n) => (
                <Segment key={n} active={numColors === n} onClick={() => setNumColors(n)}>
                  <span className="font-grotesk text-sm">{n}</span>
                </Segment>
              ))}
            </div>
          </Field>

          {!puzzle && (
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="w-full rounded-full bg-paper py-3.5 font-grotesk text-sm font-medium uppercase tracking-wide text-ink transition-opacity disabled:opacity-30"
            >
              Generate puzzle
            </button>
          )}
        </div>

        {puzzle && (
          <div className="mt-10 animate-fadeUp motion-reduce:animate-none">
            <div className="overflow-hidden rounded-2xl border border-line bg-[#141416]">
              <div className="aspect-square">
                <PuzzleCanvas
                  puzzle={puzzle}
                  colouredIds={new Set()}
                  shakeRegionId={null}
                  justColouredId={null}
                  onRegionTap={() => {}}
                />
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-muted">
              {puzzle.regions.length} regions · this is exactly what your recipient will see, uncoloured
            </p>

            <button
              onClick={handleRegenerate}
              className="mt-5 w-full rounded-full border border-line py-3 font-grotesk text-sm uppercase tracking-wide text-paper/90 transition-colors hover:border-paper/50"
            >
              Regenerate
            </button>

            <div className="mt-8 border-t border-line pt-8 text-center">
              <p className="font-mono text-xs tracking-[0.3em] text-muted">YOUR PUZZLE IS READY</p>
              <div className="mt-5 flex flex-col gap-3">
                <button
                  onClick={handleCopy}
                  className="rounded-full bg-paper py-3.5 font-grotesk text-sm font-medium uppercase tracking-wide text-ink transition-opacity hover:opacity-90"
                >
                  {shareStatus === 'copied' ? 'Link copied' : shareStatus === 'shared' ? 'Shared' : 'Copy link'}
                </button>
                <button
                  onClick={handlePlayYourself}
                  className="rounded-full border border-line py-3.5 font-grotesk text-sm uppercase tracking-wide text-paper/90 transition-colors hover:border-paper/50"
                >
                  Play yourself
                </button>
                <button
                  onClick={handleCreateAnother}
                  className="py-2 font-grotesk text-xs uppercase tracking-widest text-muted transition-colors hover:text-paper"
                >
                  Create another
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-muted">{label}</label>
      {children}
    </div>
  )
}

function Segment({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
        active ? 'border-paper/60 bg-white/5 text-paper' : 'border-line text-paper/70 hover:border-paper/30'
      }`}
    >
      {children}
    </button>
  )
}
