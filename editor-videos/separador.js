'use strict';
/*
 * Separación de voz y música con MDX-Net (modelo Kim_Vocal_2) — corre en un Web Worker.
 * Implementación propia del pre/post-proceso descrito en la ficha del modelo:
 * 44.1 kHz estéreo, STFT con n_fft 7680, hop 1024 y ventana Hann; 3072 bandas; trozos de 256 cuadros con solape.
 * Créditos: modelo Kim_Vocal_2 de KimberleyJensen (uso libre declarado por la autora), distribuido por
 * Ultimate Vocal Remover (Anjok07, aufr33); arquitectura MDX-Net de kuielab (MIT).
 *
 * Entrada (postMessage): { L, R: Float32Array a 44100 Hz, ortBase, modeloUrl }
 * Salida: { tipo:'progreso', valor, texto } … y al final { tipo:'fin', L, R, compensa, segundos } con la VOZ.
 */
const N_FFT = 7680, HOP = 1024, DIM_F = 3072, DIM_T = 256, COMPENSA = 1.009;
const CHUNK = HOP * (DIM_T - 1);      // 261120 muestras por trozo
const TRIM = N_FFT / 2;               // 3840
const GEN = CHUNK - 2 * TRIM;
const SHA256 = 'ce74ef3b6a6024ce44211a07be9cf8bc6d87728cc852a68ab34eb8e58cde9c8b';
const TAM_MODELO = 66759214;

const avisar = (valor, texto) => postMessage({ tipo: 'progreso', valor, texto });

/* ---------- FFT radix-2 (tamaño M) + Bluestein para tamaño N arbitrario ---------- */
function crearFFT(M) {
  const niveles = Math.log2(M), cos = new Float64Array(M / 2), sin = new Float64Array(M / 2), rev = new Uint32Array(M);
  for (let i = 0; i < M / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / M); sin[i] = Math.sin(2 * Math.PI * i / M); }
  for (let i = 0; i < M; i++) { let r = 0, x = i; for (let j = 0; j < niveles; j++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
  return (re, im, inversa) => {
    for (let i = 0; i < M; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let tam = 2; tam <= M; tam <<= 1) {
      const mitad = tam >> 1, paso = M / tam;
      for (let i = 0; i < M; i += tam) {
        for (let j = 0, k = 0; j < mitad; j++, k += paso) {
          const a = i + j, b = a + mitad, c = cos[k], s = inversa ? sin[k] : -sin[k];
          const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
      }
    }
  };
}
/** DFT compleja de tamaño N (no potencia de 2) por el algoritmo de Bluestein. */
function crearDFT(N) {
  let M = 1; while (M < 2 * N - 1) M <<= 1;
  const fft = crearFFT(M);
  const cRe = new Float64Array(N), cIm = new Float64Array(N); // c[n] = e^{-iπ n²/N}
  for (let n = 0; n < N; n++) { const a = Math.PI * ((n * n) % (2 * N)) / N; cRe[n] = Math.cos(a); cIm[n] = -Math.sin(a); }
  const bRe = new Float64Array(M), bIm = new Float64Array(M); // b[m] = conj(c[m]) en ambos lados
  bRe[0] = cRe[0]; bIm[0] = -cIm[0];
  for (let m = 1; m < N; m++) { bRe[m] = bRe[M - m] = cRe[m]; bIm[m] = bIm[M - m] = -cIm[m]; }
  fft(bRe, bIm, false);
  const aRe = new Float64Array(M), aIm = new Float64Array(M);
  /** Transforma xRe/xIm (longitud N) en su sitio. */
  return (xRe, xIm) => {
    aRe.fill(0); aIm.fill(0);
    for (let n = 0; n < N; n++) { aRe[n] = xRe[n] * cRe[n] - xIm[n] * cIm[n]; aIm[n] = xRe[n] * cIm[n] + xIm[n] * cRe[n]; }
    fft(aRe, aIm, false);
    for (let k = 0; k < M; k++) { const r = aRe[k] * bRe[k] - aIm[k] * bIm[k]; aIm[k] = aRe[k] * bIm[k] + aIm[k] * bRe[k]; aRe[k] = r; }
    fft(aRe, aIm, true);
    for (let k = 0; k < N; k++) { const r = aRe[k] / M, i = aIm[k] / M; xRe[k] = r * cRe[k] - i * cIm[k]; xIm[k] = r * cIm[k] + i * cRe[k]; }
  };
}

const dft = crearDFT(N_FFT);
const VENTANA = new Float64Array(N_FFT);
for (let n = 0; n < N_FFT; n++) VENTANA[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N_FFT); // Hann periódica
const zRe = new Float64Array(N_FFT), zIm = new Float64Array(N_FFT);

/** STFT (center=True, relleno por reflexión) de un trozo estéreo → tensor [4, DIM_F, DIM_T] (L re, L im, R re, R im). */
function stft(cl, cr) {
  const datos = new Float32Array(4 * DIM_F * DIM_T), largo = cl.length;
  const refl = (i) => (i < 0 ? -i : i >= largo ? 2 * (largo - 1) - i : i);
  for (let t = 0; t < DIM_T; t++) {
    const ini = t * HOP - N_FFT / 2;
    for (let n = 0; n < N_FFT; n++) { const j = refl(ini + n), w = VENTANA[n]; zRe[n] = cl[j] * w; zIm[n] = cr[j] * w; }
    dft(zRe, zIm);
    for (let f = 3; f < DIM_F; f++) { // las 3 primeras bandas se ponen a cero, como en la referencia
      const g = (N_FFT - f) % N_FFT, a = zRe[f], b = zIm[f], c = zRe[g], d = zIm[g];
      datos[(0 * DIM_F + f) * DIM_T + t] = (a + c) / 2;
      datos[(1 * DIM_F + f) * DIM_T + t] = (b - d) / 2;
      datos[(2 * DIM_F + f) * DIM_T + t] = (b + d) / 2;
      datos[(3 * DIM_F + f) * DIM_T + t] = -(a - c) / 2;
    }
  }
  return datos;
}
/** iSTFT del tensor [4, DIM_F, DIM_T] → dos canales de CHUNK muestras. */
function istft(datos) {
  const largoP = CHUNK + N_FFT, yl = new Float64Array(largoP), yr = new Float64Array(largoP), env = new Float64Array(largoP);
  for (let t = 0; t < DIM_T; t++) {
    zRe.fill(0); zIm.fill(0);
    for (let f = 0; f < DIM_F; f++) {
      const lr = datos[(0 * DIM_F + f) * DIM_T + t], li = f === 0 ? 0 : datos[(1 * DIM_F + f) * DIM_T + t];
      const rre = datos[(2 * DIM_F + f) * DIM_T + t], ri = f === 0 ? 0 : datos[(3 * DIM_F + f) * DIM_T + t];
      // Z = L + iR (para irfft conjunta); guardamos conj(Z) para hacer la inversa con la DFT directa.
      zRe[f] = lr - ri; zIm[f] = -(li + rre);
      if (f > 0) { const g = N_FFT - f; zRe[g] = lr + ri; zIm[g] = -(-li + rre); }
    }
    dft(zRe, zIm);
    const ini = t * HOP;
    for (let n = 0; n < N_FFT; n++) {
      const w = VENTANA[n];
      yl[ini + n] += (zRe[n] / N_FFT) * w; yr[ini + n] += (-zIm[n] / N_FFT) * w; env[ini + n] += w * w;
    }
  }
  const ol = new Float32Array(CHUNK), or = new Float32Array(CHUNK);
  for (let i = 0; i < CHUNK; i++) { const j = i + N_FFT / 2, e = env[j] > 1e-11 ? env[j] : 1; ol[i] = yl[j] / e; or[i] = yr[j] / e; }
  return [ol, or];
}

/* ---------- modelo ---------- */
async function hex(buf) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map((b) => b.toString(16).padStart(2, '0')).join(''); }
async function obtenerModelo(url) {
  let cache = null; try { cache = await caches.open('ev-modelos-v1'); } catch (e) { /* sin Cache API */ }
  const guardado = cache && await cache.match(url);
  if (guardado) { avisar(0.3, 'Cargando el modelo guardado…'); return new Uint8Array(await guardado.arrayBuffer()); }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`no se pudo descargar el modelo (${r.status})`);
  const total = +r.headers.get('content-length') || TAM_MODELO;
  let bytes = new Uint8Array(total), n = 0;
  const lector = r.body.getReader();
  for (;;) {
    const { done, value } = await lector.read(); if (done) break;
    if (n + value.length > bytes.length) { const b = new Uint8Array(Math.max(bytes.length * 2, n + value.length)); b.set(bytes); bytes = b; }
    bytes.set(value, n); n += value.length;
    avisar(0.3 * n / total, `Descargando el modelo (solo la primera vez)… ${(n / 1048576).toFixed(0)} de ${(total / 1048576).toFixed(0)} MB`);
  }
  bytes = bytes.subarray(0, n);
  avisar(0.3, 'Verificando el modelo…');
  if ((await hex(bytes)) !== SHA256) throw new Error('el modelo descargado no coincide con su huella SHA-256; no se usa');
  if (cache) { try { await cache.put(url, new Response(bytes.slice())); } catch (e) { /* sin espacio: se descargará otra vez */ } }
  return bytes;
}

/* ---------- separación completa ---------- */
async function separar({ L, R, ortBase, modeloUrl }) {
  const t0 = Date.now();
  importScripts(ortBase + 'ort.wasm.min.js');
  /* global ort */
  ort.env.wasm.wasmPaths = ortBase; ort.env.wasm.numThreads = 1;
  const bytes = await obtenerModelo(modeloUrl);
  avisar(0.32, 'Preparando el modelo…');
  const sesion = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  const entrada = sesion.inputNames[0], salida = sesion.outputNames[0];

  const largo = L.length, pad = GEN + TRIM - (largo % GEN), total = TRIM + largo + pad;
  const mezL = new Float32Array(total), mezR = new Float32Array(total);
  mezL.set(L, TRIM); mezR.set(R, TRIM);
  const resL = new Float64Array(total), resR = new Float64Array(total), div = new Float64Array(total);
  const paso = CHUNK - N_FFT, trozos = Math.ceil(total / paso);
  for (let k = 0, i = 0; i < total; i += paso, k++) {
    avisar(0.32 + 0.68 * k / trozos, `Separando… parte ${k + 1} de ${trozos}`);
    const fin = Math.min(i + CHUNK, total), real = fin - i;
    const cl = new Float32Array(CHUNK), cr = new Float32Array(CHUNK);
    cl.set(mezL.subarray(i, fin)); cr.set(mezR.subarray(i, fin));
    const tensor = new ort.Tensor('float32', stft(cl, cr), [1, 4, DIM_F, DIM_T]);
    const res = await sesion.run({ [entrada]: tensor });
    const [ol, or] = istft(res[salida].data);
    for (let j = 0; j < real; j++) {
      const w = real > 1 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * j / (real - 1)) : 1; // np.hanning
      resL[i + j] += ol[j] * w; resR[i + j] += or[j] * w; div[i + j] += w;
    }
  }
  const vozL = new Float32Array(largo), vozR = new Float32Array(largo);
  for (let i = 0; i < largo; i++) { const d = div[i + TRIM]; vozL[i] = d > 0 ? resL[i + TRIM] / d : 0; vozR[i] = d > 0 ? resR[i + TRIM] / d : 0; }
  await sesion.release?.();
  postMessage({ tipo: 'fin', L: vozL, R: vozR, compensa: COMPENSA, segundos: (Date.now() - t0) / 1000 }, [vozL.buffer, vozR.buffer]);
}

if (typeof self !== 'undefined') self.onmessage = ({ data }) => {
  separar(data).catch((e) => postMessage({ tipo: 'error', mensaje: e && e.message ? e.message : String(e) }));
};
// Para pruebas: exporta las piezas si se carga fuera de un worker.
if (typeof module !== 'undefined') module.exports = { crearDFT, stft, istft, N_FFT, HOP, DIM_F, DIM_T, CHUNK };
