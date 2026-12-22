import { expect, mock, test } from 'claude-code/testing'

const SUPERFICIES = ['mobile', 'desktop', 'terminal', 'vscode'] as const

function motor(on: any) {
  mock.store(on)
  on('session.id', () => ({ value: 's1' }))
  on('ui.toast', () => ({ value: undefined }))
  on('command.register', () => ({ value: { command: 'proceso' } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('skill.prompt', (_: any, e: any) => ({ text: e.text }))
  on('prompt.compose', () => ({ sections: [{ id: 'intro', text: 'hola', scope: 'shared' }] }))
}
const proceso = async ($: any, args = '') => (await $.command.run({ command: 'proceso', args })).text as string
const skill = async ($: any, nombre: string) =>
  (await $.skill.prompt({ skill: nombre, text: 'SKILL', frontmatter: {}, source: 'plugin' })).text as string

test('muestra los 6 pasos en orden y empieza en el 1', async ($, on) => {
  motor(on)
  const t = await proceso($)
  const pos = ['priorizar-productos', 'identidad-cuenta', 'crear-tienda-shopify', 'politicas-legales-tienda', 'descripcion-pas-infografias', 'workflowoe'].map(s => t.indexOf(s))
  expect(pos.every((p, i) => p > (pos[i - 1] ?? -1))).toBe(true)
  expect(t).toContain('**Te toca:** paso 1')
})

test('listo, ir y reiniciar', async ($, on) => {
  motor(on)
  expect(await proceso($, 'listo')).toContain('**Te toca:** paso 2')
  expect(await proceso($, 'ir 3.1')).toContain('**Te toca:** paso 3.1')
  expect(await proceso($, 'listo')).toContain('**Te toca:** paso 4')
  await proceso($, 'listo')
  expect(await proceso($, 'listo')).toContain('Proceso completo')
  expect(await proceso($, 'reiniciar')).toContain('**Te toca:** paso 1')
  expect(await proceso($, 'ir 9')).toContain('Uso:')
})

test('en orden no avisa y avanza solo', async ($, on) => {
  motor(on)
  expect(await skill($, 'priorizar-productos:priorizar-productos')).toBe('SKILL')
  expect(await skill($, 'identidad-cuenta')).toBe('SKILL')
  expect(await proceso($)).toContain('**Te toca:** paso 2')
})

test('si se salta un paso, avisa; otras skills no cambian nada', async ($, on) => {
  motor(on)
  expect(await skill($, 'commit')).toBe('SKILL')
  const t = await skill($, 'workflowoe:workflowoe')
  expect(t).toContain('1 (/priorizar-productos)')
  expect(t).toContain('3.1 (/politicas-legales-tienda)')
})

test('Claude recibe el proceso y el avance', async ($, on) => {
  motor(on)
  await proceso($, 'ir 3.1')
  const { sections } = await $.prompt.compose({ model: 'm', promptModel: 'm', surfaces: [], tools: [], outputStyle: null, traits: [] } as any)
  expect(sections.length).toBe(2)
  expect(sections[1]?.text).toContain('toca el paso 3.1')
})

test('la tarjeta y la barra se dibujan en todas las superficies', async ($, on) => {
  motor(on)
  const text = await proceso($, 'ir 2')
  for (const surface of SUPERFICIES) {
    const tarjeta = await $.ui.mount({ plugin: 'proceso-producto', surface, component: 'CommandOutput', requestId: 'r1', props: { command: 'proceso', args: '', text, isErrored: false } })
    expect(await tarjeta.find({ key: 'listo' })).toBeDefined()
    await tarjeta.unmount()
    const barra = await $.ui.mount({ plugin: 'proceso-producto', surface, component: 'AbovePrompt', requestId: 'b1', props: { hasSurvey: false, isCollapsed: false, isWorking: false } } as any)
    expect((await barra.find({ type: 'Text', text: /Paso 2/ }))?.text).toContain('Paso 2')
    await barra.unmount()
  }
})
