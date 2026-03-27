"use client";

import { useState, FormEvent } from "react";

interface SearchBarProps {
  defaultQuery: string;
  onSearch: (query: string) => void;
  isLoading: boolean;
}

const PRESET_QUERIES = [
  "FC東京",
  "FC東京 試合",
  "FC東京 ゴール",
  "FC東京 ハイライト",
  "FC東京 練習",
  "FC東京 選手",
  "FC東京 サポーター",
  "FC東京 チャント",
  "FC東京 応援",
  "FC東京 グルメ",
  "FC東京公式",
  "DAZN FC東京",
  "FC東京 選手紹介",
  "味の素スタジアム",
  "FC TOKYO",
  "FC 도쿄",
  "FC东京",
  "FC Tóquio",
];

export default function SearchBar({ defaultQuery, onSearch, isLoading }: SearchBarProps) {
  const [input, setInput] = useState(defaultQuery);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed) onSearch(trimmed);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="キーワードで検索..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 flex items-center gap-2"
        >
          {isLoading ? (
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          )}
          検索
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mt-3">
        {PRESET_QUERIES.map((q) => (
          <button
            key={q}
            onClick={() => {
              setInput(q);
              onSearch(q);
            }}
            disabled={isLoading}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors duration-150 disabled:opacity-50 ${
              input === q
                ? "bg-blue-700 text-white border-blue-700"
                : "bg-white text-gray-600 border-gray-300 hover:border-blue-500 hover:text-blue-600"
            }`}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
