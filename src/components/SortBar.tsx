"use client";

export type SortKey =
  | "date_desc"
  | "date_asc"
  | "views_desc"
  | "views_asc"
  | "clicks_desc"
  | "clicks_asc";

interface SortOption {
  key: SortKey;
  label: string;
  group: string;
}

const SORT_OPTIONS: SortOption[] = [
  { key: "date_desc",  label: "最新順",          group: "投稿日" },
  { key: "date_asc",   label: "古い順",           group: "投稿日" },
  { key: "views_desc", label: "視聴回数多い順",   group: "視聴回数" },
  { key: "views_asc",  label: "視聴回数少ない順", group: "視聴回数" },
];

interface SortBarProps {
  current: SortKey;
  onChange: (key: SortKey) => void;
}

export default function SortBar({ current, onChange }: SortBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-gray-500 font-medium shrink-0">並び替え：</span>
      {SORT_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors duration-150 ${
            current === opt.key
              ? "bg-[#003087] text-white border-[#003087]"
              : "bg-white text-gray-600 border-gray-300 hover:border-[#003087] hover:text-[#003087]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
