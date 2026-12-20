import { z } from "zod";

export const TcmConstitutionCodeSchema = z.enum([
  "PHZ",    // 平和质
  "QXZ",    // 气虚质
  "YANGXZ", // 阳虚质
  "YINXZ",  // 阴虚质
  "TSZ",    // 痰湿质
  "SRZ",    // 湿热质
  "XYZ",    // 血瘀质
  "QYZ",    // 气郁质
  "TBZ",    // 特禀质
]);

export type TcmConstitutionCode = z.infer<typeof TcmConstitutionCodeSchema>;

export const TcmGenderSchema = z.enum(["female", "male"]);
export type TcmGender = z.infer<typeof TcmGenderSchema>;

export const TcmRatingOptionSchema = z.object({
  value: z.number().int().min(1).max(5),
  label: z.string().min(1),
  description: z.string().min(1),
});

export const TcmConstitutionDefinitionSchema = z.object({
  code: TcmConstitutionCodeSchema,
  name: z.string().min(1),
  shortName: z.string().min(1),
  isBalanced: z.boolean().default(false),
  summary: z.string().min(1),
  traits: z.string().min(1),
  dietAdvice: z.string().min(1),
  lifestyleAdvice: z.string().min(1),
  exerciseAdvice: z.string().min(1),
  acupointAdvice: z.string().min(1),
  questionMappings: z.array(
    z.object({
      questionId: z.number().int().min(1).max(60),
      reverseScored: z.boolean().default(false),
    })
  ),
});

export const TcmQuestionItemSchema = z.object({
  id: z.number().int().min(1).max(60),
  order: z.number().int().min(1).max(60),
  text: z.string().min(2),
  femaleText: z.string().optional(),
  maleText: z.string().optional(),
  primaryTag: TcmConstitutionCodeSchema,
});

export const TcmScaleSchema = z
  .object({
    scaleId: z.literal("tcm-60"),
    version: z.string().min(1),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    timeframeHint: z.string().min(1),
    disclaimer: z.string().min(10),
    ratingOptions: z.array(TcmRatingOptionSchema).length(5),
    constitutions: z.array(TcmConstitutionDefinitionSchema).length(9),
    questions: z.array(TcmQuestionItemSchema).length(60),
  })
  .superRefine((data, ctx) => {
    const idSet = new Set(data.questions.map((q) => q.id));
    if (idSet.size !== 60) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "中医体质题库必须包含 60 道不重复的题目（ID 1–60）",
      });
    }
    for (const c of data.constitutions) {
      for (const m of c.questionMappings) {
        if (!idSet.has(m.questionId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `体质 ${c.code} 映射了不存在的题号 ${m.questionId}`,
          });
        }
      }
    }
  });

export type TcmScale = z.infer<typeof TcmScaleSchema>;
export type TcmConstitutionDefinition = z.infer<
  typeof TcmConstitutionDefinitionSchema
>;
export type TcmQuestionItem = z.infer<typeof TcmQuestionItemSchema>;
