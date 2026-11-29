// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Device Flow: mostra o código para o usuário digitar em github.com/login/device e consulta o andamento
 * no intervalo pedido pelo GitHub, só enquanto esta janela estiver aberta.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { DeviceFlowStart, GitHubAccount } from '@shared/github'
import { useT } from '@/i18n'
import { useGitHub, type GitHubFailure } from '@/store/github'
import { buttonClass, primaryButtonClass } from '@/components/Modal'
import { GitHubErrorBox } from './common'

type Phase = 'starting' | 'waiting' | 'expired' | 'denied' | 'error'

export function GitHubDeviceFlow({ onConnected }: { onConnected: (account: GitHubAccount) => void }) {
  const t = useT()
  const [flow, setFlow] = useState<DeviceFlowStart | null>(null)
  const [phase, setPhase] = useState<Phase>('starting')
  const [error, setError] = useState<GitHubFailure | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const active = useRef<string | null>(null)

  const stop = useCallback(() => {
    clearTimeout(timer.current)
    if (active.current) void window.api.github.cancelAuth(active.current)
    active.current = null
  }, [])

  const poll = useCallback(
    (flowId: string, interval: number) => {
      timer.current = setTimeout(async () => {
        if (active.current !== flowId) return
        const res = await window.api.github.pollAuth(flowId)
        if (active.current !== flowId) return
        if (!res.ok) {
          active.current = null
          setError({ code: res.code })
          return setPhase('error')
        }
        const s = res.data
        if (s.state === 'pending') return poll(flowId, s.interval)
        active.current = null
        if (s.state === 'connected') {
          void useGitHub.getState().loadStatus()
          return onConnected(s.account)
        }
        setPhase(s.state === 'expired' ? 'expired' : s.state === 'denied' ? 'denied' : 'error')
      }, interval * 1000)
    },
    [onConnected]
  )

  const start = useCallback(async () => {
    stop()
    setPhase('starting')
    setError(null)
    const res = await window.api.github.startAuth()
    if (!res.ok) {
      setError({ code: res.code })
      return setPhase('error')
    }
    setFlow(res.data)
    active.current = res.data.flowId
    setPhase('waiting')
    poll(res.data.flowId, res.data.interval)
  }, [poll, stop])

  useEffect(() => {
    void start()
    return stop
  }, [start, stop])

  return (
    <div className="flex flex-col gap-3 text-sm" data-testid="github-device-flow" data-phase={phase}>
      {phase === 'starting' && <p className="text-zinc-500">{t('github.device.starting')}</p>}
      {phase === 'waiting' && flow && (
        <>
          <p>{t('github.device.instructions')}</p>
          <p className="select-all text-center font-mono text-3xl font-semibold tracking-widest" data-testid="github-user-code">
            {flow.userCode}
          </p>
          <div className="flex justify-center">
            <button type="button" className={primaryButtonClass} onClick={() => void window.api.github.openVerification(flow.flowId)}>
              {t('github.device.open', { url: flow.verificationUri.replace(/^https?:\/\//, '') })}
            </button>
          </div>
          <p className="text-center text-[12px] text-zinc-500">{t('github.device.waiting')}</p>
        </>
      )}
      {phase === 'expired' && <p className="text-amber-700">{t('github.device.expired')}</p>}
      {phase === 'denied' && <p className="text-amber-700">{t('github.device.denied')}</p>}
      {error && <GitHubErrorBox error={error} />}
      {(phase === 'expired' || phase === 'denied' || phase === 'error') && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void start()}>
          {t('github.device.retry')}
        </button>
      )}
    </div>
  )
}
