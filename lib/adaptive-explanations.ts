export async function maybeGenerateSupportExplanation(params: {
  subject: string;
  topic: string;
  originalExplanation: string;
}) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || !params.originalExplanation.trim()) {
    return null;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        temperature: 0.5,
        messages: [
          {
            role: "system",
            content:
              "Explique conteúdos para crianças do ensino fundamental em português do Brasil, de forma simples, segura, positiva e curta. Responda apenas com o texto final.",
          },
          {
            role: "user",
            content: `Reescreva esta explicação para uma criança que está com dificuldade no tema "${params.topic}" da matéria "${params.subject}": ${params.originalExplanation}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
    };

    return body.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}
