import React from "react";
import { Info, SearchX, BellOff, MessageCircleOff } from "lucide-react";

interface EmptyStateProps {
  icon?: "info" | "search" | "bell" | "chat";
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon = "info", title, description, action }: EmptyStateProps) {
  const getIcon = () => {
    switch (icon) {
      case "search": return <SearchX className="w-10 h-10 text-muted-foreground/30" />;
      case "bell": return <BellOff className="w-10 h-10 text-muted-foreground/30" />;
      case "chat": return <MessageCircleOff className="w-10 h-10 text-muted-foreground/30" />;
      default: return <Info className="w-10 h-10 text-muted-foreground/30" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-10 text-center animate-in zoom-in-95 duration-700">
      <div className="w-24 h-24 bg-secondary/40 rounded-full flex items-center justify-center mb-8 shadow-inner relative overflow-hidden group">
        <div className="absolute inset-0 bg-primary/5 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
        <div className="relative z-10 transition-transform duration-500 group-hover:rotate-12">
          {getIcon()}
        </div>
      </div>
      <h3 className="text-xl font-black text-foreground mb-3 tracking-tight">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px] mb-8 font-medium">
        {description}
      </p>
      {action && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-1000 delay-300">
          {action}
        </div>
      )}
    </div>
  );
}
