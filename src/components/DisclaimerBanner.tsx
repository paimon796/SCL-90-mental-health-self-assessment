"use client";

import { ShieldAlert } from "lucide-react";

export type DisclaimerVariant = "hub" | "scl90" | "tcm" | "pss";

interface DisclaimerBannerProps {
  compact?: boolean;
  variant?: DisclaimerVariant;
}

const DISCLAIMER_CONTENT: Record<
  DisclaimerVariant,
  { title: string; prefix: string; strong: string; suffix: string }
> = {
  hub: {
    title: "重要提示：非医疗诊断免责声明",
    prefix:
      "本平台所含心理健康自评、中医体质辨识与日常压力快测工具，均仅用于个人身心状态的自我觉察与日常调养参考，",
    strong: "不构成任何临床医学诊断、中医辨证处方或用药依据",
    suffix:
      "。如您近期持续存在明显身体不适、情绪痛苦或睡眠严重受损，请及时前往正规医院相应科室面诊求助。",
  },
  scl90: {
    title: "重要提示：非医疗诊断免责声明",
    prefix:
      "本自评工具原型参考 SCL-90 症状自评量表，仅用于个人心理健康状态的自我觉察与阶段性参考，",
    strong: "不构成任何临床医学诊断、疾病确诊或用药依据",
    suffix:
      "。如您近期持续存在明显情绪痛苦、睡眠严重障碍或日常功能受损，请及时前往正规医院精神心理科或寻求注册心理咨询师的面对面专业帮助。",
  },
  tcm: {
    title: "重要提示：非临床诊疗免责声明",
    prefix:
      "本中医体质辨识工具参考中华中医药学会《中医体质分类与判定》标准（ZYYXH/T157-2009），仅用于个人体质特征的自我了解与日常食疗养生参考，",
    strong: "不构成任何临床中医辨证论治、疾病诊断或处方用药依据",
    suffix:
      "。如您存在明确疾病症状或长期身体不适，请前往正规医院中医科或治未病科由执业中医师面诊调理。",
  },
  pss: {
    title: "重要提示：非医疗诊断免责声明",
    prefix:
      "本压力快测参考国际通用 PSS-10 知觉压力量表，仅用于日常压力负荷与生活掌控感的自我觉察参考，",
    strong: "不构成任何临床医学诊断或心理疾病判定依据",
    suffix:
      "。如您长期处于重度高压、情绪耗竭或明显影响睡眠与工作生活，建议及时寻求专业心理咨询师或医院心理科支持。",
  },
};

export function DisclaimerBanner({
  compact = false,
  variant = "hub",
}: DisclaimerBannerProps) {
  const copy = DISCLAIMER_CONTENT[variant];

  return (
    <div
      role="note"
      aria-label={copy.title}
      className={`rounded-2xl border border-amber-200/90 bg-amber-50/80 text-amber-950 ${
        compact
          ? "px-4 py-3 text-xs leading-relaxed"
          : "p-4 sm:p-5 text-sm leading-relaxed"
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-900">{copy.title}</p>
          <p className="text-amber-900/90">
            {copy.prefix}
            <strong>{copy.strong}</strong>
            {copy.suffix}
          </p>
        </div>
      </div>
    </div>
  );
}
