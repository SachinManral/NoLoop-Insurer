import { LucideIcon, Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`bg-white border border-slate-200/80 rounded-2xl py-12 px-6 md:py-14 text-center flex flex-col items-center justify-center shadow-2xs ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-center justify-center text-[#137075] mb-4 shadow-xs">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-base font-bold text-[#1A202C] tracking-tight mb-1.5">
        {title}
      </h3>
      <p className="text-xs text-[#718096] max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="hellobot-btn-primary px-5 py-2.5 text-xs font-semibold cursor-pointer"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
