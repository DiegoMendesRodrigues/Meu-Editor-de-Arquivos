// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import {
  AArrowDown,
  AArrowUp,
  ALargeSmall,
  Bold,
  Braces,
  ListTree,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  Copy,
  CopyX,
  Eye,
  FilePlus,
  FileCheck2,
  FolderOpen,
  GitCompareArrows,
  Heading,
  Italic,
  Link,
  List,
  ListIndentDecrease,
  ListIndentIncrease,
  ListOrdered,
  Pencil,
  Printer,
  Redo2,
  RemoveFormatting,
  Replace,
  Save,
  SaveAll,
  Scissors,
  Search,
  Send,
  Strikethrough,
  Table,
  TableProperties,
  TriangleAlert,
  Undo2,
  X,
  type LucideIcon
} from 'lucide-react'
import * as cmd from '@/commands'
import { useT } from '@/i18n'
import { NEW_TYPES, NEW_TYPE_GROUPS, newTypeLabel, type NewType } from '@/newTypes'
import * as md from '@/markdown/editorFormatting'
import { canPreview, useActiveDocument } from '@/store/documents'
import { useShortcutText } from '@/keymap/dispatch'
import { runToolCommand } from '@/docTools/commands'
import { useProblems } from '@/store/problems'
import { KEY_COMMAND_BY_ID } from '@/keymap/registry'
import type { MessageKey } from '@shared/i18n'

/** Dica do botão: o texto e, se houver, o atalho atual do comando (Mapeador de atalhos do teclado). */
function useTip(): (id: string, text?: MessageKey) => string {
  const t = useT()
  const k = useShortcutText()
  return (id, text) => {
    const label = text ? t(text) : (KEY_COMMAND_BY_ID.get(id)?.label(t) ?? id)
    const keys = k(id)
    return keys ? `${label} (${keys})` : label
  }
}

function ToolButton({
  icon: Icon,
  label,
  onClick,
  disabled
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      // Evita tirar o foco (e a seleção) do editor ao clicar no botão.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="mea-toolbar-icon shrink-0 rounded p-[5px] text-zinc-700 hover:bg-zinc-200 active:bg-zinc-300 disabled:pointer-events-none disabled:text-zinc-300"
    >
      <Icon size={17} strokeWidth={1.75} />
    </button>
  )
}

const Divider = () => <div className="mx-1 h-5 w-px shrink-0 bg-zinc-300" />

const HEADINGS = [
  { level: 1, className: 'text-xl font-semibold' },
  { level: 2, className: 'text-lg font-semibold' },
  { level: 3, className: 'text-base font-semibold' },
  { level: 4, className: 'font-semibold' },
  { level: 5, className: 'text-sm font-semibold' },
  { level: 6, className: 'text-xs font-semibold' },
  { level: 0, className: '' }
]

/** Botão "Novo" (Markdown) com seta para escolher o tipo do documento. */
function NewMenu() {
  const t = useT()
  const tip = useTip()
  const item = (type: NewType) => (
    <DropdownMenu.Item
      key={type.ext}
      onSelect={() => cmd.newFile(type.ext)}
      className="cursor-default px-3 py-1 text-[13px] outline-none data-[highlighted]:bg-accent data-[highlighted]:text-white"
    >
      {newTypeLabel(type, t)}
    </DropdownMenu.Item>
  )
  return (
    <div className="flex shrink-0 items-center">
      <ToolButton icon={FilePlus} label={tip('file.new', 'toolbar.new')} onClick={() => cmd.newFile()} />
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          title={t('toolbar.newOtherType')}
          aria-label={t('toolbar.newTypeChoose')}
          className="mea-toolbar-icon -ml-1 flex items-center rounded p-1 text-zinc-700 outline-none hover:bg-zinc-200 data-[state=open]:bg-zinc-200"
        >
          <ChevronDown size={12} />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={2}
            className="z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-48 overflow-y-auto rounded-md border border-border bg-surface py-1 shadow-lg"
          >
            {NEW_TYPES.map(item)}
            <DropdownMenu.Separator className="my-1 h-px bg-border" />
            {NEW_TYPE_GROUPS.map((group) => (
              <DropdownMenu.Sub key={group.titleKey}>
                <DropdownMenu.SubTrigger className="flex cursor-default items-center justify-between gap-4 px-3 py-1 text-[13px] outline-none data-[highlighted]:bg-accent data-[state=open]:bg-accent data-[highlighted]:text-white data-[state=open]:text-white">
                  {t(group.titleKey)}
                  <ChevronRight size={12} />
                </DropdownMenu.SubTrigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.SubContent
                    sideOffset={2}
                    className="z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-48 overflow-y-auto rounded-md border border-border bg-surface py-1 shadow-lg"
                  >
                    {group.types.map(item)}
                  </DropdownMenu.SubContent>
                </DropdownMenu.Portal>
              </DropdownMenu.Sub>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  )
}

function HeadingMenu({ disabled }: { disabled: boolean }) {
  const t = useT()
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        disabled={disabled}
        title={t('toolbar.headings')}
        aria-label={t('toolbar.headings')}
        onMouseDown={(e) => e.preventDefault()}
        className="mea-toolbar-icon flex shrink-0 items-center rounded p-[5px] text-zinc-700 outline-none hover:bg-zinc-200 disabled:pointer-events-none disabled:text-zinc-300 data-[state=open]:bg-zinc-200"
      >
        <Heading size={17} strokeWidth={1.75} />
        <ChevronDown size={12} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={2}
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="z-50 min-w-44 rounded-md border border-border bg-surface py-1 shadow-lg"
        >
          {HEADINGS.map((h) => (
            <DropdownMenu.Item
              key={h.level}
              onSelect={() => md.heading(h.level)}
              className={`cursor-default px-3 py-1.5 outline-none data-[highlighted]:bg-accent data-[highlighted]:text-white ${h.className}`}
            >
              {h.level === 0 ? t('toolbar.normalText') : t('toolbar.heading', { n: h.level })}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export function Toolbar() {
  const t = useT()
  const tip = useTip()
  const doc = useActiveDocument()
  const hasPreview = canPreview(doc)
  const isMarkdown = doc?.language === 'markdown'
  const isApi = doc?.language === 'apireq'
  const previewing = hasPreview && doc?.mode === 'preview'
  // A formatação vale para Markdown, tanto no texto quanto na visualização (que também é editável).
  const formatOff = !isMarkdown
  // Desfazer/refazer: no JSON em árvore não há o que desfazer; no Markdown formatado, sim.
  const historyOff = previewing && !isMarkdown
  // CSV não tem linguagem própria no editor (é texto): vale a extensão do arquivo.
  const isCsv = !!doc && /\.(csv|tsv)$/i.test(doc.name)
  // "Exibir problemas" só aparece quando a análise de código deixou resultados.
  const problemCount = useProblems((s) => s.problems.length)

  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border bg-surface px-2">
      {/* Em janelas estreitas os ícones rolam na horizontal; o botão à direita fica sempre inteiro. */}
      <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]" data-testid="toolbar-icons">
      <NewMenu />
      <ToolButton icon={FolderOpen} label={tip('file.open', 'toolbar.open')} onClick={() => void cmd.openFile()} />
      <ToolButton icon={Save} label={tip('file.save', 'toolbar.save')} onClick={() => void cmd.save()} />
      <ToolButton icon={SaveAll} label={tip('file.saveAll', 'toolbar.saveAll')} onClick={() => void cmd.saveAll()} disabled={!doc} />
      <ToolButton icon={X} label={tip('file.close', 'toolbar.close')} onClick={() => void cmd.closeFile()} disabled={!doc} />
      <ToolButton icon={CopyX} label={tip('file.closeAll', 'toolbar.closeAll')} onClick={() => void cmd.closeAll()} disabled={!doc} />
      <ToolButton icon={Printer} label={tip('file.print', 'toolbar.print')} onClick={() => void cmd.printDocument()} disabled={!doc} />
      <Divider />
      <ToolButton icon={Scissors} label={tip('edit.cut', 'toolbar.cut')} onClick={() => void cmd.editCommand('cut')} />
      <ToolButton icon={Copy} label={tip('edit.copy', 'toolbar.copy')} onClick={() => void cmd.editCommand('copy')} />
      <ToolButton icon={ClipboardPaste} label={tip('edit.paste', 'toolbar.paste')} onClick={() => void cmd.editCommand('paste')} />
      <Divider />
      <ToolButton icon={AArrowUp} label={tip('view.fontIncrease', 'toolbar.fontIncrease')} onClick={cmd.zoomIn} />
      <ToolButton icon={AArrowDown} label={tip('view.fontDecrease', 'toolbar.fontDecrease')} onClick={cmd.zoomOut} />
      <ToolButton icon={ALargeSmall} label={tip('view.fontReset', 'toolbar.fontReset')} onClick={cmd.zoomReset} />
      <Divider />
      <ToolButton icon={Undo2} label={tip('edit.undo', 'toolbar.undo')} onClick={cmd.undo} disabled={historyOff} />
      <ToolButton icon={Redo2} label={tip('edit.redo', 'toolbar.redo')} onClick={cmd.redo} disabled={historyOff} />
      <Divider />
      <ToolButton icon={Search} label={tip('search.find', 'toolbar.find')} onClick={cmd.find} disabled={previewing} />
      <ToolButton icon={Replace} label={tip('search.replace', 'toolbar.replace')} onClick={cmd.replace} disabled={previewing} />
      <ToolButton icon={GitCompareArrows} label={tip('tools.compare', 'toolbar.compare')} onClick={cmd.openCompare} />

      {isMarkdown && (
        <>
          <Divider />
          <HeadingMenu disabled={formatOff} />
          <ToolButton icon={List} label={tip('md.bulletList', 'toolbar.bulletList')} onClick={md.bulletList} disabled={formatOff} />
          <ToolButton icon={ListOrdered} label={tip('md.numberedList', 'toolbar.numberedList')} onClick={md.numberedList} disabled={formatOff} />
          <ToolButton icon={ListIndentDecrease} label={`${t('toolbar.outdent')} (Shift+Tab)`} onClick={md.outdent} disabled={formatOff} />
          <ToolButton icon={ListIndentIncrease} label={`${t('toolbar.indent')} (Tab)`} onClick={md.indent} disabled={formatOff} />
          <Divider />
          <ToolButton icon={Bold} label={tip('md.bold', 'toolbar.bold')} onClick={md.bold} disabled={formatOff} />
          <ToolButton icon={Italic} label={tip('md.italic', 'toolbar.italic')} onClick={md.italic} disabled={formatOff} />
          <ToolButton icon={Strikethrough} label={tip('md.strike', 'toolbar.strike')} onClick={md.strikethrough} disabled={formatOff} />
          <ToolButton icon={Link} label={tip('md.link', 'toolbar.link')} onClick={md.link} disabled={formatOff} />
          <ToolButton icon={Table} label={tip('md.table', 'toolbar.table')} onClick={md.table} disabled={formatOff} />
          <ToolButton icon={RemoveFormatting} label={tip('md.clearFormat', 'toolbar.clearFormat')} onClick={md.removeFormatting} disabled={formatOff} />
        </>
      )}

      {(doc?.language === 'json' || isApi) && !previewing && (
        <>
          <Divider />
          <ToolButton icon={Braces} label={`${t('toolbar.formatJson')} (Shift+Alt+F)`} onClick={cmd.formatDocument} />
        </>
      )}

      {isCsv && !previewing && (
        <>
          <Divider />
          <ToolButton icon={FileCheck2} label={tip('csv.validate', 'toolbar.csvValidate')} onClick={() => runToolCommand('csv.validate')} />
          <ToolButton icon={TableProperties} label={tip('csv.query', 'toolbar.csvQuery')} onClick={() => runToolCommand('csv.query')} />
        </>
      )}

      {problemCount > 0 && (
        <>
          <Divider />
          <ToolButton icon={TriangleAlert} label={tip('lint.panel', 'toolbar.problems')} onClick={() => runToolCommand('lint.panel')} />
        </>
      )}

      </div>

      <div className="flex shrink-0 items-center gap-2">
        {hasPreview && (
          <button
            type="button"
            onClick={cmd.togglePreview}
            title={tip('view.togglePreview', 'toolbar.togglePreview')}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-border px-2.5 py-1 text-zinc-700 hover:bg-zinc-100"
          >
            {previewing ? <Pencil size={14} /> : isMarkdown ? <Eye size={14} /> : isApi ? <Send size={14} /> : <ListTree size={14} />}
            {previewing ? t('toolbar.editText') : isMarkdown ? t('toolbar.preview') : isApi ? t('apiClient.builder') : t('toolbar.tree')}
          </button>
        )}
      </div>
    </div>
  )
}
