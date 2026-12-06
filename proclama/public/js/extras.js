// Pestaña «Extras»: lo que en ProPresenter son Props, Mensajes y Audio, hecho con código propio.
//  - Props: gráficos o rótulos que se ponen encima de todo y se quedan aunque cambien las diapositivas.
//  - Mensajes con datos: plantillas como «Padres de {Niño}, favor de pasar a {Lugar}»; se rellenan al mostrarlas.
//  - Audio: música de fondo que suena en esta computadora (la del operador), con repetir y lista seguida.
import { uid, messageTokens, fillMessage } from '../shared/model.js';
import { resolveSrc } from './store.js';
import { icon } from './icons.js';

export const PROP_POS = [['br', 'Abajo a la derecha'], ['bl', 'Abajo a la izquierda'], ['tr', 'Arriba a la derecha'], ['tl', 'Arriba a la izquierda'],
  ['lower', 'Rótulo inferior (franja)'], ['center', 'Centro'], ['full', 'Pantalla completa']];

export function createExtras({ store, h, act, field, openDialog, toast, body }) {
  const volKey = 'proclama.volume';
  const player = document.getElementById('player');
  try { player.volume = Number(localStorage.getItem(volKey) ?? 0.8); } catch { player.volume = 0.8; }
  const audios = () => store.db.media.filter(m => m.kind === 'audio');
  const isOn = (id) => store.live.props?.some(p => p.id === id);

  // ---------- Reproductor: obedece al estado en vivo (también lo puede parar el control remoto) ----------
  let playing = 0;
  async function syncAudio() {
    const a = store.live.audio;
    if (!a?.on) { if (!player.paused) player.pause(); playing = 0; return; }
    if (a.n === playing) { player.loop = a.loop; return; }
    playing = a.n;
    const url = await resolveSrc(a.src);
    if (!url || store.live.audio.n !== a.n) return;
    player.src = url; player.loop = a.loop; player.currentTime = 0;
    player.play().catch(() => toast('El navegador no dejó reproducir el audio: toca la página y vuelve a intentarlo'));
  }
  player.onended = () => {
    const a = store.live.audio;
    if (!a?.on || a.loop) return;
    const list = audios(), i = list.findIndex(m => m.src === a.src);
    const next = store.db.settings.audioAll && i >= 0 ? list[i + 1] : null;
    if (next) play(next);
    else store.dispatch({ type: 'audio' });
  };
  const play = (m) => store.dispatch({ type: 'audio', src: m.src, name: m.name, loop: !!store.db.settings.audioLoop });

  // ---------- Props ----------
  function editProp(prop) {
    const isNew = !store.db.props.includes(prop);
    const name = h('input', { value: prop.name ?? '' });
    const text = h('textarea', { value: prop.text ?? '', rows: 2, placeholder: 'Ej.: Pastor Juan Pérez' });
    const pos = h('select', {}, PROP_POS.map(([v, l]) => h('option', { value: v, selected: (prop.pos || 'br') === v }, l)));
    const size = h('input', { type: 'number', min: 5, max: 100, step: 5, value: prop.size ?? 25 });
    const color = h('input', { type: 'color', value: prop.color || '#ffffff' });
    const bgc = h('input', { type: 'color', value: (prop.bgColor || '#000000').slice(0, 7) });
    openDialog(isNew ? 'Nuevo prop' : 'Editar prop', [
      field('Nombre', name),
      prop.kind === 'text' && field('Texto', text),
      h('div', { class: 'drow' }, field('Posición', pos), field('Tamaño (% del ancho)', size, 'sm')),
      prop.kind === 'text' && h('div', { class: 'drow' }, field('Color de la letra', color, 'sm'), field('Color de la franja', bgc, 'sm')),
      h('p', { class: 'muted' }, 'Un prop se queda en pantalla encima de las diapositivas hasta que lo quites (o pulses F4).'),
    ], [
      ['Cancelar'],
      ['Guardar', () => {
        if (prop.kind === 'text' && !text.value.trim()) { toast('Escribe el texto'); return false; }
        Object.assign(prop, { name: name.value.trim() || (prop.kind === 'text' ? text.value.trim().slice(0, 30) : 'Prop'), pos: pos.value, size: Number(size.value) || 25 });
        if (prop.kind === 'text') Object.assign(prop, { text: text.value.trim(), color: color.value, bgColor: bgc.value + 'b3' });
        if (isNew) store.db.props.push(prop);
        store.saveDb();
        if (isOn(prop.id)) store.dispatch({ type: 'prop', prop, value: true }); // si está en pantalla se actualiza
        view();
      }, 'primary'],
    ]);
  }
  const propFile = h('input', { type: 'file', accept: 'image/*,video/*', hidden: true, onchange: async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const m = await store.uploadMedia(f);
      editProp({ id: uid(), kind: m.kind, src: m.src, name: m.name, pos: 'br', size: 20 });
    } catch (err) { toast(err.message); }
  } });

  function propCard(p) {
    const prev = h('button', { class: 'xprev', title: isOn(p.id) ? 'Quitar de la pantalla' : 'Mostrar en pantalla', onclick: () => store.dispatch({ type: 'prop', prop: p }) },
      p.kind === 'text' ? p.text : null);
    if (p.kind !== 'text') resolveSrc(p.src).then(u => { if (u) prev.replaceChildren(p.kind === 'video' ? h('video', { src: u + '#t=0.5', muted: true, preload: 'metadata' }) : h('img', { src: u, alt: '' })); });
    const on = isOn(p.id);
    return h('div', { class: 'xcard' + (on ? ' on' : '') }, prev, h('div', { class: 'cap ell' }, p.name),
      h('div', { class: 'acts' },
        act(on ? 'x' : 'play', on ? 'Quitar de la pantalla' : 'Mostrar en pantalla', () => store.dispatch({ type: 'prop', prop: p }), on ? 'Quitar' : 'Mostrar', on ? '' : 'go'),
        act('edit', 'Editar', () => editProp(p)),
        act('trash', 'Eliminar', () => {
          if (!confirm(`¿Eliminar el prop «${p.name}»?`)) return;
          store.db.props = store.db.props.filter(x => x !== p); store.saveDb();
          if (isOn(p.id)) store.dispatch({ type: 'prop', prop: p, value: false });
          view();
        }, '', 'danger')));
  }

  // ---------- Mensajes con datos ----------
  function editMessage(m) {
    const isNew = !store.db.messages.includes(m);
    const name = h('input', { value: m.name ?? '', placeholder: 'Ej.: Llamar a padres' });
    const text = h('textarea', { value: m.text ?? '', rows: 3, placeholder: 'Padres de {Niño}, favor de pasar a {Lugar}' });
    openDialog(isNew ? 'Nuevo mensaje' : 'Editar mensaje', [
      field('Nombre', name), field('Texto', text),
      h('p', { class: 'muted' }, 'Escribe entre llaves {así} cada dato que cambia. Al mostrarlo, Proclama te pedirá esos datos.'),
    ], [
      ['Cancelar'],
      ['Guardar', () => {
        if (!text.value.trim()) { toast('Escribe el texto del mensaje'); return false; }
        Object.assign(m, { name: name.value.trim() || text.value.trim().slice(0, 30), text: text.value.trim() });
        if (isNew) store.db.messages.push(m);
        store.saveDb(); view();
      }, 'primary'],
    ]);
  }
  function showMessage(m) {
    const keys = messageTokens(m.text);
    const show = (values) => { store.dispatch({ type: 'alert', text: fillMessage(m.text, values), value: true }); toast('Mensaje en pantalla. Quítalo con F6'); };
    if (!keys.length) return show({});
    const inputs = keys.map(k => h('input', { placeholder: k }));
    const preview = h('p', { class: 'muted' }, m.text);
    const upd = () => { preview.textContent = fillMessage(m.text, Object.fromEntries(keys.map((k, i) => [k, inputs[i].value.trim() || `{${k}}`]))); };
    inputs.forEach(i => i.addEventListener('input', upd));
    const go = () => {
      if (inputs.some(i => !i.value.trim())) { toast('Completa los datos'); return false; }
      show(Object.fromEntries(keys.map((k, i) => [k, inputs[i].value.trim()])));
    };
    inputs.at(-1).addEventListener('keydown', (e) => { if (e.key === 'Enter' && go() !== false) document.getElementById('dlg').close(); });
    openDialog(m.name, [h('div', { class: 'tokens' }, keys.map((k, i) => field(k, inputs[i]))), preview], [['Cancelar'], ['Mostrar', go, 'primary']]);
    setTimeout(() => inputs[0].focus(), 50);
  }

  // ---------- Audio ----------
  const audioFile = h('input', { type: 'file', accept: 'audio/*', multiple: true, hidden: true, onchange: async (e) => {
    for (const f of e.target.files) { try { await store.uploadMedia(f); } catch (err) { toast(`${f.name}: ${err.message}`); } }
    e.target.value = ''; view();
  } });

  function view() {
    const db = store.db, a = store.live.audio;
    db.props ??= []; db.messages ??= [];
    const vol = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: player.volume, 'aria-label': 'Volumen',
      oninput: (e) => { player.volume = Number(e.target.value); try { localStorage.setItem(volKey, e.target.value); } catch { /* sin almacenamiento */ } } });
    const setting = (key, label, title) => h('label', { class: 'check', title }, h('input', { type: 'checkbox', checked: !!db.settings[key],
      onchange: (e) => { db.settings[key] = e.target.checked; store.saveDb(); if (key === 'audioLoop' && store.live.audio.on) store.dispatch({ type: 'audio', ...store.live.audio, loop: e.target.checked, keep: true }); } }), label);
    body.replaceChildren(h('div', { class: 'extras' },
      h('section', {},
        h('h3', {}, icon('layers', 16), 'Props'),
        h('p', { class: 'muted' }, 'Gráficos o rótulos que se quedan encima de todo: el logo en una esquina, el nombre del predicador, un aviso fijo. Toca uno para mostrarlo u ocultarlo. F4 los quita todos.'),
        h('div', { class: 'xbar' },
          h('button', { onclick: () => propFile.click() }, icon('image', 16), 'Prop de imagen o video…'),
          h('button', { onclick: () => editProp({ id: uid(), kind: 'text', text: '', name: '', pos: 'lower', size: 60 }) }, icon('text', 16), 'Rótulo de texto…'), propFile),
        db.props.length ? h('div', { class: 'cards' }, db.props.map(propCard)) : h('p', { class: 'muted' }, 'Aún no hay props.')),
      h('section', {},
        h('h3', {}, icon('message', 16), 'Mensajes con datos'),
        h('p', { class: 'muted' }, 'Mensajes que se repiten y solo cambia un dato, como el nombre de un niño o unas placas. Se muestran en la franja de alertas. F6 lo quita.'),
        h('div', { class: 'xbar' }, h('button', { onclick: () => editMessage({ id: uid(), name: '', text: '' }) }, icon('plus', 16), 'Nuevo mensaje…')),
        db.messages.map(m => h('div', { class: 'xrow' },
          h('span', { class: 'main' }, h('b', { class: 'ell' }, m.name), h('small', { class: 'ell' }, m.text)),
          act('play', 'Mostrar este mensaje', () => showMessage(m), 'Mostrar', 'go'),
          act('edit', 'Editar', () => editMessage(m)),
          act('trash', 'Eliminar', () => { if (confirm(`¿Eliminar «${m.name}»?`)) { db.messages = db.messages.filter(x => x !== m); store.saveDb(); view(); } }, '', 'danger')))),
      h('section', {},
        h('h3', {}, icon('speaker', 16), 'Música y audio'),
        h('p', { class: 'muted' }, 'Suena por los altavoces de esta computadora, no del proyector. F5 la detiene.'),
        h('div', { class: 'xbar' },
          h('button', { onclick: () => audioFile.click() }, icon('plus', 16), 'Añadir música…'), audioFile,
          h('button', { disabled: !a.on, onclick: () => store.dispatch({ type: 'audio' }) }, icon('stop', 16), 'Detener'),
          setting('audioLoop', 'Repetir', 'Vuelve a empezar la misma canción al terminar'),
          setting('audioAll', 'Seguir con la siguiente', 'Al terminar, toca la siguiente de la lista'),
          h('span', { class: 'check' }, icon('speaker', 16), vol)),
        audios().length ? audios().map(m => {
          const on = a.on && a.src === m.src;
          return h('div', { class: 'xrow' + (on ? ' on' : '') },
            h('span', { class: 'main' }, h('b', { class: 'ell' }, m.name), h('small', {}, on ? 'Sonando ahora' : 'Audio')),
            on ? act('stop', 'Detener', () => store.dispatch({ type: 'audio' }), 'Detener')
              : act('play', 'Reproducir', () => play(m), 'Reproducir', 'go'),
            act('trash', 'Eliminar', async () => { if (confirm(`¿Eliminar «${m.name}»?`)) { if (on) store.dispatch({ type: 'audio' }); await store.deleteMedia(m.id); view(); } }, '', 'danger'));
        }) : h('p', { class: 'muted' }, 'Aún no hay música. Formatos: MP3, M4A, WAV, OGG, FLAC.')),
    ));
  }

  return { view, syncAudio, play, showMessage };
}
