export const learningMethods = [
  { value: "READING", label: "阅读" },
  { value: "VIDEO", label: "视频" },
  { value: "PRACTICE", label: "练习" },
  { value: "PROJECT", label: "项目" },
  { value: "REVIEW", label: "复盘" },
  { value: "EXERCISE", label: "刷题" },
  { value: "OTHER", label: "其他" },
] as const;

export const masteryLevels = [
  { value: 1, label: "未理解" },
  { value: 2, label: "初步理解" },
  { value: 3, label: "能复述" },
  { value: 4, label: "能实践" },
  { value: 5, label: "熟练掌握" },
] as const;

export const goalTypes = [
  { value: "LONG_TERM", label: "长期" },
  { value: "MID_TERM", label: "中期" },
  { value: "SHORT_TERM", label: "短期" },
  { value: "STAGE", label: "阶段" },
] as const;

export const taskStatuses = [
  { value: "TODO", label: "待办" },
  { value: "IN_PROGRESS", label: "进行中" },
  { value: "DONE", label: "已完成" },
  { value: "DELAYED", label: "已延期" },
  { value: "PAUSED", label: "已暂停" },
] as const;

export const priorities = [
  { value: "LOW", label: "低" },
  { value: "MEDIUM", label: "中" },
  { value: "HIGH", label: "高" },
] as const;

export const reviewStatuses = [
  { value: "NOT_REVIEWED", label: "未复习" },
  { value: "REVIEWING", label: "复习中" },
  { value: "MASTERED", label: "已掌握" },
] as const;
