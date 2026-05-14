import { type IconComponent } from "@/lib/types";


interface StatCardProps {
  label: string;
  value: number | string;
  icon: IconComponent;
  color: "blue" | "teal" | "amber" | "rose" | "purple";
}

const COLOR_MAP: Record<StatCardProps["color"], { icon: string; text: string }> = {
  blue:   { icon: "bg-blue-50",   text: "text-blue-500"   },
  teal:   { icon: "bg-teal-50",   text: "text-teal-500"   },
  amber:  { icon: "bg-amber-50",  text: "text-amber-500"  },
  rose:   { icon: "bg-rose-50",   text: "text-rose-500"   },
  purple: { icon: "bg-purple-50", text: "text-purple-500" },
};

export default function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
  const c = COLOR_MAP[color];
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200">
      <div className={`w-10 h-10 ${c.icon} ${c.text} rounded-xl flex items-center justify-center mb-4`}>
        <Icon className="w-5 h-5" />
      </div>
      <p
        className="text-2xl font-bold text-[#071828] mb-1"
        style={{ fontFamily: "Georgia, serif" }}
      >
        {value}
      </p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
