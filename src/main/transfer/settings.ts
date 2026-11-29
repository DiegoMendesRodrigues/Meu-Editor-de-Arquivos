// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Configurações de transferência (`userData/transfer-settings.json`), lidas uma vez e gravadas ao mudar. */
import { DEFAULT_TRANSFER_SETTINGS, settingsSchema, type TransferSettings } from '@shared/transfer'

export interface SettingsStorage {
  read(): Promise<string | null>
  write(text: string): Promise<void>
}

export class TransferSettingsStore {
  private current: TransferSettings = { ...DEFAULT_TRANSFER_SETTINGS }

  constructor(private readonly storage: SettingsStorage) {}

  async load(): Promise<TransferSettings> {
    try {
      const text = await this.storage.read()
      const parsed = settingsSchema.safeParse(text ? { ...DEFAULT_TRANSFER_SETTINGS, ...(JSON.parse(text) as object) } : DEFAULT_TRANSFER_SETTINGS)
      this.current = parsed.success ? parsed.data : { ...DEFAULT_TRANSFER_SETTINGS }
    } catch {
      this.current = { ...DEFAULT_TRANSFER_SETTINGS }
    }
    return this.get()
  }

  get(): TransferSettings {
    return { ...this.current }
  }

  async set(raw: unknown): Promise<TransferSettings> {
    this.current = settingsSchema.parse(raw)
    await this.storage.write(JSON.stringify(this.current, null, 2))
    return this.get()
  }
}
