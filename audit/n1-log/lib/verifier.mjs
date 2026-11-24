// Authorship filter and redactor for Claude Code and Codex transcripts, vendored from the memory system's
// testimony verifier so this audit runs standalone. A span of kind "user" is text the person typed; "user_pasted"
// is material she pasted (mail headers, quotes, code fences, shell sessions, long blocks). Tool results, harness
// wrappers and injected instructions or environment context are dropped. Pure functions; no I/O.
const injected = /^\s*(?:# AGENTS\.md instructions|<environment_context\b|<INSTRUCTIONS\b|<user_instructions\b)/;

// Treat unknown XML-like wrappers conservatively as harness content too.
// Unclosed wrappers consume the remainder; never join across a removed block.
function withoutHarness(text) {
  return text.split(/<([A-Za-z][\w-]*)(?:\s[^>]*)?>[\s\S]*?(?:<\/\1\s*>|$)/g)
    .filter((_, i) => i % 2 === 0).filter(s => s.trim());
}

export function splitPasted(text) {
  const lines = text.split(/\r?\n/);
  const marker = /^\s*(?:From:|To:|Subject:|Sent:|>|```|~~~|Last login:|(?:user|assistant|system|developer|human):|(?:\([^)]*\)\s*)?[\w.-]+@[\w.-]+[^\n]*[$%#]\s|[$%]\s)/i;
  let start = lines.findIndex(line => marker.test(line));
  // A framing sentence must explicitly introduce material; length alone is
  // never evidence that the first line is the author's framing.
  const framing = /^(?:and )?(?:here (?:is|was|are)|below (?:is|are)|for context|this (?:is|was) (?:the|our)|i(?:'m| am) pasting)\b/i;
  if (start < 0 && (lines.length > 12 || text.length > 1500)) {
    start = framing.test(lines[0].trim()) && lines.length > 1 ? 1 : 0;
  }
  if (start < 0) return text.trim() ? [{ text: text.trim(), kind: 'user' }] : [];
  const result = [];
  const before = lines.slice(0, start).join('\n').trim();
  if (before) result.push(...splitPasted(before));
  const pasted = lines.slice(start).join('\n').trim();
  if (pasted) result.push({ text: pasted, kind: 'user_pasted' });
  return result;
}

function records(text) {
  return text.split(/\r?\n/).flatMap((line, i) => {
    if (!line.trim()) return [];
    try { const value = JSON.parse(line); return value && typeof value === 'object' ? [{ value, line: i + 1 }] : []; }
    catch { return []; } // Damaged lines cannot establish authorship.
  });
}
function spansFor(texts, said_at, source_ref) {
  return texts.flatMap(text => injected.test(text) ? [] : withoutHarness(text)
    .flatMap(splitPasted).map(span => ({ ...span, said_at: said_at ?? null, source_ref })));
}
function validateSha(fileSha) {
  if (!/^[a-f0-9]{64}$/i.test(fileSha ?? '')) throw new TypeError('fileSha must be SHA-256 hex');
}
export function parseClaudeCodeTranscript(jsonlText, { fileSha }) {
  validateSha(fileSha);
  return records(jsonlText).flatMap(({ value: r }) => {
    if (r.type !== 'user' || r.message?.role !== 'user' || r.isSidechain !== false || r.isMeta === true ||
        (r.origin !== undefined && r.origin?.kind !== 'human') ||
        (r.promptSource !== undefined && r.promptSource !== 'typed') ||
        r.toolUseResult !== undefined || r.sourceToolAssistantUUID !== undefined ||
        typeof r.uuid !== 'string' || !r.uuid.trim()) return [];
    const content = r.message.content;
    const texts = typeof content === 'string' ? [content] : Array.isArray(content)
      ? content.filter(b => b?.type === 'text' && typeof b.text === 'string').map(b => b.text) : [];
    return spansFor(texts, r.timestamp, `cc:${fileSha}#${r.uuid}`);
  });
}
export function parseCodexRollout(jsonlText, { fileSha }) {
  validateSha(fileSha);
  return records(jsonlText).flatMap(({ value: r, line }) => {
    const p = r.payload;
    if (r.type !== 'response_item' || p?.type !== 'message' || p.role !== 'user' || !Array.isArray(p.content)) return [];
    return spansFor(p.content.filter(b => b?.type === 'input_text' && typeof b.text === 'string').map(b => b.text),
      r.timestamp, `codex:${fileSha}#${line}`);
  });
}

// Credential and PII patterns removed before any text is stored or sent to the classifier.
const CREDENTIAL_PATTERNS = [
  /(?:password|passwd|pwd|pass)\s*[:=]\s*\S+/gi,                         // password: X, pwd = X
  /\S+@\S+\s*\/\s*\S+/g,                                                  // user@host / secret
  /(?:login|credentials?|creds)\s*(?:[:—-])\s*[^\n.]+/gi,                  // login: ..., creds - ...
  /\b\w+\s*\/\s*\S*(?:password|pass|pwd|secret|key|token|admin|root|!)\S*/gi, // name / secret-looking value
  /(?:shpat|sk|pk|re|whsec|xoxb|xoxp|ghp|gho|glpat|Bearer|token)[-_][A-Za-z0-9_\-]{20,}/g, // prefixed API tokens
  /(?:api[_-]?key|secret|token|access[_-]?token)\s*[:=]\s*['"]?[A-Za-z0-9+/\-_]{32,}['"]?/gi,
  /(?:AKIA|ASIA)[A-Z0-9]{16}/g,                                           // AWS-style keys
  /(?:sk|pk|rk)_(?:test|live)_[A-Za-z0-9]{24,}/g,                         // payment-provider keys
  /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g,
  /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,                                         // 16-digit card numbers
  /\b\d{3}-\d{2}-\d{4}\b/g,                                               // US SSN
];
export function scrubCredentials(text) {
  if (!text || typeof text !== 'string') return text;
  let s = text;
  for (const p of CREDENTIAL_PATTERNS) { p.lastIndex = 0; s = s.replace(p, '[REDACTED]'); }
  return s;
}
export function redactTestimony(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const cleaned = scrubCredentials(text)
    .replace(/\b(?:re_|pk1_|sk1_|sk-proj-|sk-ant-)[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/\bBearer\s+[A-Za-z0-9._~+\/-]+=*/gi, '[REDACTED]')
    .replace(/\b[A-Za-z0-9_+\/-]{64,}={0,2}/g, '[REDACTED]');
  return { text: cleaned, redacted: cleaned !== text };
}
