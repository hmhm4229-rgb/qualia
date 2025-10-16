/**
 * LLM client for generating explanation drafts
 * Supports OpenAI/OpenRouter with template fallback
 */

type LlmOpts = { model?: string; system?: string; user: string };

export function hasLlm() {
  return !!process.env.OPENAI_API_KEY || !!process.env.OPENROUTER_API_KEY;
}

export async function llmGenerate({ model, system, user }: LlmOpts): Promise<string> {
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  const m = model || process.env.AI_MODEL || 'gpt-4o-mini';

  if (!hasLlm()) {
    return [
      '【AIドラフト（ダミー）】この問題のポイント：○○',
      'なぜ正解か：…／他の選択肢が違う理由：…',
      '覚え方：…',
    ].join('\n');
  }

  if (provider === 'openrouter') {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: m,
        messages: [
          system ? { role:'system', content: system } : undefined,
          { role:'user', content: user }
        ].filter(Boolean)
      })
    });
    const j = await res.json().catch(()=> ({}));
    return j?.choices?.[0]?.message?.content || '（生成に失敗しました）';
  } else {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: m,
        messages: [
          system ? { role:'system', content: system } : undefined,
          { role:'user', content: user }
        ].filter(Boolean),
        temperature: 0.2
      })
    });
    const j = await res.json().catch(()=> ({}));
    return j?.choices?.[0]?.message?.content || '（生成に失敗しました）';
  }
}

interface GenExplanationOpts {
  questionStem: string;
  choices: Array<{ label: string; text: string; isCorrect: boolean }>;
  chosenLabel: string;
}

interface GenExplanationResult {
  text: string;
  model?: string;
  tokens?: number;
}

const BANNED_WORDS = ['違法', '危険', '犯罪', 'hack', 'crack'];

const TEMPLATE_FALLBACK = (opts: GenExplanationOpts): string => {
  const correct = opts.choices.find(c => c.isCorrect);
  const chosen = opts.choices.find(c => c.label === opts.chosenLabel);
  return `【この問題の解説】

問題文: ${opts.questionStem}

あなたが選択した答え: ${opts.chosenLabel}. ${chosen?.text || ''}

正しい答え: ${correct?.label}. ${correct?.text || ''}

選択肢を再度確認し、正解の選択肢と比較してみましょう。問題文のキーワードに注目すると、正しい答えが見えてきます。`;
};

/**
 * Generate explanation draft using LLM or template fallback
 */
export async function genExplanation(opts: GenExplanationOpts): Promise<GenExplanationResult> {
  const apiKey = process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY;

  // Fallback to template if no API key configured
  if (!apiKey) {
    return {
      text: TEMPLATE_FALLBACK(opts),
      model: 'template',
      tokens: 0
    };
  }

  const correct = opts.choices.find(c => c.isCorrect);
  const chosen = opts.choices.find(c => c.label === opts.chosenLabel);

  const prompt = `次の資格試験問題について、受験者が誤答を選んだので、わかりやすい解説を200文字以内で生成してください。

【問題文】
${opts.questionStem}

【受験者が選んだ答え】
${opts.chosenLabel}. ${chosen?.text || ''}

【正解】
${correct?.label}. ${correct?.text || ''}

【解説の要件】
- なぜその選択肢が間違っているか
- なぜ正解の選択肢が正しいのか
- 簡潔でわかりやすく（200文字以内）
- 日本語で記述`;

  try {
    const isOpenRouter = !!process.env.OPENROUTER_API_KEY;
    const endpoint = isOpenRouter
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    };

    if (isOpenRouter) {
      headers['HTTP-Referer'] = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: isOpenRouter ? 'openai/gpt-3.5-turbo' : 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
        temperature: 0.7
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`LLM API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim() || '';
    const tokens = data.usage?.total_tokens || 0;
    const model = data.model || (isOpenRouter ? 'openrouter' : 'openai');

    // Content filtering
    if (BANNED_WORDS.some(word => text.includes(word))) {
      return {
        text: TEMPLATE_FALLBACK(opts),
        model: 'template',
        tokens: 0
      };
    }

    return { text, model, tokens };
  } catch (error) {
    console.error('LLM generation failed, using template:', error);
    return {
      text: TEMPLATE_FALLBACK(opts),
      model: 'template',
      tokens: 0
    };
  }
}
