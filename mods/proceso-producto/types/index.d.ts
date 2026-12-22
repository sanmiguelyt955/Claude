// `actual`: id del paso en curso (null si no ha empezado). `hechos`: ids terminados.
export type Avance = { actual: string | null; hechos: string[] }

declare module 'claude-code' {
  interface PluginState {
    'proceso-producto': { avance: Avance }
  }
}
