import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

const rawSource = readFileSync('public/original/js/phoneme-worker.js', 'utf8')
  .replace(/^import .*\r?\n/, '');
const repository = 'qnighy/wav2vec2-xlsr-53-espeak-cv-ft-ONNX';
const revision = 'd2987af7ae07d53eafee15dc7190479062faa1e8';

type Progress = { status: string; file: string; progress?: number; loaded?: number; total?: number };
async function load(local: () => Promise<Response>, offline = false, events: Progress[] = [], storage?: unknown, host = 'edu-corex.kz') {
  const source = rawSource.split('import.meta.url').join(JSON.stringify('https://' + host + '/original/js/phoneme-worker.js'));
  const env = { useBrowserCache: true, allowLocalModels: true, allowRemoteModels: false, backends: { onnx: { wasm: {} } } };
  const messages: { id?: number; ready?: boolean; error?: string; type?: string; phase?: string; progress?: number; loaded?: number; total?: number }[] = [];
  const self: {
    navigator: { hardwareConcurrency: number };
    postMessage: (message: typeof messages[number]) => void;
    onmessage?: (event: { data: { id: number; type: string } }) => Promise<void>;
  } = { navigator: { hardwareConcurrency: 4 }, postMessage: message => messages.push(message) };
  // Reproduce Transformers' local-first resolution on a host returning SPA HTML.
  const model = vi.fn(async (name: string, options: { progress_callback: (event: Progress) => void }) => {
    if (name === repository && env.allowLocalModels) throw new Error('SPA HTML parsed as JSON');
    if (offline) throw new Error('Network unavailable');
    events.forEach(event => options.progress_callback(event));
    return {};
  });
  const extractor = vi.fn(async () => ({}));
  const fetch = vi.fn(async (url: URL | string) => String(url).endsWith('/config.json')
    ? local()
    : new Response(JSON.stringify({ '<pad>': 0, a: 1 })));
  new Function('env', 'AutoModelForCTC', 'Wav2Vec2FeatureExtractor', 'self', 'fetch', 'caches', source)(
    env, { from_pretrained: model }, { from_pretrained: extractor }, self, fetch, storage,
  );
  await self.onmessage!({ data: { id: 1, type: 'load' } });
  return { env, messages, model, extractor, fetch };
}

describe('phoneme model source selection', () => {
  it('reports weight bytes and initialization without treating config downloads as completion', async () => {
    const result = await load(async () => new Response('', { status: 404 }), false, [
      { status: 'progress', file: 'config.json', progress: 100 },
      { status: 'progress', file: 'onnx/model_q4.onnx', progress: 50, loaded: 50, total: 100 },
      { status: 'done', file: 'onnx/model_q4.onnx' },
    ]);
    expect(result.messages).toEqual([
      { type: 'download', phase: 'download', progress: 45, loaded: 50, total: 100 },
      { type: 'download', phase: 'initializing', progress: 90 },
      { id: 1, ready: true },
    ]);
  });
  it.each(['spa', '404', 'rejected'] as const)('loads through the hosted model path when local config is %s', async kind => {
    const result = await load(async () => {
      if (kind === 'rejected') throw new TypeError('File not found');
      return kind === 'spa'
        ? new Response('<!doctype html><html></html>', { headers: { 'Content-Type': 'text/html' } })
        : new Response('', { status: 404 });
    });
    expect(result.env.allowLocalModels).toBe(true);
    expect(result.env.allowRemoteModels).toBe(false);
    expect(result.model).toHaveBeenCalledWith('phoneme-web-v1', expect.objectContaining({ dtype: 'q4', device: 'wasm' }));
    expect(result.extractor).toHaveBeenCalledWith('phoneme-web-v1', {});
    expect(String(result.fetch.mock.calls.at(-1)?.[0])).toBe('https://edu-corex.kz/original/models/phoneme-web-v1/vocab.json');
    expect(result.messages).toEqual([{ id: 1, ready: true }]);
  });

  it('keeps the deployment alias on the hosted model route', async () => {
    const result = await load(async () => new Response('', { status: 404 }), false, [], undefined, 'inclusiveapp-i4fi-branch.vercel.app');
    expect(result.model).toHaveBeenCalledWith('phoneme-web-v1', expect.anything());
    expect(result.env.allowRemoteModels).toBe(false);
  });

  it('retains the pinned fallback for native and local installs without bundled weights', async () => {
    const result = await load(async () => new Response('', { status: 404 }), false, [], undefined, 'localhost');
    expect(result.model).toHaveBeenCalledWith(repository, expect.objectContaining({ revision, dtype: 'q4', device: 'wasm' }));
    expect(result.env.allowLocalModels).toBe(false);
    expect(result.env.allowRemoteModels).toBe(true);
  });

  it('publishes exact metadata and routes only the pinned ONNX file', () => {
    const dir = 'public/original/models/phoneme-web-v1/';
    const metadata = JSON.parse(readFileSync(dir + 'config.json', 'utf8'));
    expect(metadata.model_type).toBe('wav2vec2');
    expect(JSON.parse(readFileSync(dir + 'vocab.json', 'utf8'))['<pad>']).toBe(0);
    expect(JSON.parse(readFileSync(dir + 'preprocessor_config.json', 'utf8')).sampling_rate).toBe(16000);
    const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
    expect(config.rewrites.filter((route: { source: string }) => route.source.includes('phoneme-web-v1'))).toEqual([{
      source: '/original/models/phoneme-web-v1/onnx/model_q4.onnx',
      destination: `https://huggingface.co/${repository}/resolve/${revision}/onnx/model_q4.onnx`,
    }]);
  });

  it('keeps bundled weights local when their config is present', async () => {
    const result = await load(async () => new Response('{}', { headers: { 'Content-Type': 'application/json' } }));
    expect(result.env.allowLocalModels).toBe(true);
    expect(result.env.allowRemoteModels).toBe(false);
    expect(result.model).toHaveBeenCalledWith('phoneme', expect.objectContaining({ dtype: 'q4', device: 'wasm' }));
    expect(result.extractor).toHaveBeenCalledWith('phoneme', {});
    expect(result.messages).toEqual([{ id: 1, ready: true }]);
  });

  it('reports an actual remote failure without claiming readiness', async () => {
    const result = await load(async () => new Response('', { status: 404 }), true);
    expect(result.messages).toEqual([{ id: 1, error: 'Network unavailable' }]);
  });
});


describe('model metadata cache recovery', () => {
  it('removes old SPA HTML and corrupt JSON only for this model, preserving weights and other application data', async () => {
    const local = 'https://edu-corex.kz/original/models/';
    const remote = 'https://huggingface.co/' + repository + '/resolve/' + revision + '/';
    const values = new Map([
      [local + repository + '/config.json', '<!doctype html><title>SPA</title>'],
      [remote + 'preprocessor_config.json', '{truncated'],
      [local + 'phoneme/vocab.json', 'null'],
      [remote + 'config.json', '{"model_type":"wav2vec2"}'],
      [remote + 'onnx/model_q4.onnx', 'keep valid weights'],
      ['https://edu-corex.kz/unrelated.json', 'keep unrelated data'],
      ['https://huggingface.co/other/model/resolve/main/config.json', 'keep other models'],
    ]);
    const cache = {
      keys: vi.fn(async () => [...values.keys()].map(url => ({ url }))),
      match: vi.fn(async ({ url }: { url: string }) => new Response(values.get(url))),
      delete: vi.fn(async ({ url }: { url: string }) => values.delete(url)),
    };
    const result = await load(async () => new Response('', { status: 404 }), false, [], { open: vi.fn(async () => cache) });
    expect(result.messages).toEqual([{ id: 1, ready: true }]);
    expect(cache.delete.mock.calls.map(([key]) => key.url)).toEqual([
      local + repository + '/config.json', remote + 'preprocessor_config.json', local + 'phoneme/vocab.json',
    ]);
    expect(values.size).toBe(4);
    expect(values.has(remote + 'onnx/model_q4.onnx')).toBe(true);
    expect(values.has(remote + 'config.json')).toBe(true);
  });

  it('loads without the model cache if browser storage is inaccessible', async () => {
    const result = await load(async () => new Response('', { status: 404 }), false, [], {
      open: vi.fn(async () => { throw new Error('Storage disabled'); }),
    });
    expect(result.env.useBrowserCache).toBe(false);
    expect(result.messages).toEqual([{ id: 1, ready: true }]);
  });
});
