// One Reflection Beam request per process (OpenAI-compatible Chat Completions). The key arrives only in this
// child's environment (REFLECTION_API_KEY, passed by lib/cli.mjs) and never appears in
// stdout, stderr or files. stdin: {"model","system","prompt","max_tokens"}.
// stdout: {text, reasoning, model, usage, finish_reason, id}. Exit 3 = rate limited or overloaded (retryable).
const key = process.env.REFLECTION_API_KEY;
if (!key) { console.error('REFLECTION_API_KEY missing from child env'); process.exit(2); }
const input = JSON.parse(await new Promise(r => { let s = ''; process.stdin.on('data', d => s += d); process.stdin.on('end', () => r(s)); }));
const URL_ = 'https://api.reflection.ai/openai/v1/chat/completions';
const scrub = s => String(s).split(key).join('[key]');
try {
  const messages = [];
  if (input.system) messages.push({ role: 'system', content: input.system });
  messages.push({ role: 'user', content: input.prompt });
  const res = await fetch(URL_, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: input.model, messages, max_tokens: input.max_tokens || 8000 }),
    signal: AbortSignal.timeout(input.timeout_ms || 600000),
  });
  const raw = await res.text(); let body; try { body = JSON.parse(raw); } catch { body = { raw: raw.slice(0, 800) }; }
  if (!res.ok) {
    console.error(scrub(`HTTP ${res.status} retry-after=${res.headers.get('retry-after') ?? ''}: ${JSON.stringify(body).slice(0, 800)}`));
    process.exit([408, 409, 425, 429, 500, 502, 503, 504, 529].includes(res.status) ? 3 : 1);
  }
  const ch = body.choices?.[0], msg = ch?.message || {};
  const text = (msg.content || '').trim();
  if (!text) { console.error('empty content, finish_reason=' + ch?.finish_reason + ', reasoning_chars=' + (msg.reasoning_content || '').length); process.exit(4); }
  console.log(JSON.stringify({ text, reasoning: msg.reasoning_content ?? null, model: body.model, usage: body.usage, finish_reason: ch?.finish_reason, id: body.id }));
} catch (e) { console.error(scrub(e.name === 'TimeoutError' ? 'timeout' : e.message)); process.exit(3); }
