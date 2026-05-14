"use client";
import { Menu, Plus } from "lucide-react";

interface TopbarProps {
  title: string;
  onMenuClick: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export default function Topbar({ title, onMenuClick, actionLabel, onAction }: TopbarProps) {
  return (
    <div className="h-[60px] bg-white border-b border-slate-200 flex items-center justify-between px-5 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-slate-500 hover:text-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-[#071828] text-lg" style={{ fontFamily: "Georgia, serif" }}>
          {title}
        </h1>
      </div>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#071828] hover:bg-[#0d2d48] text-white text-sm font-medium rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
