"use client";

export type PeriodKey = "all" | "1w" | "1m" | "3m" | "6m" | "1y" | "3y";

interface PeriodOption {
  key: PeriodKey;
  label: string;
}

const PERIOD_OPTIONS: PeriodOption[] = [
  { key: "all", label: "全期間" },
  { key: "1w",  label: "1週間以内" },
  { key: "1m",  label: "1ヶ月以内" },
  { key: "3m",  label: "3ヶ月以内" },
  { key: "6m",  label: "6ヶ月以内" },
  { key: "1y",  label: "1年以内" },
  { key: "3y",  label: "3年以内" },
];

export function periodToPublishedAfter(period: PeriodKey): string {
  if (period === "all") return "";
  const now = new Date();
  switch (period) {
    case "1w": now.setDate(now.getDate() - 7); break;
    case "1m": now.setMonth(now.getMonth() - 1); break;
    case "3m": now.setMonth(now.getMonth() - 3); break;
    case "6m": now.setMonth(now.getMonth() - 6); break;
    case "1y": now.setFullYear(now.getFullYear() - 1); break;
    case "3y": now.setFullYear(now.getFullYear() - 3); break;
  }
  return now.toISOString();
}

interface PeriodFilterProps {
  current: PeriodKey;
  onChange: (key: PeriodKey) => void;
  disabled?: boolean;
}

export default function PeriodFilter({ current, onChange, disabled }: PeriodFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-gray-500 font-medium shrink-0">期間：</span>
      {PERIOD_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          disabled={disabled}
          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors duration-150 disabled:opacity-50 ${
            current === opt.key
              ? "bg-[#E60012] text-white border-[#E60012]"
              : "bg-white text-gray-600 border-gray-300 hover:border-[#E60012] hover:text-[#E60012]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
