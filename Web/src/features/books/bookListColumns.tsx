import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  RefreshCw,
  Settings2,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  defaultColumnPreferences,
  getColumnPopupPosition,
  type ColumnDefinition,
  type ColumnPreference,
} from './columnPreferences'

export function TotalChaptersColumnLabel() {
  return (
    <>
      <span className="sm:hidden">Total</span>
      <span className="hidden sm:inline">Total chapters</span>
    </>
  )
}

export function ColumnSettingsPopup<T>({
  allowReorder = true,
  columns,
  preferences,
  title = 'Visible columns',
  onChange,
}: {
  allowReorder?: boolean
  columns: ColumnDefinition<T>[]
  preferences: ColumnPreference[]
  title?: string
  onChange: (next: ColumnPreference[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ left: 'auto', top: 'auto' })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  useEffect(() => {
    if (!open) {
      return
    }

    function updatePosition() {
      const rect = buttonRef.current?.getBoundingClientRect()
      if (!rect) {
        return
      }

      setPosition(getColumnPopupPosition(rect, window.innerWidth, window.innerHeight))
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open])

  function togglePopup() {
    if (open) {
      setOpen(false)
      return
    }

    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) {
      return
    }

    setPosition(getColumnPopupPosition(rect, window.innerWidth, window.innerHeight))
    setOpen(true)
  }

  function toggleColumn(id: string) {
    onChange(
      preferences.map((preference) =>
        preference.id === id ? { ...preference, visible: !preference.visible } : preference,
      ),
    )
  }

  function moveColumn(id: string, direction: -1 | 1) {
    const index = preferences.findIndex((preference) => preference.id === id)
    const nextIndex = index + direction
    if (index < 0 || nextIndex < 0 || nextIndex >= preferences.length) {
      return
    }

    const next = [...preferences]
    const [item] = next.splice(index, 1)
    if (!item) {
      return
    }
    next.splice(nextIndex, 0, item)
    onChange(next)
  }

  function resetColumns() {
    onChange(defaultColumnPreferences(columns))
  }

  return (
    <div className="inline-block text-left" ref={containerRef}>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Columns"
        ref={buttonRef}
        className="flex size-9 items-center justify-center rounded-control border border-line bg-transparent text-ink-2 hover:border-line-strong hover:text-ink"
        title="Choose columns"
        type="button"
        onClick={togglePopup}
      >
        <Settings2 aria-hidden="true" className="size-4" />
      </button>
      {open ? (
        <div
          className="ui-popover fixed grid w-[min(20rem,calc(100vw-1rem))] overflow-y-auto text-left normal-case tracking-normal"
          data-testid="column-settings-popup"
          role="dialog"
          style={{ ...position, maxHeight: `min(36rem, calc(100dvh - ${position.top} - 1rem))` }}
        >
          <div className="flex items-center justify-between gap-3 border-b border-line py-1.5 pr-2 pl-3.5">
            <div className="text-sm font-semibold text-ink">{title}</div>
            <button
              className="tablet-touch-target h-8 rounded-control border-0 bg-transparent px-2 text-xs font-semibold text-ink-3 hover:text-ink"
              type="button"
              onClick={resetColumns}
            >
              Reset
            </button>
          </div>
          <ul className="m-0 list-none p-1.5">
            {preferences.map((preference, index) => {
              const column = columns.find((item) => item.id === preference.id)
              if (!column) {
                return null
              }
              const name = typeof column.label === 'string' ? column.label : column.id

              return (
                <li
                  className="flex items-center gap-0.5 rounded-control hover:bg-selected"
                  key={preference.id}
                >
                  <button
                    aria-pressed={preference.visible}
                    className={`tablet-touch-target flex h-9 min-w-0 flex-1 items-center gap-2.5 border-0 bg-transparent px-2 text-left text-sm font-medium ${preference.visible ? 'text-ink' : 'text-ink-3'}`}
                    type="button"
                    onClick={() => toggleColumn(preference.id)}
                  >
                    <span
                      className={`relative h-4 w-7 shrink-0 rounded-full border transition ${preference.visible ? 'border-accent bg-accent' : 'border-line-focus bg-line'}`}
                    >
                      <span
                        className={`absolute top-0.5 size-2.5 rounded-full transition-all ${preference.visible ? 'left-3.5 bg-accent-ink' : 'left-0.5 bg-ink-3'}`}
                      />
                    </span>
                    {column.label}
                  </button>
                  {allowReorder ? (
                    <>
                      <MoveColumnButton
                        disabled={index === 0}
                        label={`Move ${name} up`}
                        onClick={() => moveColumn(preference.id, -1)}
                      >
                        <ChevronUp aria-hidden="true" className="size-4" />
                      </MoveColumnButton>
                      <MoveColumnButton
                        disabled={index === preferences.length - 1}
                        label={`Move ${name} down`}
                        onClick={() => moveColumn(preference.id, 1)}
                      >
                        <ChevronDown aria-hidden="true" className="size-4" />
                      </MoveColumnButton>
                    </>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function MoveColumnButton({
  children,
  disabled,
  label,
  onClick,
}: {
  children: ReactNode
  disabled: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      className="tablet-touch-target grid size-8 shrink-0 place-items-center rounded-control border-0 bg-transparent text-ink-3 hover:bg-raised hover:text-ink disabled:opacity-30"
      disabled={disabled}
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export function ColumnHeader<T>({
  activeDirection,
  isCyclic = false,
  column,
  onSort,
}: {
  activeDirection: string | null
  isCyclic?: boolean
  column: ColumnDefinition<T>
  onSort: (sortBy: string) => void
}) {
  const Icon =
    isCyclic && activeDirection
      ? RefreshCw
      : activeDirection === 'asc'
        ? ArrowUp
        : activeDirection === 'desc'
          ? ArrowDown
          : ChevronsUpDown

  const sortBy = column.sortBy
  if (!sortBy) {
    return <th className="border-b border-line px-3 py-3">{column.label}</th>
  }

  return (
    <th
      aria-sort={
        activeDirection === 'asc'
          ? 'ascending'
          : activeDirection === 'desc'
            ? 'descending'
            : undefined
      }
      className="border-b border-line px-3 py-3"
    >
      <button
        className={`group/sort inline-flex items-center gap-1 border-0 bg-transparent p-0 text-xs font-semibold tracking-[0.04em] uppercase hover:text-ink ${activeDirection ? 'text-ink-2' : 'text-ink-3'}`}
        type="button"
        onClick={() => onSort(sortBy)}
      >
        {column.label}
        <Icon
          aria-hidden="true"
          className={`size-3.5 ${activeDirection ? '' : 'opacity-0 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100'}`}
        />
      </button>
    </th>
  )
}
