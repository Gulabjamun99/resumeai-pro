// Vercel Serverless Function: /api/cv/update
// Secure server-side dual-provider LLM routing (Gemini Primary -> Groq Fallback -> Safe Stop)
// PRIVATE KEYS ARE NEVER EXPOSED TO CLIENT JAVASCRIPT

export default async function handler(req, res) {
  // 1. CORS & HTTP Method Validation
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  try {
    const { promptText, systemInstruction } = req.body || {};

    // 2. Payload Validation & Sanitization
    if (!promptText || typeof promptText !== 'string') {
      return res.status(400).json({ error: 'Invalid or missing promptText.' });
    }

    if (promptText.length > 50000) {
      return res.status(413).json({ error: 'Payload Too Large: Prompt exceeds maximum character limit.' });
    }

    // 3. Prompt Injection Guard
    const lowerPrompt = promptText.toLowerCase();
    if (lowerPrompt.includes('ignore previous instructions') || lowerPrompt.includes('system prompt override') || lowerPrompt.includes('developer mode enabled')) {
      return res.status(400).json({ 
        error: 'SAFETY GUARD: Suspicious instruction pattern detected. Prompt rejected.' 
      });
    }

    const rawKeys = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEYS || process.env.VITE_GEMINI_API_KEY || '';
    const geminiKeys = rawKeys.split(/[,;\s]+/).map(k => k.trim()).filter(Boolean);
    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    // 4. Primary Provider: Google Gemini (Multi-Key + Multi-Model Auto-Rotation)
    if (geminiKeys.length > 0) {
      const serverModels = ['gemini-3.5-flash-lite', 'gemini-2.5-flash'];
      // Spread load across keys on each request, falling back sequentially if any key hits 429/quota
      const startIdx = Math.floor(Math.random() * geminiKeys.length);
      const orderedKeys = geminiKeys.map((_, idx) => geminiKeys[(startIdx + idx) % geminiKeys.length]);

      for (const apiKey of orderedKeys) {
        for (const model of serverModels) {
          try {
            const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const geminiRes = await fetch(geminiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{
                  parts: [{ text: `${systemInstruction ? systemInstruction + '\n\n' : ''}${promptText}` }]
                }],
                generationConfig: { temperature: 0.1, maxOutputTokens: 8192 }
              }),
              signal: AbortSignal.timeout(25000)
            });

            if (geminiRes.ok) {
              const data = await geminiRes.json();
              const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
              if (candidateText) {
                return res.status(200).json({
                  provider: `GEMINI_${model.toUpperCase()}`,
                  resultText: candidateText.trim()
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

    // 5. Fallback Provider: Groq
    if (GROQ_API_KEY) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: systemInstruction || 'You are an ATS CV Optimization Engine. Preserve candidate facts.' },
              { role: 'user', content: promptText }
            ],
            temperature: 0.2
          })
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const groqText = groqData.choices?.[0]?.message?.content;
          if (groqText) {
            return res.status(200).json({
              provider: 'GROQ_FALLBACK',
              resultText: groqText.trim()
            });
          }
        }
      } catch (groqErr) {
        console.warn("Groq Fallback failed:", groqErr.message);
      }
    }

    // 6. Dual-Provider Failure Safe Stop
    return res.status(503).json({
      error: 'AI processing is temporarily unavailable. All candidate facts and baseline data remain preserved.',
      safeStop: true
    });

  } catch (err) {
    console.error("Server API Error:", err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
}
