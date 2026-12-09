import type { JSX } from 'preact'
import { Fragment } from 'preact'
import type { HighlightRange } from '../domain/analyzeMessage'

/**
 * Renders matched phrases as <mark> without ever using innerHTML.
 * Ranges are assumed merged and sorted by the analyzer.
 */
export function HighlightedText({
  text,
  ranges,
}: {
  text: string
  ranges: HighlightRange[]
}) {
  if (ranges.length === 0) return <>{text}</>

  const parts: Array<JSX.Element | string> = []
  let cursor = 0

  ranges.forEach((range, index) => {
    const start = Math.max(0, Math.min(range.start, text.length))
    const end = Math.max(start, Math.min(range.end, text.length))
    if (start > cursor) parts.push(text.slice(cursor, start))
    if (end > start) parts.push(<mark key={`hit-${index}`} className="hit">{text.slice(start, end)}</mark>)
    cursor = Math.max(cursor, end)
  })

  if (cursor < text.length) parts.push(text.slice(cursor))

  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>{part}</Fragment>
      ))}
    </>
  )
}
