'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Ruler,
  Palette,
  Copy,
  Zap,
  ArrowRightLeft,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

export default function CssConverter() {
  // --- UNIT STATE ---
  const [px, setPx] = useState('16');
  const [rem, setRem] = useState('1');
  const [baseSize] = useState('16');

  // --- COLOR STATE ---
  const [hex, setHex] = useState('#8b5cf6');
  const [rgba, setRgba] = useState('rgba(139, 92, 246, 1)');
  const [hsl, setHsl] = useState('hsl(259, 91%, 66%)');

  // --- UNIT LOGIC ---
  const handlePxChange = (val: string) => {
    setPx(val);
    const calculated = parseFloat(val) / parseFloat(baseSize);
    setRem(isNaN(calculated) ? '' : calculated.toFixed(3));
  };

  const handleRemChange = (val: string) => {
    setRem(val);
    const calculated = parseFloat(val) * parseFloat(baseSize);
    setPx(isNaN(calculated) ? '' : calculated.toFixed(0));
  };

  // --- COLOR CONVERSION HELPERS ---
  const rgbToHex = (r: number, g: number, b: number) => {
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  };

  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
  };

  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b);
    let h = 0,
      s,
      l = (max + min) / 2;
    if (max === min) h = s = 0;
    else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  };

  const hslToRgb = (h: number, s: number, l: number) => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return {
      r: Math.round(255 * f(0)),
      g: Math.round(255 * f(8)),
      b: Math.round(255 * f(4)),
    };
  };

  // --- INPUT HANDLERS ---
  const handleHexChange = (val: string) => {
    setHex(val);
    if (/^#[0-9A-F]{6}$/i.test(val)) {
      const { r, g, b } = hexToRgb(val);
      const { h, s, l } = rgbToHsl(r, g, b);
      setRgba(`rgba(${r}, ${g}, ${b}, 1)`);
      setHsl(`hsl(${h}, ${s}%, ${l}%)`);
    }
  };

  const handleRgbaChange = (val: string) => {
    setRgba(val);
    const match = val.match(
      /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/
    );
    if (match) {
      const [_, r, g, b] = match.map(Number);
      const newHex = rgbToHex(r, g, b);
      const { h, s, l } = rgbToHsl(r, g, b);
      setHex(newHex);
      setHsl(`hsl(${h}, ${s}%, ${l}%)`);
    }
  };

  const handleHslChange = (val: string) => {
    setHsl(val);
    const match = val.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (match) {
      const [_, h, s, l] = match.map(Number);
      const { r, g, b } = hslToRgb(h, s, l);
      const newHex = rgbToHex(r, g, b);
      setHex(newHex);
      setRgba(`rgba(${r}, ${g}, ${b}, 1)`);
    }
  };

  const copy = (val: string) => {
    navigator.clipboard.writeText(val);
    toast.success('Copied!');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-4 animate-in fade-in duration-500 max-w-5xl mx-auto w-full px-2 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-black tracking-tighter uppercase italic text-foreground">
            CSS Converter
          </h2>
        </div>
        <Badge
          variant="outline"
          className="text-[10px] font-bold border-primary/20 text-primary uppercase"
        >
          Multi-Way Sync
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pr-1 pb-6 custom-scrollbar">
        {/* UNIT CONVERTER */}
        <div className="p-4 bg-sidebar border border-border rounded-xl space-y-4 shadow-sm h-fit">
          <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest border-b border-border pb-2 opacity-70">
            <Ruler className="w-3.5 h-3.5" /> Size Units
          </div>
          <div className="grid grid-cols-2 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-muted-foreground uppercase ml-1">
                Pixels
              </label>
              <Input
                type="number"
                value={px}
                onChange={(e) => handlePxChange(e.target.value)}
                className="bg-background h-9 text-sm font-mono"
              />
            </div>
            <div className="flex justify-center pt-4">
              <ArrowRightLeft className="w-3 h-3 text-muted-foreground/30" />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-muted-foreground uppercase ml-1">
                REM
              </label>
              <Input
                type="number"
                value={rem}
                onChange={(e) => handleRemChange(e.target.value)}
                className="bg-background h-9 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        {/* COLOR CONVERTER */}
        <div className="p-4 bg-sidebar border border-border rounded-xl space-y-4 shadow-sm h-fit">
          <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest border-b border-border pb-2 opacity-70">
            <Palette className="w-3.5 h-3.5" /> Color Engine
          </div>

          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-12 h-12 rounded-lg border border-border shrink-0 shadow-inner transition-colors duration-200"
              style={{ backgroundColor: hex }}
            />
            <div className="flex-1 space-y-1">
              <label className="text-[9px] font-black text-muted-foreground uppercase ml-1">
                Hex Format
              </label>
              <div className="flex gap-1.5">
                <Input
                  value={hex}
                  onChange={(e) => handleHexChange(e.target.value)}
                  className="h-9 text-sm font-mono uppercase"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 shrink-0 border border-border"
                  onClick={() => copy(hex)}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: 'RGBA Format', value: rgba, handler: handleRgbaChange },
              { label: 'HSL Format', value: hsl, handler: handleHslChange },
            ].map((item) => (
              <div key={item.label} className="group flex flex-col space-y-1">
                <label className="text-[8px] font-bold text-muted-foreground uppercase ml-1 opacity-50">
                  {item.label}
                </label>
                <div className="flex gap-2">
                  <Input
                    value={item.value}
                    onChange={(e) => item.handler(e.target.value)}
                    className="h-9 text-[11px] font-mono bg-background border-border"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 border border-border shrink-0"
                    onClick={() => copy(item.value)}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 p-3 bg-primary/5 border border-primary/10 rounded-xl flex items-center gap-3">
          <RefreshCw className="w-4 h-4 text-primary animate-spin-slow" />
          <p className="text-[10px] text-muted-foreground italic leading-none">
            Smart Sync: You can edit{' '}
            <span className="text-primary font-bold underline">any</span> field
            to convert in all directions.
          </p>
        </div>
      </div>
    </div>
  );
}
