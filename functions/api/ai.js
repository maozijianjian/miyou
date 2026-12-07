/* =========================================================
   Cloudflare Pages Function: /api/ai
   支持 DeepSeek / Google Gemini / 通义千问 / 硅基流动 / OpenAI 兼容接口
   用于转发抽卡分析报告请求，规避浏览器跨域限制，并支持环境变量兜底 Key。
   ========================================================= */

function jsonResp(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const provider = String(body.provider || 'deepseek').toLowerCase();
    const model = String(body.model || '').trim();
    const systemPrompt = String(body.systemPrompt || '');
    const userPrompt = String(body.userPrompt || '');
    const env = context.env || {};

    let apiKey = String(body.apiKey || '').trim();
    if (!apiKey) {
      if (provider === 'deepseek') apiKey = env.DEEPSEEK_API_KEY || '';
      else if (provider === 'gemini') apiKey = env.GEMINI_API_KEY || '';
      else if (provider === 'qwen') apiKey = env.QWEN_API_KEY || '';
      else if (provider === 'siliconflow') apiKey = env.SILICONFLOW_API_KEY || '';
      else if (provider === 'custom') apiKey = env.CUSTOM_AI_API_KEY || '';
    }

    if (!apiKey) {
      return jsonResp({ ok: false, error: '未提供 API Key（请填写自己的 Key，或在 Cloudflare Pages 环境变量中配置）' }, 400);
    }
    if (!userPrompt) {
      return jsonResp({ ok: false, error: '分析内容为空' }, 400);
    }

    if (provider === 'gemini') {
      const m = model || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.45, maxOutputTokens: 2048 }
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const msg = (data && data.error && data.error.message) || ('Gemini 接口错误 HTTP ' + resp.status);
        return jsonResp({ ok: false, error: msg }, resp.status);
      }
      const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const text = parts.map(p => p.text || '').join('\n').trim();
      if (!text) return jsonResp({ ok: false, error: 'Gemini 返回内容为空' }, 502);
      return jsonResp({ ok: true, content: text, provider, model: m });
    }

    // OpenAI-compatible providers: deepseek, qwen, siliconflow, custom
    const ENDPOINTS = {
      deepseek: 'https://api.deepseek.com/chat/completions',
      qwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
      siliconflow: 'https://api.siliconflow.cn/v1/chat/completions'
    };
    const DEFAULT_MODELS = {
      deepseek: 'deepseek-chat',
      qwen: 'qwen-plus',
      siliconflow: 'deepseek-ai/DeepSeek-V3',
      custom: 'gpt-4o-mini'
    };

    let endpoint = ENDPOINTS[provider] || '';
    if (provider === 'custom') {
      const rawBase = String(body.baseUrl || '').trim().replace(/\/+$/, '');
      if (!/^https?:\/\//i.test(rawBase)) {
        return jsonResp({ ok: false, error: '自定义接口地址必须以 http:// 或 https:// 开头' }, 400);
      }
      endpoint = rawBase.endsWith('/chat/completions') ? rawBase : (rawBase + '/chat/completions');
    }
    if (!endpoint) {
      return jsonResp({ ok: false, error: '不支持的模型服务商：' + provider }, 400);
    }

    const chosenModel = model || DEFAULT_MODELS[provider] || 'deepseek-chat';
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: chosenModel,
        temperature: 0.45,
        max_tokens: 2048,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const msg = (data && data.error && (data.error.message || data.error)) || ('模型接口错误 HTTP ' + resp.status);
      return jsonResp({ ok: false, error: String(msg) }, resp.status);
    }
    const msgObj = data.choices && data.choices[0] && data.choices[0].message;
    const text = (msgObj && msgObj.content) ? String(msgObj.content).trim() : '';
    if (!text) return jsonResp({ ok: false, error: '模型返回内容为空' }, 502);
    return jsonResp({ ok: true, content: text, provider, model: chosenModel });
  } catch (err) {
    return jsonResp({ ok: false, error: '代理请求异常：' + (err && err.message ? err.message : String(err)) }, 500);
  }
}
