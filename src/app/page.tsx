// src/app/page.tsx
import { TOOLS } from '@/lib/tools-config';
import Link from 'next/link';
import { Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col space-y-6 animate-in fade-in duration-700 max-w-6xl mx-auto w-full">
      {/* --- HERO SECTION: Compact --- */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 rounded-lg">
            <Zap className="w-5 h-5 text-primary fill-current" />
          </div>
          <h2 className="text-2xl font-black tracking-tighter text-foreground uppercase italic">
            DevToolBox
          </h2>
        </div>
        <p className="text-muted-foreground text-xs font-medium opacity-60 italic">
          v1.0.0 Stable
        </p>
      </div>

      {/* --- TOOLS GRID: Sleek & Tight --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {TOOLS.map((tool) => (
          <Link key={tool.href} href={tool.href} className="group">
            <div className="h-full p-4 bg-sidebar border border-border rounded-xl transition-all duration-200 hover:border-primary/40 hover:bg-primary/[0.02] active:scale-[0.98] flex flex-col">
              <div className="flex items-center gap-3 mb-2">
                {/* Chota & Precise Icon */}
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted/30 border border-border group-hover:border-primary/20 transition-colors">
                  <tool.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <h3 className="text-sm font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                  {tool.name}
                </h3>
              </div>

              <p className="text-[12px] text-muted-foreground leading-snug font-medium opacity-80 line-clamp-2">
                {tool.description}
              </p>

              {/* Minimal indicator */}
              <div className="mt-3 pt-3 border-t border-border/50 flex justify-end">
                <span className="text-[9px] font-black uppercase tracking-widest text-primary/40 group-hover:text-primary transition-colors">
                  Open Tool
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
