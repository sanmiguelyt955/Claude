import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Avance } from '../types'

type Paso = { id: string; skill: string; que: string; listo: string }

// Orden dicho por Sanmi (22 dic 2026). Para cambiar el proceso, edita esta lista.
const PASOS: Paso[] = [
  { id: '1', skill: 'priorizar-productos', que: 'Elegir qué producto probar primero', listo: 'foto, nombre, qué hace y si va en inglés' },
  { id: '2', skill: 'identidad-cuenta', que: 'Nombre, @, descripción, logo y colores', listo: 'foto, para qué sirve, a quién, idioma y dominio' },
  { id: '3', skill: 'crear-tienda-shopify', que: 'Montar la tienda (sin publicar el tema)', listo: 'foto limpia, ángulo, precio y copia del tema sin publicar' },
  { id: '3.1', skill: 'politicas-legales-tienda', que: 'Políticas legales de la tienda', listo: 'dominio, países, correo, envíos y plazo de devolución (90 o 14 días)' },
  { id: '4', skill: 'descripcion-pas-infografias', que: 'Descripción PAS e infografías; después se publica el tema', listo: 'ángulo, viral de referencia, medidas y qué trae la caja' },
  { id: '5', skill: 'workflowoe', que: 'Videos, canciones y subida', listo: 'pantallazo del proveedor, país y de 3 a 5 virales' },
]

const VACIO: Avance = { actual: null, hechos: [] }
const avance = atom({ plugin: 'proceso-producto', key: 'avance' } as const, VACIO)

const indice = (id: string | null) => PASOS.findIndex(p => p.id === id)
const faltanAntes = (a: Avance, i: number) => PASOS.slice(0, i).filter(p => !a.hechos.includes(p.id))

// El paso que toca: el que está en curso o el primero sin terminar.
function toca(a: Avance): Paso | undefined {
  return PASOS[indice(a.actual)] ?? PASOS.find(p => !a.hechos.includes(p.id))
}

function marcarListo(a: Avance): Avance {
  const p = toca(a)
  if (p === undefined) return a
  return { actual: null, hechos: [...a.hechos.filter(id => id !== p.id), p.id] }
}

// Al usar la skill de un paso, el que estaba en curso se da por terminado,
// salvo que se hubiera abierto saltándose otros.
function empezar(a: Avance, i: number): Avance {
  const p = PASOS[i]!
  const previo = indice(a.actual)
  const cierra = previo >= 0 && previo !== i && faltanAntes(a, previo).length === 0
  const hechos = cierra ? [...a.hechos, PASOS[previo]!.id] : a.hechos
  return { actual: p.id, hechos: hechos.filter(id => id !== p.id) }
}

// Cada chat lleva su propio avance: un chat = un producto.
async function guardar($: any, fn: (a: Avance) => Avance): Promise<Avance> {
  let nuevo = VACIO
  await update($, avance, a => (nuevo = fn(a)))
  await $.store.set(`avance:${await $.session.id()}`, nuevo)
  return nuevo
}

const icono = (a: Avance, p: Paso) =>
  a.hechos.includes(p.id) ? '✅' : toca(a)?.id === p.id ? '👉' : '⬜'

function lista(a: Avance) {
  const p = toca(a)
  const filas = PASOS.map(x => `${icono(a, x)} **${x.id}.** \`/${x.skill}\` · ${x.que}`).join('\n\n')
  const sigue = p === undefined ? '🎉 Proceso completo.' : `**Te toca:** paso ${p.id}, \`/${p.skill}\`. Ten listo: ${p.listo}.`
  return `${filas}\n\n${sigue}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const guardado = (await $.store.get(`avance:${await $.session.id()}`)) as Avance | undefined
    if (Array.isArray(guardado?.hechos)) await update($, avance, () => guardado as Avance)
    await $.command.register({
      name: 'proceso',
      description: 'Proceso de producto nuevo y en qué paso vas: /proceso listo · ir 3.1 · reiniciar',
    })

    return next(e)
  })

  on('command.run', { command: 'proceso' }, async ($, e) => {
    const [orden = '', cual = ''] = e.args.trim().toLowerCase().split(/\s+/)
    if (orden === '') return { text: lista(await read($, avance)) }
    if (orden === 'listo') return { text: lista(await guardar($, marcarListo)) }
    if (orden === 'reiniciar') return { text: lista(await guardar($, () => VACIO)) }
    if (orden === 'ir' && indice(cual) >= 0) {
      const i = indice(cual)
      return { text: lista(await guardar($, () => ({ actual: cual, hechos: PASOS.slice(0, i).map(p => p.id) }))) }
    }

    return { text: 'Uso: `/proceso`, `/proceso listo`, `/proceso ir 3.1` o `/proceso reiniciar`' }
  })

  // Claude conoce el proceso y puede recordarlo cuando se le pregunte.
  on('prompt.compose', async ($, e, next) => {
    const { sections } = await next(e)
    const a = await read($, avance)
    const p = toca(a)
    const text = [
      '# Proceso de producto nuevo de Sanmi (mod proceso-producto)',
      'Orden obligatorio de skills para cada producto nuevo de dropshipping:',
      ...PASOS.map(x => `${x.id}. /${x.skill}: ${x.que}.`),
      'No se hacen videos antes del paso 5. El tema de Shopify se publica al terminar el paso 4.',
      `Avance en este chat: terminados ${a.hechos.join(', ') || 'ninguno'}; ${p === undefined ? 'proceso completo' : `toca el paso ${p.id}`}.`,
      'Si Sanmi pregunta por el proceso, qué sigue, o empieza un producto nuevo, recuérdale el orden y el paso que toca. Si pide algo de un paso posterior, dile qué falta antes. En otros temas no lo menciones. El avance se corrige con /proceso ir <paso>.',
    ].join('\n')

    return { sections: [...sections, { id: 'proceso-producto:orden', text, scope: 'session' as const }] }
  })

  // Al usar una skill del proceso: avanza, y si se saltó algo, avisa.
  on('skill.prompt', async ($, e, next) => {
    const out = await next(e)
    const i = PASOS.findIndex(p => p.skill === e.skill.split(':').pop())
    if (i < 0) return out
    const a = await guardar($, x => empezar(x, i))
    const faltan = faltanAntes(a, i)
    if (faltan.length === 0) return out
    const cuales = faltan.map(p => `${p.id} (/${p.skill})`).join(', ')
    $.ui.toast(`⚠️ Te saltaste: ${cuales}`)

    return {
      ...out,
      text: `${out.text}\n\n[Mod proceso-producto] Este es el paso ${PASOS[i]!.id} y antes faltan: ${cuales}. Antes de empezar, díselo a Sanmi en una línea y pregúntale si ya los hizo o quiere volver a ellos.`,
    }
  })

  on('ui.render', { component: 'CommandOutput' }, async ($, e, next) => {
    if (e.props.command !== 'proceso' || e.props.isErrored || e.props.text.startsWith('Uso:')) return next(e)
    const { Box, Button, Markdown, Text } = $.ui.resolve(e)
    const p = toca(await read($, avance))

    return (
      <Box flexDirection="column" borderStyle="round" borderColor="claude" paddingX={1} gap="xs">
        <Text bold color="claude">🧭 Proceso de producto nuevo</Text>
        <Markdown text={e.props.text} />
        {p !== undefined && (
          <Button
            key="listo"
            label={`✓ Terminé el paso ${p.id}`}
            onPress={() => {
              void $.command.run({ command: 'proceso', args: 'listo' })
            }}
          />
        )}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const a = await read($, avance)
    const p = toca(a)
    // Solo aparece cuando ya se empezó un producto.
    if (e.props.hasSurvey || p === undefined || (a.actual === null && a.hechos.length === 0)) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box gap="sm">
        <Text>🧭 Paso {p.id}: {p.que}</Text>
        <Button
          key="ver"
          label="Ver proceso"
          onPress={() => {
            void $.command.run({ command: 'proceso', args: '' })
          }}
        />
      </Box>
    )
  })
}
