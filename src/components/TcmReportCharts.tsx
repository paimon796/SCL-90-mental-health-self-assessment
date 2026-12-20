"use client";

import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from "recharts";
import type { TcmConstitutionScore } from "@/lib/tcm-scoring-engine";

interface TcmReportChartsProps {
  constitutions: TcmConstitutionScore[];
}

function getBarColor(c: TcmConstitutionScore): string {
  if (c.isBalanced) {
    return c.convertedScore >= 60 ? "#2e7d52" : "#7c998b";
  }
  if (c.convertedScore >= 40) return "#d4632c";
  if (c.convertedScore >= 30) return "#d99b26";
  return "#568f78";
}

export function TcmReportCharts({ constitutions }: TcmReportChartsProps) {
  const radarData = constitutions.map((c) => ({
    subject: c.shortName,
    score: c.convertedScore,
    threshold: c.isBalanced ? 60 : 40,
  }));

  const biasedOnly = constitutions
    .filter((c) => !c.isBalanced)
    .sort((a, b) => b.convertedScore - a.convertedScore);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 九种体质转化分雷达图 */}
      <div className="print-break-avoid rounded-3xl border border-[#dce7e3] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172b26]">
            九种体质转化分雷达图
          </h3>
          <p className="text-xs text-[#5c746e]">
            平和质 ≥ 60 分为理想方向，其余八种偏颇体质得分越低越接近平和态
          </p>
        </div>

        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
              <PolarGrid stroke="#d8e5e0" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: "#2d453f", fontSize: 12, fontWeight: 500 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tickCount={6}
                tick={{ fill: "#7a928b", fontSize: 10 }}
              />
              <Radar
                name="国标判定线（平和60 / 偏颇40）"
                dataKey="threshold"
                stroke="#d99b26"
                strokeDasharray="4 4"
                fill="none"
                strokeWidth={1.5}
              />
              <Radar
                name="您的体质转化分"
                dataKey="score"
                stroke="#3b7245"
                fill="#3b7245"
                fillOpacity={0.28}
                strokeWidth={2.5}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #dce7e3",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 八种偏颇体质得分排序柱状图 */}
      <div className="print-break-avoid rounded-3xl border border-[#dce7e3] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172b26]">
            八种偏颇体质得分排序（0–100 分）
          </h3>
          <p className="text-xs text-[#5c746e]">
            30–39 分为「倾向是」（黄），≥ 40 分为「明显偏颇」（橙）
          </p>
        </div>

        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={biasedOnly}
              margin={{ top: 14, right: 14, left: -16, bottom: 16 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e8f0ed" />
              <XAxis
                dataKey="shortName"
                tick={{ fill: "#38524c", fontSize: 11 }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={44}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#6b827c", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #dce7e3",
                  fontSize: "12px",
                }}
              />
              <ReferenceLine
                y={30}
                stroke="#d99b26"
                strokeDasharray="4 4"
                label={{
                  value: "倾向线 30",
                  position: "insideTopRight",
                  fill: "#b77d13",
                  fontSize: 10,
                }}
              />
              <ReferenceLine
                y={40}
                stroke="#d4632c"
                strokeDasharray="4 4"
                label={{
                  value: "判定线 40",
                  position: "insideTopRight",
                  fill: "#b94a1c",
                  fontSize: 10,
                }}
              />
              <Bar
                dataKey="convertedScore"
                name="转化分"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              >
                {biasedOnly.map((entry, idx) => (
                  <Cell key={`tcm-bar-${idx}`} fill={getBarColor(entry)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
