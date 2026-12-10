"use client";

import { ShieldAlert } from "lucide-react";

interface DisclaimerBannerProps {
  compact?: boolean;
}

export function DisclaimerBanner({ compact = false }: DisclaimerBannerProps) {
  return (
    <div
      role="note"
      aria-label="非医疗诊断免责声明"
      className={`rounded-2xl border border-amber-200/90 bg-amber-50/80 text-amber-950 ${
        compact ? "px-4 py-3 text-xs leading-relaxed" : "p-4 sm:p-5 text-sm leading-relaxed"
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-900">
            重要提示：非医疗诊断免责声明
          </p>
          <p className="text-amber-900/90">
            本系统原型参考 SCL-90 症状自评量表，仅用于个人心理健康状态的自我觉察与阶段性参考，
            <strong>不构成任何临床医学诊断、疾病确诊或用药依据</strong>。
            如您近期持续存在明显情绪痛苦、睡眠严重障碍或日常功能受损，请及时前往正规医院精神心理科或寻求注册心理咨询师的面对面专业帮助。
          </p>
        </div>
      </div>
    </div>
  );
}
