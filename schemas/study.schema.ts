import { z } from "zod";

const emptyToUndefined = (value: unknown) => value === "" ? undefined : value;

export const studyRecordSchema = z.object({
  title: z.string().min(1, "请输入学习标题"),
  content: z.string().min(1, "请输入学习内容"),
  learnedAt: z.coerce.date(),
  durationMinutes: z.coerce.number().int().min(0).default(0),
  categoryId: z.preprocess(emptyToUndefined, z.string().optional()),
  goalId: z.preprocess(emptyToUndefined, z.string().optional()),
  taskId: z.preprocess(emptyToUndefined, z.string().optional()),
  learningMethod: z.enum(["READING", "VIDEO", "PRACTICE", "PROJECT", "REVIEW", "EXERCISE", "OTHER"]).default("OTHER"),
  masteryLevel: z.coerce.number().int().min(1).max(5).default(1),
  status: z.enum(["DRAFT", "COMPLETED", "NEEDS_REVIEW", "REVIEWED", "ARCHIVED"]).default("COMPLETED"),
  problems: z.string().optional(),
  solutions: z.string().optional(),
  takeaways: z.string().optional(),
  nextPlan: z.string().optional(),
  tagIds: z.array(z.string()).default([]),
});

export const studyGoalSchema = z.object({
  title: z.string().min(1, "请输入目标标题"),
  description: z.string().optional(),
  categoryId: z.preprocess(emptyToUndefined, z.string().optional()),
  goalType: z.enum(["LONG_TERM", "MID_TERM", "SHORT_TERM", "STAGE"]).default("SHORT_TERM"),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "PAUSED", "CANCELLED"]).default("IN_PROGRESS"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  startDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  endDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  progress: z.coerce.number().int().min(0).max(100).default(0),
});

export const studyTaskSchema = z.object({
  goalId: z.preprocess(emptyToUndefined, z.string().optional()),
  title: z.string().min(1, "请输入任务标题"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE", "DELAYED", "PAUSED"]).default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  dueDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  estimatedMinutes: z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).optional()),
  actualMinutes: z.coerce.number().int().min(0).default(0),
  sortOrder: z.coerce.number().int().default(0),
});

export const taskStatusSchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "DONE", "DELAYED", "PAUSED"]),
});

export const reviewSchema = z.object({
  type: z.enum(["DAILY_SUMMARY", "WEEKLY_REVIEW", "MONTHLY_REVIEW", "NEXT_STEP_SUGGESTION"]).default("WEEKLY_REVIEW"),
  title: z.string().min(1, "请输入复盘标题"),
  content: z.string().min(1, "请输入复盘内容"),
  periodStart: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  periodEnd: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  sourceType: z.string().default("MANUAL_REVIEW"),
  sourceId: z.preprocess(emptyToUndefined, z.string().optional()),
});

export const knowledgeCardSchema = z.object({
  title: z.string().min(1, "请输入知识卡片标题"),
  summary: z.string().optional(),
  content: z.string().min(1, "请输入知识内容"),
  example: z.string().optional(),
  useCase: z.string().optional(),
  categoryId: z.preprocess(emptyToUndefined, z.string().optional()),
  sourceRecordId: z.preprocess(emptyToUndefined, z.string().optional()),
  masteryLevel: z.coerce.number().int().min(1).max(5).default(1),
  reviewStatus: z.enum(["NOT_REVIEWED", "REVIEWING", "MASTERED"]).default("NOT_REVIEWED"),
  nextReviewAt: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  tagIds: z.array(z.string()).default([]),
});

export const studyCategorySchema = z.object({
  name: z.string().min(1, "请输入分类名称"),
  description: z.string().optional(),
  color: z.string().min(1).default("#2563eb"),
  sortOrder: z.coerce.number().int().default(0),
});

export const tagSchema = z.object({
  name: z.string().min(1, "请输入标签名称"),
  color: z.string().min(1).default("#64748b"),
});

export type StudyRecordInput = z.infer<typeof studyRecordSchema>;
export type StudyGoalInput = z.infer<typeof studyGoalSchema>;
export type StudyTaskInput = z.infer<typeof studyTaskSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type KnowledgeCardInput = z.infer<typeof knowledgeCardSchema>;
export type StudyCategoryInput = z.infer<typeof studyCategorySchema>;
export type TagInput = z.infer<typeof tagSchema>;
