import { useEffect, useRef, useState } from 'react'
import { Plus } from './Icons'

export interface NewShotOptions {
  references: boolean
  context: boolean
}

interface Props {
  referenceCount: number
  hasContext: boolean
  onCreate: (opts: NewShotOptions) => void
}

/** The New button plus a small popover choosing what the new shot reuses from the current one. */
export function NewShotMenu({ referenceCount, hasContext, onCreate }: Props) {
  const [open, setOpen] = useState(false)
  const [refs, setRefs] = useState(true)
  const [ctx, setCtx] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  const createBtn = useRef<HTMLButtonElement>(null)
  const neither = !refs && !ctx

  useEffect(() => {
    if (!open) return
    setRefs(true)
    setCtx(true)
    requestAnimationFrame(() => createBtn.current?.focus())
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function create() {
    onCreate({ references: refs, context: ctx })
    setOpen(false)
  }

  return (
    <div ref={root} className="relative">
      <button type="button" className={`btn btn-ghost ${open ? 'bg-panel-2 text-fg' : ''}`} onClick={() => setOpen((v) => !v)} title="New shot">
        <Plus /> New
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1.5 w-[260px] rounded-md border border-line-2 bg-panel-2 p-3 shadow-xl">
          <div className="label mb-2">Reuse from this shot</div>
          <div className="space-y-1.5">
            <Option
              checked={refs}
              onChange={(v) => setRefs(v)}
              label="References"
              detail={referenceCount === 0 ? 'none in this shot' : `${referenceCount} item${referenceCount === 1 ? '' : 's'}`}
            />
            <Option checked={ctx} onChange={(v) => setCtx(v)} label="Context" detail={hasContext ? 'story context text' : 'empty in this shot'} />
            <Option
              checked={neither}
              onChange={(v) => {
                if (v) {
                  setRefs(false)
                  setCtx(false)
                } else {
                  setRefs(true)
                  setCtx(true)
                }
              }}
              label="Neither"
              detail="start from a blank shot"
            />
          </div>
          <div className="mt-3 flex justify-end gap-1.5">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button ref={createBtn} type="button" className="btn btn-primary" onClick={create}>
              Create shot
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Option({ checked, onChange, label, detail }: { checked: boolean; onChange: (v: boolean) => void; label: string; detail: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 rounded px-1 py-1 text-sm hover:bg-line/50">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 accent-[#c8ff4d]" />
      <span>
        {label}
        <span className="block text-[11px] text-fg-3">{detail}</span>
      </span>
    </label>
  )
}
