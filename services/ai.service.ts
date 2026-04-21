import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
const ANTHROPIC_MESSAGES_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_OPENAI_MODEL = "gpt-4.1-mini";
const DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-4-20250514";
const ANTHROPIC_VERSION = "2023-06-01";
const PROMPT_VERSION = "ai-study-v1";

type AiProvider = "openai" | "anthropic";

class AiConfigurationError extends Error {
  code = "AI_CONFIG_MISSING";
}

function getProvider(): AiProvider {
  const provider = (process.env.AI_PROVIDER || "anthropic").toLowerCase();
  return provider === "openai" ? "openai" : "anthropic";
}

function normalizeBaseUrl(value: string) {
  return value.replace(/\/+$/, "");
}

function getAnthropicMessagesUrl() {
  const providerValue = process.env.AI_PROVIDER || "";
  const baseUrl = process.env.ANTHROPIC_BASE_URL || (providerValue.startsWith("http") ? providerValue : "");
  if (!baseUrl) return ANTHROPIC_MESSAGES_URL;

  const normalized = normalizeBaseUrl(baseUrl);
  if (normalized.endsWith("/v1/messages")) return normalized;
  if (normalized.endsWith("/messages")) return normalized;
  if (normalized.endsWith("/v1")) return `${normalized}/messages`;
  return `${normalized}/v1/messages`;
}

function getModel(provider: AiProvider) {
  if (provider === "openai") return process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL;
  return process.env.ANTHROPIC_MODEL || DEFAULT_ANTHROPIC_MODEL;
}

function getApiKey(provider: AiProvider) {
  if (provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new AiConfigurationError("未配置 OPENAI_API_KEY，请先在 .env 中配置，或设置 AI_PROVIDER=anthropic 使用 Anthropic。 ");
    return apiKey;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new AiConfigurationError("未配置 ANTHROPIC_API_KEY，请先在 .env 中配置。 ");
  return apiKey;
}

function extractOpenAiOutputText(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const response = payload as { output_text?: string; output?: Array<{ content?: Array<{ text?: string; type?: string }> }> };
  if (typeof response.output_text === "string") return response.output_text.trim();

  return (response.output ?? [])
    .flatMap((item) => item.content ?? [])
    .map((content) => content.text ?? "")
    .filter(Boolean)
    .join("\n")
    .trim();
}

function extractAnthropicOutputText(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const response = payload as { content?: Array<{ type?: string; text?: string }> };
  return (response.content ?? [])
    .filter((item) => item.type === "text" && item.text)
    .map((item) => item.text)
    .join("\n")
    .trim();
}

function extractErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") return fallback;
  if ("error" in payload) {
    const error = (payload as { error?: { message?: string; type?: string } }).error;
    return error?.message ?? error?.type ?? fallback;
  }
  return fallback;
}

async function createOpenAiResponse({ instructions, input }: { instructions: string; input: string }) {
  const provider = "openai" as const;
  const apiKey = getApiKey(provider);
  const model = getModel(provider);

  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      instructions,
      input,
      temperature: 0.3,
    }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(extractErrorMessage(payload, "OpenAI 调用失败"));

  const text = extractOpenAiOutputText(payload);
  if (!text) throw new Error("OpenAI 没有返回可用文本。 ");
  return { text, model: `openai:${model}` };
}

async function createAnthropicResponse({ instructions, input }: { instructions: string; input: string }) {
  const provider = "anthropic" as const;
  const apiKey = getApiKey(provider);
  const model = getModel(provider);
  const messagesUrl = getAnthropicMessagesUrl();

  const response = await fetch(messagesUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model,
      max_tokens: 1800,
      temperature: 0.3,
      system: instructions,
      messages: [{ role: "user", content: input }],
    }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(extractErrorMessage(payload, "Anthropic 调用失败"));

  const text = extractAnthropicOutputText(payload);
  if (!text) throw new Error("Anthropic 没有返回可用文本。 ");
  return { text, model: `anthropic:${model}` };
}

async function createModelResponse(input: { instructions: string; input: string }) {
  const provider = getProvider();
  if (provider === "openai") return createOpenAiResponse(input);
  return createAnthropicResponse(input);
}

export async function summarizeStudyRecord(recordId: string) {
  const user = await getCurrentUser();
  const record = await prisma.studyRecord.findFirst({
    where: { id: recordId, userId: user.id },
    include: { category: true, goal: true, task: true, tags: { include: { tag: true } } },
  });

  if (!record) return null;

  const instructions = [
    "你是一个严谨的个人学习复盘助手。",
    "请基于用户提供的学习记录进行结构化总结，不要编造记录中没有的信息。",
    "输出使用中文，结构清晰，优先给出可执行建议。",
  ].join("\n");

  const input = `请总结下面这条学习记录：

标题：${record.title}
分类：${record.category?.name ?? "未分类"}
标签：${record.tags.map(({ tag }) => tag.name).join("、") || "无"}
学习日期：${record.learnedAt.toISOString().slice(0, 10)}
学习时长：${record.durationMinutes} 分钟
学习方式：${record.learningMethod}
掌握程度：${record.masteryLevel}/5
关联目标：${record.goal?.title ?? "无"}
关联任务：${record.task?.title ?? "无"}

学习内容：
${record.content}

遇到的问题：
${record.problems || "无"}

解决方案：
${record.solutions || "无"}

学习收获：
${record.takeaways || "无"}

下一步计划：
${record.nextPlan || "无"}

请按以下格式输出：
1. 本次学习总结
2. 关键知识点
3. 问题与解决情况
4. 掌握程度判断
5. 下一步建议`;

  const { text, model } = await createModelResponse({ instructions, input });

  const [updatedRecord, aiSummary] = await prisma.$transaction([
    prisma.studyRecord.update({ where: { id: record.id }, data: { aiSummary: text, status: "REVIEWED" } }),
    prisma.aiSummary.create({
      data: {
        userId: user.id,
        recordId: record.id,
        type: "RECORD_SUMMARY",
        title: `学习记录总结：${record.title}`,
        content: text,
        sourceType: "STUDY_RECORD",
        sourceId: record.id,
        model,
        promptVersion: PROMPT_VERSION,
      },
    }),
  ]);

  return { record: updatedRecord, aiSummary };
}

function extractJsonObject(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;

  try {
    return JSON.parse(text.slice(start, end + 1)) as {
      title?: string;
      summary?: string;
      content?: string;
      example?: string;
      useCase?: string;
    };
  } catch {
    return null;
  }
}

function oneWeekLater() {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date;
}

export async function generateKnowledgeCardFromRecord(recordId: string) {
  const user = await getCurrentUser();
  const record = await prisma.studyRecord.findFirst({
    where: { id: recordId, userId: user.id },
    include: { category: true, tags: { include: { tag: true } } },
  });

  if (!record) return null;

  const instructions = [
    "你是一个严谨的个人知识沉淀助手。",
    "请把用户的学习记录提炼成一张可复习的知识卡片。",
    "只基于用户提供的信息，不要编造不存在的事实。",
    "必须只输出一个 JSON 对象，不要输出 Markdown，不要添加解释文字。",
  ].join("\n");

  const input = `请根据下面的学习记录生成一张知识卡片。

输出 JSON 字段要求：
{
  "title": "知识卡片标题，简洁明确",
  "summary": "一句话摘要",
  "content": "核心知识内容，结构清晰，可包含要点",
  "example": "示例或实践片段，没有则留空字符串",
  "useCase": "适用场景或使用提醒，没有则留空字符串"
}

学习标题：${record.title}
分类：${record.category?.name ?? "未分类"}
标签：${record.tags.map(({ tag }) => tag.name).join("、") || "无"}
学习日期：${record.learnedAt.toISOString().slice(0, 10)}
学习方式：${record.learningMethod}
掌握程度：${record.masteryLevel}/5

学习内容：
${record.content}

遇到的问题：
${record.problems || "无"}

解决方案：
${record.solutions || "无"}

学习收获：
${record.takeaways || "无"}

下一步计划：
${record.nextPlan || "无"}`;

  const { text } = await createModelResponse({ instructions, input });
  const parsed = extractJsonObject(text);

  const title = parsed?.title?.trim() || `知识卡片：${record.title}`;
  const summary = parsed?.summary?.trim() || null;
  const content = parsed?.content?.trim() || text.trim();
  const example = parsed?.example?.trim() || null;
  const useCase = parsed?.useCase?.trim() || null;

  return prisma.knowledgeCard.create({
    data: {
      userId: user.id,
      categoryId: record.categoryId,
      sourceRecordId: record.id,
      title,
      summary,
      content,
      example,
      useCase,
      masteryLevel: record.masteryLevel,
      reviewStatus: "NOT_REVIEWED",
      nextReviewAt: oneWeekLater(),
      tags: { create: record.tags.map(({ tagId }) => ({ tagId })) },
    },
    include: {
      category: true,
      sourceRecord: true,
      tags: { include: { tag: true } },
    },
  });
}

export async function generateWeeklyReview(input?: { periodStart?: Date; periodEnd?: Date }) {
  const user = await getCurrentUser();
  const now = new Date();
  const periodEnd = input?.periodEnd ?? now;
  const periodStart = input?.periodStart ?? new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);

  const [records, tasks, goals] = await Promise.all([
    prisma.studyRecord.findMany({
      where: { userId: user.id, learnedAt: { gte: periodStart, lte: periodEnd } },
      include: { category: true, tags: { include: { tag: true } } },
      orderBy: { learnedAt: "asc" },
    }),
    prisma.studyTask.findMany({
      where: { userId: user.id, updatedAt: { gte: periodStart, lte: periodEnd } },
      include: { goal: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.studyGoal.findMany({
      where: { userId: user.id, status: "IN_PROGRESS" },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
  ]);

  if (records.length === 0 && tasks.length === 0) {
    throw new Error("这个时间范围内没有学习记录或任务变化，无法生成有效周复盘。 ");
  }

  const totalMinutes = records.reduce((sum, record) => sum + record.durationMinutes, 0);
  const recordText = records
    .map((record, index) => `${index + 1}. ${record.learnedAt.toISOString().slice(0, 10)}｜${record.title}｜${record.category?.name ?? "未分类"}｜${record.durationMinutes} 分钟｜掌握 ${record.masteryLevel}/5\n内容：${record.content}\n问题：${record.problems || "无"}\n收获：${record.takeaways || "无"}`)
    .join("\n\n");
  const taskText = tasks
    .map((task, index) => `${index + 1}. ${task.title}｜状态：${task.status}｜目标：${task.goal?.title ?? "无"}`)
    .join("\n");
  const goalText = goals
    .map((goal, index) => `${index + 1}. ${goal.title}｜状态：${goal.status}｜进度：${goal.progress}%`)
    .join("\n");

  const instructions = [
    "你是一个严谨的个人学习复盘助手。",
    "请基于历史学习记录生成周复盘草稿，不要编造不存在的学习内容。",
    "输出中文，结构化，重点关注学习投入、成果、问题、效率和下一步计划。",
  ].join("\n");

  const modelInput = `请基于以下数据生成周复盘：

时间范围：${periodStart.toISOString().slice(0, 10)} 至 ${periodEnd.toISOString().slice(0, 10)}
学习记录数：${records.length}
总学习时长：${totalMinutes} 分钟

学习记录：
${recordText || "无"}

本周相关任务变化：
${taskText || "无"}

当前进行中目标：
${goalText || "无"}

请按以下格式输出：
1. 本周学习概览
2. 主要学习内容
3. 已完成成果
4. 遇到的问题和解决情况
5. 学习效率与习惯观察
6. 薄弱点
7. 下周建议计划`;

  const { text, model } = await createModelResponse({ instructions, input: modelInput });
  const title = `AI 周复盘：${periodStart.toISOString().slice(0, 10)} 至 ${periodEnd.toISOString().slice(0, 10)}`;

  return prisma.aiSummary.create({
    data: {
      userId: user.id,
      type: "WEEKLY_REVIEW",
      title,
      content: text,
      sourceType: "AI_WEEKLY_REVIEW",
      periodStart,
      periodEnd,
      model,
      promptVersion: PROMPT_VERSION,
    },
  });
}

export function isAiConfigurationError(error: unknown) {
  return error instanceof AiConfigurationError;
}
