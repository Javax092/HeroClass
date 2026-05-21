import { ChallengeType } from "@prisma/client";
import { z } from "zod";

const difficultySchema = z.enum(["leve", "medio", "desafiador"]);

export const aiMissionRequestSchema = z.object({
  subject: z.string().trim().min(2).max(40),
  grade: z.string().trim().min(2).max(40),
  theme: z.string().trim().max(80).optional().default(""),
  challengeCount: z.coerce.number().int().min(3).max(8),
  difficulty: difficultySchema,
});

export const aiMissionChallengeSchema = z.object({
  title: z.string().trim().min(1).max(100),
  prompt: z.string().trim().min(1).max(240),
  options: z.array(z.string().trim().min(1).max(120)).length(4),
  correctAnswer: z.string().trim().min(1).max(120),
  explanation: z.string().trim().min(1).max(280),
  xpReward: z.coerce.number().int().min(10).max(120),
  rewardCoins: z.coerce.number().int().min(2).max(60),
  type: z.nativeEnum(ChallengeType),
});

export const aiMissionDraftSchema = z.object({
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().min(8).max(240),
  narrative: z.string().trim().min(8).max(400),
  suggestedXPReward: z.coerce.number().int().min(30).max(500),
  challenges: z.array(aiMissionChallengeSchema).min(3).max(8),
});

export type AIMissionRequest = z.infer<typeof aiMissionRequestSchema>;
export type AIMissionDraft = z.infer<typeof aiMissionDraftSchema>;

function getDifficultyLabel(difficulty: AIMissionRequest["difficulty"]) {
  if (difficulty === "leve") return "leve";
  if (difficulty === "medio") return "intermediário";
  return "desafiador com apoio";
}

function buildFallbackMission(input: AIMissionRequest): AIMissionDraft {
  const baseTheme = input.theme?.trim() || input.subject;
  const titles = [
    `Expedição ${baseTheme}`,
    `Missão ${baseTheme} em Ação`,
    `Jornada ${baseTheme} Turbo`,
    `${baseTheme}: Operação Curiosa`,
  ];

  const promptsBySubject: Record<string, string[]> = {
    matematica: [
      "Qual opção representa a ideia principal da fase?",
      "Qual alternativa resolve corretamente a situação apresentada?",
      "Qual resposta completa o desafio sem mudar o valor pedido?",
      "Qual opção mostra o raciocínio correto para seguir adiante?",
    ],
    portugues: [
      "Qual alternativa mostra a interpretação mais adequada do trecho?",
      "Qual opção usa a palavra no contexto correto?",
      "Qual resposta organiza melhor a ideia principal?",
      "Qual alternativa mantém o sentido da frase?",
    ],
    ciencias: [
      "Qual alternativa explica melhor o fenômeno observado?",
      "Qual resposta mostra a relação correta entre causa e efeito?",
      "Qual opção descreve a etapa certa do processo?",
      "Qual alternativa ajuda a concluir o experimento com segurança?",
    ],
  };

  const normalizedSubject = input.subject
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const subjectPrompts = promptsBySubject[normalizedSubject] ?? promptsBySubject.matematica;

  const challenges = Array.from({ length: input.challengeCount }, (_, index) => {
    const order = index + 1;
    const stageName =
      order === input.challengeCount
        ? "Boss Final"
        : order === 1
          ? "Partida Inicial"
          : `Checkpoint ${order}`;
    const answer = `Opção ${order === 4 ? 1 : ((order - 1) % 4) + 1}`;

    return {
      title: `${stageName} de ${baseTheme}`,
      prompt: `${subjectPrompts[index % subjectPrompts.length]} Tema da fase: ${baseTheme}.`,
      options: ["Opção 1", "Opção 2", "Opção 3", "Opção 4"],
      correctAnswer: answer,
      explanation:
        "A alternativa correta mantém a lógica do conteúdo e ajuda o aluno a avançar sem aumentar a tensão desnecessariamente.",
      xpReward: 20 + order * 10,
      rewardCoins: 6 + order * 3,
      type: order % 2 === 0 ? ChallengeType.PUZZLE : ChallengeType.QUIZ,
    };
  });

  return {
    title: titles[input.challengeCount % titles.length],
    description: `Trilha de ${input.subject} para ${input.grade}, com foco em ${baseTheme} e progressão ${getDifficultyLabel(input.difficulty)}.`,
    narrative: `A turma entra em uma rota guiada para dominar ${baseTheme}. Cada fase apresenta um desafio curto, positivo e adequado ao ensino fundamental, com apoio para construir confiança do início ao fim.`,
    suggestedXPReward: challenges.reduce((sum, challenge) => sum + challenge.xpReward, 0) + 30,
    challenges,
  };
}

function buildPrompt(input: AIMissionRequest) {
  return `
Você é um designer pedagógico de missões infantis para ensino fundamental.
Crie uma missão segura, positiva e clara em português do Brasil.

Parâmetros:
- Matéria: ${input.subject}
- Série: ${input.grade}
- Tema: ${input.theme || "livre, mas coerente com a matéria"}
- Quantidade de desafios: ${input.challengeCount}
- Dificuldade: ${input.difficulty}

Regras:
- Linguagem simples e acolhedora para crianças.
- Conteúdo apropriado para ensino fundamental.
- Cada desafio precisa ter 4 alternativas curtas.
- Apenas uma alternativa correta.
- Explicação sempre encorajadora, simples e sem tom punitivo.
- Gere somente JSON válido.

Formato:
{
  "title": string,
  "description": string,
  "narrative": string,
  "suggestedXPReward": number,
  "challenges": [
    {
      "title": string,
      "prompt": string,
      "options": [string, string, string, string],
      "correctAnswer": string,
      "explanation": string,
      "xpReward": number,
      "rewardCoins": number,
      "type": "QUIZ" | "PUZZLE"
    }
  ]
}
`.trim();
}

function safeJsonParse(text: string) {
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("JSON payload not found.");
  }

  return JSON.parse(text.slice(firstBrace, lastBrace + 1));
}

export async function generateMissionDraft(input: AIMissionRequest) {
  const parsedInput = aiMissionRequestSchema.parse(input);
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return {
      source: "fallback" as const,
      draft: buildFallbackMission(parsedInput),
    };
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
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content:
              "Você cria missões educativas seguras, positivas e adequadas ao ensino fundamental. Responda apenas com JSON válido.",
          },
          {
            role: "user",
            content: buildPrompt(parsedInput),
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed with ${response.status}.`);
    }

    const body = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
    };
    const content = body.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content returned by OpenAI.");
    }

    const draft = aiMissionDraftSchema.parse(safeJsonParse(content));

    return {
      source: "openai" as const,
      draft,
    };
  } catch {
    return {
      source: "fallback" as const,
      draft: buildFallbackMission(parsedInput),
    };
  }
}
