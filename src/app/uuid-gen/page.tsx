'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import CryptoJS from 'crypto-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, RefreshCw, Fingerprint, ShieldCheck, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

export default function UuidHashGen() {
  const [uuid, setUuid] = useState(uuidv4());
  const [inputText, setInputText] = useState('');
  const [hashes, setHashes] = useState({ md5: '', sha256: '', sha512: '' });

  // Persistence: Last input load karein
  useEffect(() => {
    const saved = localStorage.getItem('dev-toolbox-last-hash-input');
    if (saved) {
      setInputText(saved);
      generateHashes(saved);
    }
  }, []);

  const generateNewUuid = () => {
    setUuid(uuidv4());
    toast.success('New UUID Generated');
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const generateHashes = (val: string) => {
    setInputText(val);
    localStorage.setItem('dev-toolbox-last-hash-input', val);
    if (!val) {
      setHashes({ md5: '', sha256: '', sha512: '' });
      return;
    }
    setHashes({
      md5: CryptoJS.MD5(val).toString(),
      sha256: CryptoJS.SHA256(val).toString(),
      sha512: CryptoJS.SHA512(val).toString(),
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-6 animate-in fade-in duration-500 max-w-[1200px] mx-auto w-full px-2">
      {/* --- HEADER --- */}
      <div className="flex justify-between items-end border-b border-border pb-4 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Fingerprint className="w-6 h-6 text-primary" />
            <h2 className="text-4xl font-black tracking-tighter text-foreground uppercase italic">
              Security Tools
            </h2>
          </div>
          <p className="text-muted-foreground text-sm font-medium italic opacity-70">
            Generate secure unique identifiers and cryptographic hashes.
          </p>
        </div>
        <Badge
          variant="outline"
          className="border-primary/20 text-primary bg-primary/5 uppercase tracking-widest text-[10px] font-bold py-1 px-4 rounded-full"
        >
          FIPS Compliant
        </Badge>
      </div>

      <Tabs
        defaultValue="uuid"
        className="flex-1 flex flex-col space-y-6 min-h-0 overflow-hidden"
      >
        <TabsList className="bg-sidebar border border-border p-1 rounded-2xl w-fit shadow-sm">
          <TabsTrigger
            value="uuid"
            className="rounded-xl px-8 py-2.5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-all"
          >
            UUID v4
          </TabsTrigger>
          <TabsTrigger
            value="hash"
            className="rounded-xl px-8 py-2.5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-all"
          >
            Hash Generator
          </TabsTrigger>
        </TabsList>

        {/* --- UUID CONTENT --- */}
        <TabsContent value="uuid" className="flex-1 m-0 focus-visible:ring-0">
          <div className="max-w-2xl space-y-4">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">
              Random Identifier
            </label>
            <div className="flex gap-4 p-3 bg-sidebar border border-border rounded-2xl shadow-sm items-center transition-all hover:border-primary/20">
              <Input
                readOnly
                value={uuid}
                className="flex-1 border-none bg-transparent font-mono text-xl text-primary focus-visible:ring-0"
              />
              <div className="flex gap-2 shrink-0 pr-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="rounded-xl hover:bg-primary/10 hover:text-primary h-12 w-12"
                  onClick={() => copyToClipboard(uuid)}
                >
                  <Copy className="w-5 h-5" />
                </Button>
                <Button
                  className="rounded-xl bg-primary hover:opacity-90 px-6 h-12 font-bold gap-2 shadow-lg shadow-primary/10 transition-transform active:scale-95"
                  onClick={generateNewUuid}
                >
                  <RefreshCw className="w-4 h-4" /> REGENERATE
                </Button>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground italic ml-2">
              Note: Version 4 UUIDs are generated using a cryptographically
              secure random number generator.
            </p>
          </div>
        </TabsContent>

        {/* --- HASH CONTENT --- */}
        <TabsContent
          value="hash"
          className="flex-1 m-0 space-y-6 overflow-hidden flex flex-col focus-visible:ring-0"
        >
          <div className="space-y-2 shrink-0">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">
              Input String
            </label>
            <div className="bg-sidebar border border-border rounded-2xl shadow-sm p-1 transition-all focus-within:ring-2 focus-within:ring-primary/10">
              <Input
                placeholder="Enter text to hash..."
                value={inputText}
                onChange={(e) => generateHashes(e.target.value)}
                className="border-none bg-transparent h-12 text-base focus-visible:ring-0 placeholder:text-muted-foreground/30"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            <div className="grid gap-4">
              {Object.entries(hashes).map(([algo, hash]) => (
                <div
                  key={algo}
                  className="group flex flex-col space-y-2 p-5 border border-border rounded-[28px] bg-sidebar hover:border-primary/20 transition-all shadow-sm"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-primary font-black text-[11px] uppercase tracking-widest">
                      <ShieldCheck className="w-3.5 h-3.5" /> {algo} Result
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-primary/10 hover:text-primary transition-all"
                      onClick={() => copyToClipboard(hash)}
                      disabled={!hash}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <code className="font-mono text-sm break-all text-muted-foreground leading-relaxed bg-background/50 p-4 rounded-xl border border-border/50">
                    {hash || 'Waiting for input text...'}
                  </code>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 bg-primary/5 border border-primary/10 rounded-[28px] shrink-0 mt-2">
            <div className="flex items-center gap-3 text-primary font-black text-[10px] uppercase tracking-tighter mb-2">
              <Zap className="w-3 h-3 fill-current" /> Security Insight
            </div>
            <p className="text-[10px] text-zinc-500 leading-relaxed italic">
              SHA-256 and SHA-512 are recommended for high-security
              applications, while MD5 is suitable for non-cryptographic
              checksums.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
