'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { TOOLS } from '@/lib/tools-config';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { ThemeToggle } from '../ThemeToggle';

export default function Sidebar() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear(); // Dynamic Year

  return (
    <aside className="w-64 border-r h-screen bg-sidebar flex flex-col transition-colors duration-300">
      {/* Logo Section */}
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative w-8 h-8 transition-transform group-hover:scale-110 duration-300">
            <Image
              src="/icon.png"
              alt="DevToolBox Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <h1 className="text-xl font-bold tracking-tighter bg-gradient-to-br from-primary to-violet-400 bg-clip-text text-transparent">
            DevToolBox
          </h1>
        </Link>
      </div>

      {/* Navigation Area */}
      <ScrollArea className="flex-1 px-4">
        <nav className="space-y-1">
          {TOOLS.map((tool) => {
            const isActive = pathname === tool.href;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                  isActive
                    ? 'bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20'
                    : 'text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                <tool.icon
                  className={cn(
                    'w-4 h-4 transition-transform group-hover:scale-110',
                    isActive ? 'text-primary' : 'text-sidebar-foreground/40'
                  )}
                />
                {tool.name}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* --- BOTTOM FOOTER SECTION --- */}
      <div className="p-4 mt-auto space-y-4">
        <Separator className="bg-sidebar-border/50 mb-2" />

        {/* Version & Theme Toggle Row */}
        <div className="flex items-center justify-between px-2 m-0">
          <p className="text-[10px] font-bold text-sidebar-foreground/30 uppercase tracking-[0.2em]">
            v1.0.0 Stable
          </p>
          <ThemeToggle />
        </div>

        <div className="px-2 pb-2">
          <p className="text-[9px] font-medium text-sidebar-foreground/40 leading-tight">
            © {currentYear} DevToolBox. <br />
            Built for Mihir Zalavadiya (MZ).
          </p>
        </div>
      </div>
    </aside>
  );
}
