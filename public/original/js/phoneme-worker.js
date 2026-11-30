import { env, AutoModelForCTC, Wav2Vec2FeatureExtractor } from '../vendor/phoneme/transformers.min.js';
const revision = 'd2987af7ae07d53eafee15dc7190479062faa1e8';
const repository = 'qnighy/wav2vec2-xlsr-53-espeak-cv-ft-ONNX';
const hostedModel = 'phoneme-web-v1';
const hostname = new URL(import.meta.url).hostname;
const staticSite = hostname === 'edu-corex.kz' || hostname === 'www.edu-corex.kz'
  || /^inclusiveapp(?:-[a-z0-9-]+)?\.vercel\.app$/.test(hostname);
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = true;
env.localModelPath = new URL('../models/', import.meta.url).href;
env.backends.onnx.wasm.wasmPaths = new URL('../vendor/phoneme/', import.meta.url).href;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, self.navigator.hardwareConcurrency || 1) : 1;
async function repairModelCache() {
  if (typeof caches === 'undefined') return;
  const prefixes = [
    new URL('../models/phoneme/', import.meta.url).href,
    new URL('../models/' + hostedModel + '/', import.meta.url).href,
    new URL('../models/' + repository + '/', import.meta.url).href,
    'https://huggingface.co/' + repository + '/resolve/',
  ];
  try {
    const cache = await caches.open('transformers-cache');
    for (const key of await cache.keys()) {
      if (!prefixes.some(prefix => key.url.startsWith(prefix)) || !new URL(key.url).pathname.endsWith('.json')) continue;
      const response = await cache.match(key);
      if (!response) continue;
      try {
        const value = await response.json();
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid model metadata');
      } catch {
        // Older SPA fallbacks were cached as successful model responses. Keep valid weights and other app data.
        await cache.delete(key);
      }
    }
  } catch {
    // Restricted or unreadable storage must not prevent a fresh network load.
    env.useBrowserCache = false;
  }
}
let ready;
async function load() {
  await repairModelCache();
  env.allowLocalModels = true;
  env.allowRemoteModels = false;
  let name = 'phoneme', options = {};
  let local;
  try { local = await fetch(new URL('../models/phoneme/config.json', import.meta.url)); } catch { local = null; }
  if (!local?.ok || !(local.headers.get('content-type') || '').includes('json')) {
    if (staticSite) {
      // Metadata is bundled, and the fixed weight URL is routed by the static host.
      name = hostedModel;
    } else {
      // Existing native and local installations without the offline pack have no Vercel route.
      name = repository; options = { revision };
      env.allowLocalModels = false;
      env.allowRemoteModels = true;
    }
  }
  const model = await AutoModelForCTC.from_pretrained(name, { ...options, dtype: 'q4', device: 'wasm', progress_callback: event => {
    // Only weights contribute download progress; small config files must not show 100%.
    if (!/\.onnx$/.test(event.file || '')) return;
    if (event.status === 'progress') self.postMessage({ type:'download', phase:'download',
      progress:Math.min(90,Math.max(0,(event.progress || 0) * 0.9)), loaded:event.loaded, total:event.total });
    if (event.status === 'done') self.postMessage({ type:'download', phase:'initializing', progress:90 });
  } });
  const extractor = await Wav2Vec2FeatureExtractor.from_pretrained(name, options);
  const vocabURL = name !== repository ? new URL('../models/' + name + '/vocab.json', import.meta.url).href
    : `https://huggingface.co/${repository}/resolve/${revision}/vocab.json`;
  const response = await fetch(vocabURL);
  if (!response.ok) throw new Error('Model vocabulary unavailable');
  const raw = await response.json();
  const vocab = []; for (const [phone, id] of Object.entries(raw)) vocab[id] = phone;
  // All network requests above download public weights/configuration; PCM never enters fetch.
  return { model, extractor, vocab };
}
self.onmessage = async event => {
  const { id, type, pcm } = event.data;
  try {
    ready ||= load(); const { model, extractor, vocab } = await ready;
    if (type === 'load') { self.postMessage({ id, ready: true }); return; }
    const audio = new Float32Array(pcm);
    try {
      const { logits } = await model(await extractor(audio));
      const [, frames, size] = logits.dims;
      const segments = []; let previous = -1;
      for (let frame = 0; frame < frames; frame++) {
        let best = 0; for (let i = 1; i < size; i++) if (logits.data[frame * size + i] > logits.data[frame * size + best]) best = i;
        let sum = 0; const maximum = logits.data[frame * size + best];
        for (let i = 0; i < size; i++) sum += Math.exp(logits.data[frame * size + i] - maximum);
        const confidence = 1 / sum;
        const segment = segments[segments.length - 1];
        if (best === previous && segment) { segment.end = (frame + 1) * 20; segment.confidence = Math.max(segment.confidence,confidence); }
        else segments.push({ phone: best === 0 ? '' : vocab[best], start: frame * 20, end: (frame + 1) * 20, confidence });
        previous = best;
      }
      self.postMessage({ id, segments });
    } finally { audio.fill(0); }
  } catch (error) { ready = undefined; self.postMessage({ id, error: String(error.message || error) }); }
};
