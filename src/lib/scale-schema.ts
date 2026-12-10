import { z } from "zod";

export const FactorCodeSchema = z.enum([
  "SOM",
  "OC",
  "INT",
  "DEP",
  "ANX",
  "HOS",
  "PHOB",
  "PAR",
  "PSY",
  "ADD",
]);

export type FactorCode = z.infer<typeof FactorCodeSchema>;

export const RatingOptionSchema = z.object({
  value: z.number().int().min(1).max(5),
  label: z.string().min(1),
  description: z.string().min(1),
});

export const FactorDefinitionSchema = z.object({
  code: FactorCodeSchema,
  name: z.string().min(1),
  shortName: z.string().min(1),
  normMean: z.number().positive(),
  normSd: z.number().positive(),
  positiveThreshold: z.number().positive().default(2.0),
  description: z.string().min(1),
  selfCareTip: z.string().min(1),
});

export const QuestionItemSchema = z.object({
  id: z.number().int().min(1).max(90),
  order: z.number().int().min(1).max(90),
  text: z.string().min(2),
  factorCode: FactorCodeSchema,
  weight: z.number().positive().default(1.0),
  reverseScored: z.boolean().default(false),
  crisisFlag: z.boolean().default(false),
});

export const MentalHealthScaleSchema = z
  .object({
    scaleId: z.literal("scl-90"),
    version: z.string().min(1),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    timeframeHint: z.string().min(1),
    disclaimer: z.string().min(10),
    ratingOptions: z.array(RatingOptionSchema).length(5),
    factors: z.array(FactorDefinitionSchema).length(10),
    questions: z.array(QuestionItemSchema).length(90),
  })
  .superRefine((data, ctx) => {
    const idSet = new Set(data.questions.map((q) => q.id));
    if (idSet.size !== 90) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "题库中存在重复的题目 ID，必须为 1–90 不重复",
      });
    }
    const factorCodes = new Set(data.factors.map((f) => f.code));
    if (factorCodes.size !== 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "必须包含 10 个不重复的因子定义",
      });
    }
  });

export type MentalHealthScale = z.infer<typeof MentalHealthScaleSchema>;
export type FactorDefinition = z.infer<typeof FactorDefinitionSchema>;
export type QuestionItem = z.infer<typeof QuestionItemSchema>;
export type RatingOption = z.infer<typeof RatingOptionSchema>;
