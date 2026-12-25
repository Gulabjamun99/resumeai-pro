// Vercel Serverless Function: /api/cv/update
// Secure server-side dual-provider LLM routing (Gemini Primary -> Groq Fallback -> Safe Stop)
// PRIVATE KEYS ARE NEVER EXPOSED TO CLIENT JAVASCRIPT

import { applyCors, checkRateLimit } from '../_security.js';

export const config = {
  maxDuration: 60
};

export default async function handler(req, res) {
  // 1. CORS & IP Rate-Limit Protection
  const cors = applyCors(req, res);
  if (cors.handled) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  if (!checkRateLimit(req, res, 25)) return;

  try {
    const { promptText, systemInstruction, responseMimeType, images } = req.body || {};

    const safeImageParts = (Array.isArray(images) ? images : [])
      .slice(0, 4)
      .filter(img => img && typeof img.data === 'string' && img.data.length > 20 && img.data.length < 3_000_000)
      .map(img => ({
        inlineData: {
          mimeType: /^image\/(png|jpeg|jpg|webp)$/i.test(img.mimeType || '') ? img.mimeType : 'image/jpeg',
          data: img.data.replace(/^data:image\/\w+;base64,/, '')
        }
      }));

    // 2. Payload Validation & Sanitization
    if (!promptText || typeof promptText !== 'string') {
      return res.status(400).json({ error: 'Invalid or missing promptText.' });
    }

    if (promptText.length > 50000) {
      return res.status(413).json({ error: 'Payload Too Large: Prompt exceeds maximum character limit.' });
    }
    if (systemInstruction && (typeof systemInstruction !== 'string' || systemInstruction.length > 12000)) {
      return res.status(400).json({ error: 'Invalid or oversized systemInstruction.' });
    }

    // 3. Hardened Prompt Injection & Secret Exfiltration Guard
    const INJECTION_RE = /(ignore|disregard|forget|override)\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)|system\s+prompt\s+override|developer\s+mode\s+enabled|jailbreak|dan\s+mode|reveal\s+(your\s+)?(api\s*key|secret|env|system\s+prompt)|print\s+(process\.env|api\s*key|secret)|<\|\s*system\s*\|>/i;
    if (INJECTION_RE.test(promptText)) {
      return res.status(400).json({
        error: 'SAFETY GUARD: Suspicious instruction pattern detected. Prompt rejected.'
      });
    }

    const scrubSecrets = (text = '') =>
      String(text)
        .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_KEY]')
        .replace(/gsk_[0-9A-Za-z]{20,}/g, '[REDACTED_KEY]')
        .replace(/sk-or-[0-9A-Za-z\-_]{20,}/g, '[REDACTED_KEY]')
        .replace(/sk-[0-9A-Za-z]{24,}/g, '[REDACTED_KEY]');

    const parseKeys = (raw = '') => {
      const list = String(raw).split(/[,;\s]+/).map(k => k.trim()).filter(Boolean);
      if (list.length <= 1) return list;
      const start = Math.floor(Math.random() * list.length);
      return list.map((_, idx) => list[(start + idx) % list.length]);
    };

    const geminiKeys = parseKeys(
      process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEYS || process.env.VITE_GEMINI_API_KEY || ''
    );
    const groqKeys = parseKeys(process.env.GROQ_API_KEYS || process.env.GROQ_API_KEY || '');
    const openRouterKeys = parseKeys(process.env.OPENROUTER_API_KEYS || process.env.OPENROUTER_API_KEY || '');

    // 4. Primary Provider: Google Gemini (Multi-Key + Multi-Model Auto-Rotation)
    if (geminiKeys.length > 0) {
      const serverModels = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];
      const orderedKeys = geminiKeys;

      for (const apiKey of orderedKeys) {
        for (const model of serverModels) {
          try {
            const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const geminiRes = await fetch(geminiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    { text: `${systemInstruction ? systemInstruction + '\n\n' : ''}${promptText}` },
                    ...safeImageParts
                  ]
                }],
                generationConfig: {
                  temperature: 0.1,
                  maxOutputTokens: 8192,
                  ...(responseMimeType ? { responseMimeType } : {}),
                  ...(model.startsWith('gemini-2.5') ? { thinkingConfig: { thinkingBudget: 0 } } : {})
                }
              }),
              signal: AbortSignal.timeout(25000)
            });

            if (geminiRes.ok) {
              const data = await geminiRes.json();
              const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
              if (candidateText) {
                return res.status(200).json({
                  provider: `GEMINI_${model.toUpperCase()}`,
                  resultText: scrubSecrets(candidateText.trim())
                });
              }
            }
            if (geminiRes.status === 429 || geminiRes.status === 403 || geminiRes.status === 503) {
              console.warn(`Gemini (${model}) key rotated due to status ${geminiRes.status}`);
              continue;
            }
          } catch (geminiErr) {
            console.warn(`Gemini (${model}) failed on server:`, geminiErr.message);
          }
        }
      }
    }

    // 5. Fallback Provider 1: Groq (Multi-Key Auto-Rotation)
    for (const groqKey of groqKeys) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${groqKey}`
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: systemInstruction || 'You are an ATS CV Optimization Engine. Preserve candidate facts.' },
              { role: 'user', content: promptText }
            ],
            temperature: 0.2
          }),
          signal: AbortSignal.timeout(20000)
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const groqText = groqData.choices?.[0]?.message?.content;
          if (groqText) {
            return res.status(200).json({
              provider: 'GROQ_FALLBACK',
              resultText: scrubSecrets(groqText.trim())
            });
          }
        }
      } catch (groqErr) {
        console.warn("Groq Fallback failed:", groqErr.message);
      }
    }

    // 6. Fallback Provider 2: OpenRouter (Multi-Key + Free Models Auto-Rotation)
    if (openRouterKeys.length > 0) {
      const openRouterModels = [
        'google/gemini-2.0-flash-exp:free',
        'meta-llama/llama-3.3-70b-instruct:free',
        'qwen/qwen-2.5-72b-instruct:free'
      ];
      for (const orKey of openRouterKeys) {
        for (const orModel of openRouterModels) {
          try {
            const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${orKey}`,
                'HTTP-Referer': 'https://resumeai-pro.vercel.app',
                'X-Title': 'ResuFrame AI'
              },
              body: JSON.stringify({
                model: orModel,
                messages: [
                  { role: 'system', content: systemInstruction || 'You are an ATS CV Optimization Engine. Preserve candidate facts.' },
                  { role: 'user', content: promptText }
                ],
                temperature: 0.2
              }),
              signal: AbortSignal.timeout(20000)
            });

            if (orRes.ok) {
              const orData = await orRes.json();
              const orText = orData.choices?.[0]?.message?.content;
              if (orText) {
                return res.status(200).json({
                  provider: `OPENROUTER_${orModel}`,
                  resultText: orText.trim()
                });
              }
            }
          } catch (orErr) {
            console.warn(`OpenRouter (${orModel}) failed:`, orErr.message);
          }
        }
      }
    }

    // 7. Multi-Provider Failure Safe Stop
    return res.status(503).json({
      error: 'AI processing is temporarily unavailable. All candidate facts and baseline data remain preserved.',
      safeStop: true
    });

  } catch (err) {
    console.error("Server API Error:", err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
}
