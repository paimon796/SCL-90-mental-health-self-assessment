"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  Legend,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from "recharts";
import type { FactorScoreResult, SeverityLevel } from "@/lib/scoring-engine";

interface ReportChartsProps {
  factorScores: FactorScoreResult[];
}

const LEVEL_BAR_COLOR: Record<SeverityLevel, string> = {
  NORMAL: "#2a7b6f",
  MILD: "#d99b26",
  MODERATE: "#df6d2d",
  SEVERE: "#c84648",
};

export function ReportCharts({ factorScores }: ReportChartsProps) {
  const [sortByScore, setSortByScore] = useState(false);

  const radarData = factorScores.map((f) => ({
    subject: f.shortName,
    fullName: f.name,
    userScore: f.meanScore,
    normMean: f.normMean,
    threshold: f.positiveThreshold,
  }));

  const barData = (
    sortByScore
      ? [...factorScores].sort((a, b) => b.meanScore - a.meanScore)
      : factorScores
  ).map((f) => ({
    name: f.shortName,
    fullName: f.name,
    meanScore: f.meanScore,
    normMean: f.normMean,
    level: f.level,
    levelLabel: f.levelLabel,
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 十维度雷达图 */}
      <div className="print-break-avoid rounded-3xl border border-[#dce7e3] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172b26]">
            十维度心理状态雷达图
          </h3>
          <p className="text-xs text-[#5c746e]">
            对比您的因子均分、中国成人常模参考均值与 2.0 关注参考线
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
                domain={[0, 5]}
                tickCount={6}
                tick={{ fill: "#7a928b", fontSize: 10 }}
              />
              <Radar
                name="2.0 关注参考线"
                dataKey="threshold"
                stroke="#d99b26"
                strokeDasharray="4 4"
                fill="none"
                strokeWidth={1.5}
              />
              <Radar
                name="成人常模均值"
                dataKey="normMean"
                stroke="#6b8f86"
                fill="#6b8f86"
                fillOpacity={0.14}
                strokeWidth={1.5}
              />
              <Radar
                name="您的因子均分"
                dataKey="userScore"
                stroke="#2a7b6f"
                fill="#2a7b6f"
                fillOpacity={0.32}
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

      {/* 十维度得分柱状 + 常模折线对比图 */}
      <div className="print-break-avoid rounded-3xl border border-[#dce7e3] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#172b26]">
              各维度得分与常模对比
            </h3>
            <p className="text-xs text-[#5c746e]">
              柱状颜色按严重程度分级（绿：正常 · 黄：轻度 · 橙：中度 · 红：重度）
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSortByScore((v) => !v)}
            className="no-print rounded-lg border border-[#d0e0da] bg-[#f7faf8] px-2.5 py-1 text-xs font-medium text-[#2d453f] transition-colors hover:bg-[#e6f4f1]"
          >
            {sortByScore ? "按标准维度序" : "按得分从高到低"}
          </button>
        </div>

        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={barData}
              margin={{ top: 10, right: 12, left: -16, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e8f0ed" />
              <XAxis
                dataKey="name"
                tick={{ fill: "#38524c", fontSize: 11 }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={52}
              />
              <YAxis
                domain={[0, 5]}
                tickCount={6}
                tick={{ fill: "#6b827c", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #dce7e3",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <ReferenceLine
                y={2}
                stroke="#d99b26"
                strokeDasharray="4 4"
                label={{
                  value: "参考线 2.0",
                  position: "insideTopRight",
                  fill: "#b77d13",
                  fontSize: 11,
                }}
              />
              <Bar
                dataKey="meanScore"
                name="您的均分"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              >
                {barData.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={LEVEL_BAR_COLOR[entry.level]}
                  />
                ))}
              </Bar>
              <Line
                type="monotone"
                dataKey="normMean"
                name="成人常模均值"
                stroke="#4b6b63"
                strokeWidth={2}
                dot={{ r: 3, fill: "#4b6b63" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
