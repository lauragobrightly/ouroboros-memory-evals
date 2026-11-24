// One Gemini REST request per process. The key arrives only in this child's
// environment (GEMINI_API_KEY) and never appears in stdout, stderr or files.
// stdin: {"model","system","prompt"} or {"list":true}
const key = process.env.GEMINI_API_KEY;
if (!key) { console.error('GEMINI_API_KEY missing from child env'); process.exit(2); }
const input = JSON.parse(await new Promise(r => { let s = ''; process.stdin.on('data', d => s += d); process.stdin.on('end', () => r(s)); }));
const base = 'https://generativelanguage.googleapis.com/v1beta';
const scrub = s => String(s).split(key).join('[key]');
try {
  if (input.list) {
    const res = await fetch(`${base}/models?pageSize=200`, { headers: { 'x-goog-api-key': key } });
    const body = await res.json();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(body).slice(0, 500)}`);
    console.log(JSON.stringify({ models: (body.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name) }));
  } else {
    const req = { contents: [{ role: 'user', parts: [{ text: input.prompt }] }] };
    if (input.system) req.systemInstruction = { parts: [{ text: input.system }] };
    if (input.json_schema) req.generationConfig = { responseMimeType: 'application/json', responseJsonSchema: input.json_schema };
    const res = await fetch(`${base}/models/${encodeURIComponent(input.model)}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(req),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(body).slice(0, 800)}`);
    const cand = body.candidates?.[0];
    const text = (cand?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
    if (!text) throw new Error('empty response, finishReason=' + cand?.finishReason);
    console.log(JSON.stringify({ text, model_version: body.modelVersion, usage: body.usageMetadata, finish_reason: cand?.finishReason, response_id: body.responseId }));
  }
} catch (e) { console.error(scrub(e.message)); process.exit(1); }
