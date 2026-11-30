// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { X } from 'lucide-react'
import { useT } from '@/i18n'
import { useView } from '@/store/view'
import { useProblems, type BottomTab } from '@/store/problems'
import { ProblemsPanel } from '@/docTools/ProblemsPanel'
import { SearchPanel } from './SearchPanel'

/** Painel inferior: busca em arquivos e Problemas (análise de código e validações). */
export function BottomPanel() {
  const t = useT()
  const toggle = useView((s) => s.toggle)
  const tab = useProblems((s) => s.bottomTab)
  const setTab = useProblems((s) => s.setBottomTab)
  const problemCount = useProblems((s) => s.problems.length)
  const tabs: { id: BottomTab; label: string }[] = [
    { id: 'search', label: t('bottom.search') },
    { id: 'problems', label: problemCount ? t('bottom.problemsCount', { n: problemCount }) : t('bottom.problems') }
  ]
  return (
    <div className="flex h-full flex-col bg-surface">
      <div role="tablist" className="flex h-[30px] shrink-0 items-center gap-4 border-b border-border bg-chrome px-3 text-xs font-semibold uppercase tracking-wide text-zinc-600">
        {tabs.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)} className={`py-1.5 uppercase ${tab === x.id ? 'border-b-2 border-accent' : 'border-b-2 border-transparent hover:text-zinc-900'}`}>
            {x.label}
          </button>
        ))}
        <button type="button" aria-label={t('bottom.close')} onClick={() => toggle('bottomPanelVisible')} className="ml-auto rounded p-0.5 hover:bg-zinc-300">
          <X size={14} />
        </button>
      </div>
      {tab === 'search' ? <SearchPanel /> : <ProblemsPanel />}
    </div>
  )
}
