/* Runs the open models off the main thread, so the page stays responsive while a model works (module worker).
   Messages in:  {id, op:'load', kind, spec}   {id, op:'embed', kind, texts}   {id, op:'next', kind, prompt}   {id, op:'chat', kind, messages, max, temperature}
   Messages out: {id, progress, file}   {id, text} (streamed reply so far)   {id, ok:true, result}   {id, ok:false, error} */
import * as T from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
const M = {};
self.onmessage = async ({ data: m }) => {
  const send = x => self.postMessage(Object.assign({ id: m.id }, x));
  try {
    if (m.op === 'load') {
      const cb = p => { if (p && p.status === 'progress' && p.total) send({ progress: p.loaded / p.total, file: p.file }); }, s = m.spec;
      if (!M[m.kind]) {
        if (s.task === 'embed') M[m.kind] = { ex: await T.pipeline('feature-extraction', s.repo, { dtype: s.dtype, progress_callback: cb }) };
        else if (s.task === 'next') M[m.kind] = { tok: await T.AutoTokenizer.from_pretrained(s.repo), model: await T.AutoModelForCausalLM.from_pretrained(s.repo, { dtype: s.dtype, model_file_name: s.file, progress_callback: cb }) };
        else if (s.task === 'chat') M[m.kind] = { gen: await T.pipeline('text-generation', s.repo, { dtype: s.dtype, progress_callback: cb }) };
        else throw new Error('unknown task ' + s.task);
      }
      return send({ ok: true, result: true });
    }
    const k = M[m.kind];
    if (!k) throw new Error('model ' + m.kind + ' is not loaded');
    if (m.op === 'embed') { const out = await k.ex(m.texts, { pooling: 'mean', normalize: true }); return send({ ok: true, result: out.tolist() }); }
    if (m.op === 'next') {
      const out = await k.model(await k.tok(m.prompt)), lg = out.logits, [, seq, vocab] = lg.dims;
      const scores = new Float32Array(lg.data.subarray((seq - 1) * vocab, seq * vocab));
      return self.postMessage({ id: m.id, ok: true, result: scores }, [scores.buffer]);
    }
    if (m.op === 'chat') {
      let text = '';
      const streamer = new T.TextStreamer(k.gen.tokenizer, { skip_prompt: true, skip_special_tokens: true, callback_function: t => { text += t; send({ text }); } });
      const sample = (m.temperature || 0) > 0;
      const out = await k.gen(m.messages, { max_new_tokens: m.max || 120, do_sample: sample, temperature: sample ? m.temperature : undefined, streamer });
      const last = out[0].generated_text;
      return send({ ok: true, result: (Array.isArray(last) ? last[last.length - 1].content : text) || text });
    }
    throw new Error('unknown op ' + m.op);
  } catch (e) { send({ ok: false, error: String(e && e.message || e) }); }
};
