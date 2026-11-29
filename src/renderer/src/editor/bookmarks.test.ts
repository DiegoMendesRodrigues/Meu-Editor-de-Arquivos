// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/editor/editorRef', () => ({ getActiveEditor: () => null }))
vi.mock('@/editor/monacoSetup', () => ({
  monaco: {
    Range: class {
      constructor(public startLineNumber: number, public startColumn: number, public endLineNumber: number, public endColumn: number) {}
    },
    editor: { TrackedRangeStickiness: { NeverGrowsWhenTypingAtEdges: 1 }, OverviewRulerLane: { Left: 1 }, MouseTargetType: { GUTTER_LINE_DECORATIONS: 3 } }
  }
}))

import { bookmarkedLines, lineRuns, otherLines, toggleBookmark } from './bookmarks'

/** Modelo mínimo: guarda as decorações por id. */
function fakeModel() {
  const decos = new Map<string, { id: string; range: { startLineNumber: number }; options: { linesDecorationsClassName?: string } }>()
  let next = 0
  return {
    getAllDecorations: () => [...decos.values()],
    getLineDecorations: (line: number) => [...decos.values()].filter((d) => d.range.startLineNumber === line),
    deltaDecorations: (old: string[], add: { range: { startLineNumber: number }; options: object }[]) => {
      old.forEach((id) => decos.delete(id))
      return add.map((a) => {
        const id = String(next++)
        decos.set(id, { id, ...a })
        return id
      })
    }
  }
}

describe('marcadores', () => {
  it('põe e tira o marcador da linha', () => {
    const model = fakeModel() as never
    toggleBookmark(model, 5)
    toggleBookmark(model, 2)
    expect(bookmarkedLines(model)).toEqual([2, 5])
    toggleBookmark(model, 5)
    expect(bookmarkedLines(model)).toEqual([2])
  })
  it('agrupa linhas em blocos e acha as linhas sem marcador', () => {
    expect(lineRuns([1, 2, 3, 5, 7, 8])).toEqual([[1, 3], [5, 5], [7, 8]])
    expect(otherLines([2, 4], 5)).toEqual([1, 3, 5])
  })
})
