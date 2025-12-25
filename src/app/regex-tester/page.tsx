'use client';

import { useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { HelpCircle, Target, Zap, Library } from 'lucide-react';

export default function RegexTester() {
  const [pattern, setPattern] = useState(
    '([a-z0-9_.-]+)@([\\da-z.-]+)\\.([a-z.]{2,6})'
  );
  const [text, setText] = useState(
    'Contact us at support@devtoolbox.com or hello@world.org'
  );
  const [flags, setFlags] = useState('g');

  const matches = useMemo(() => {
    if (!pattern) return [];
    try {
      const regex = new RegExp(pattern, flags);
      return Array.from(text.matchAll(regex));
    } catch (e) {
      return [];
    }
  }, [pattern, text, flags]);

  const getHighlightedText = () => {
    if (!pattern || matches.length === 0) return text;
    try {
      const regex = new RegExp(`(${pattern})`, flags);
      const parts = text.split(regex);
      return parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            className="bg-primary/15 text-primary border-b-2 border-primary/40 px-0.5 rounded-sm transition-colors"
          >
            {part}
          </mark>
        ) : (
          part
        )
      );
    } catch (e) {
      return text;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-6 animate-in fade-in duration-500 max-w-[1500px] mx-auto w-full px-2">
      {/* --- HEADER: Clean & Minimal --- */}
      <div className="flex justify-between items-end border-b border-border pb-4 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-primary" />
            <h2 className="text-4xl font-black tracking-tighter text-foreground uppercase italic">
              Regex Tester
            </h2>
          </div>
          <p className="text-muted-foreground text-sm font-medium italic opacity-70">
            Validate patterns with instant visual feedback.
          </p>
        </div>
        <Badge
          variant="outline"
          className="border-primary/20 text-primary bg-primary/5 uppercase tracking-widest text-[10px] font-bold py-1 px-4 rounded-full"
        >
          PCRE Engine
        </Badge>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-0 overflow-hidden">
        {/* --- LEFT SECTION --- */}
        <div className="lg:col-span-8 flex flex-col space-y-6 overflow-hidden">
          {/* Pattern Input Bar: Shadow removed, subtle border added */}
          <div className="flex gap-4 p-2.5 bg-sidebar border border-border rounded-2xl shrink-0 focus-within:ring-2 focus-within:ring-primary/10 transition-all">
            <div className="flex items-center px-4 bg-primary/5 rounded-xl border border-primary/10">
              <span className="text-primary font-black text-2xl italic">/</span>
            </div>
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none font-mono text-xl text-foreground placeholder:text-muted-foreground/30 focus:ring-0"
              placeholder="Enter regex pattern..."
            />
            <div className="flex items-center gap-2 px-4 bg-primary/5 rounded-xl border border-primary/10">
              <span className="text-primary font-black text-2xl italic">/</span>
              <input
                value={flags}
                onChange={(e) => setFlags(e.target.value)}
                className="w-12 bg-transparent border-none outline-none font-mono text-xl text-primary text-center focus:ring-0"
                placeholder="flags"
              />
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 gap-6 overflow-hidden pb-4">
            {/* Input Text Box: Clean border, minimal shadow */}
            <div className="flex flex-col space-y-2 flex-1 min-h-0">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">
                Test String
              </label>
              <div className="flex-1 border border-border rounded-[28px] bg-sidebar overflow-hidden hover:border-primary/20 transition-colors shadow-sm">
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full h-full font-mono bg-transparent border-none p-6 text-foreground focus-visible:ring-0 resize-none leading-relaxed text-base"
                />
              </div>
            </div>

            {/* Result Box: Subtle dashed border for distinction */}
            <div className="flex flex-col space-y-2 flex-1 min-h-0">
              <div className="flex justify-between items-center px-2">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">
                  Highlighted Result
                </label>
                <Badge
                  variant="secondary"
                  className="bg-primary/5 text-primary border border-primary/10 text-[10px] font-bold px-3"
                >
                  {matches.length} MATCHES
                </Badge>
              </div>
              <div className="flex-1 p-6 border border-primary/20 rounded-[28px] bg-background overflow-auto font-mono text-base whitespace-pre-wrap leading-relaxed border-dashed shadow-sm">
                {getHighlightedText()}
              </div>
            </div>
          </div>
        </div>

        {/* --- RIGHT SECTION: Sidebar --- */}
        <div className="lg:col-span-4 flex flex-col space-y-6 overflow-y-auto pr-1">
          {/* Quick Reference: Shadow lightened */}
          <div className="bg-sidebar border border-border rounded-[28px] p-8 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-3 text-primary">
              <HelpCircle className="w-5 h-5" /> Quick Reference
            </h3>
            <div className="text-xs space-y-4 font-mono">
              {[
                { t: '.', d: 'Any character' },
                { t: '\\d', d: 'Digit (0-9)' },
                { t: '[A-Z]', d: 'Uppercase letter' },
                { t: '+', d: '1 or more' },
                { t: '*', d: '0 or more' },
                { t: '^ / $', d: 'Start / End' },
              ].map((item) => (
                <div
                  key={item.t}
                  className="flex justify-between border-b border-border pb-3 group transition-colors"
                >
                  <span className="text-primary font-bold text-sm">
                    {item.t}
                  </span>
                  <span className="text-muted-foreground font-medium">
                    {item.d}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Accordion
            type="single"
            collapsible
            className="w-full border border-border rounded-[28px] px-8 bg-sidebar shadow-sm overflow-hidden shrink-0"
          >
            <AccordionItem value="item-1" className="border-none">
              <AccordionTrigger className="text-xs py-6 font-black uppercase tracking-widest text-primary hover:no-underline group">
                <div className="flex items-center gap-3">
                  <Library className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  Common Library
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pb-6">
                {[
                  {
                    name: 'Email Address',
                    pat: '^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$',
                  },
                  { name: 'Phone (10-digit)', pat: '^[0-9]{10}$' },
                  {
                    name: 'Strong Password',
                    pat: '^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{8,}$',
                  },
                  {
                    name: 'Hex Color',
                    pat: '^#?([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$',
                  },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => {
                      setPattern(item.pat);
                      setFlags('g');
                    }}
                    className="w-full text-left p-4 hover:bg-primary/5 rounded-2xl group transition-all border border-transparent hover:border-primary/10"
                  >
                    <div className="text-[11px] font-black text-foreground uppercase">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono truncate mt-1 opacity-60">
                      {item.pat}
                    </div>
                  </button>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="p-6 bg-primary/5 border border-primary/10 rounded-[28px]">
            <div className="flex items-center gap-3 text-primary font-black text-xs uppercase tracking-tighter mb-3">
              <Zap className="w-4 h-4 fill-current" /> Pro Tip
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed italic">
              Use the <span className="text-primary font-bold">"g"</span> flag
              for all matches, or{' '}
              <span className="text-primary font-bold">"i"</span> for
              case-insensitive.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
