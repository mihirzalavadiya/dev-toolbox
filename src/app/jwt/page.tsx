'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  KeySquare,
  Copy,
  Trash2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

// Monaco Editor for that pro look
const Editor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-sidebar animate-pulse rounded-xl" />
  ),
});

export default function JwtDebugger() {
  const [token, setToken] = useState('');
  const [header, setHeader] = useState('{}');
  const [payload, setPayload] = useState('{}');
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const decodeJwt = (input: string) => {
    setToken(input);
    if (!input) {
      setHeader('{}');
      setPayload('{}');
      setIsValid(null);
      return;
    }

    const parts = input.split('.');
    if (parts.length !== 3) {
      setIsValid(false);
      return;
    }

    try {
      // Base64Url decode helper
      const base64Decode = (str: string) => {
        try {
          return decodeURIComponent(
            atob(str.replace(/-/g, '+').replace(/_/g, '/'))
              .split('')
              .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
          );
        } catch (e) {
          return null;
        }
      };

      const decodedHeader = base64Decode(parts[0]);
      const decodedPayload = base64Decode(parts[1]);

      if (decodedHeader && decodedPayload) {
        setHeader(JSON.stringify(JSON.parse(decodedHeader), null, 2));
        setPayload(JSON.stringify(JSON.parse(decodedPayload), null, 2));
        setIsValid(true);
      } else {
        throw new Error();
      }
    } catch (e) {
      setIsValid(false);
    }
  };

  const copyToClipboard = (val: string) => {
    navigator.clipboard.writeText(val);
    toast.success('Copied!');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-4 animate-in fade-in duration-500 max-w-7xl mx-auto w-full px-2 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <KeySquare className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-black tracking-tighter uppercase italic">
            JWT Debugger
          </h2>
        </div>
        <div className="flex gap-2">
          {isValid === true && (
            <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-[10px]">
              Valid Structure
            </Badge>
          )}
          {isValid === false && (
            <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-[10px]">
              Invalid Token
            </Badge>
          )}
          <Badge
            variant="outline"
            className="text-[10px] font-bold border-primary/20 text-primary uppercase tracking-widest"
          >
            Client-Side Only
          </Badge>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        {/* LEFT: Token Input Area */}
        <div className="lg:col-span-5 flex flex-col space-y-2 min-h-0">
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
            Encoded Token (Paste here)
          </label>
          <div className="flex-1 border border-border rounded-2xl bg-sidebar overflow-hidden shadow-sm relative group">
            <textarea
              value={token}
              onChange={(e) => decodeJwt(e.target.value)}
              placeholder="Paste JWT token..."
              className="w-full h-full bg-transparent border-none resize-none p-4 font-mono text-xs text-primary focus:ring-0 break-all leading-relaxed"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => decodeJwt('')}
            >
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* RIGHT: Decoded Data Area */}
        <div className="lg:col-span-7 flex flex-col space-y-4 min-h-0">
          {/* Header Editor */}
          <div className="flex-1 flex flex-col space-y-1.5 min-h-0">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 italic">
                Header:{' '}
                <span className="text-primary">Algorithm & Token Type</span>
              </label>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-[10px]"
                onClick={() => copyToClipboard(header)}
              >
                COPY
              </Button>
            </div>
            <div className="flex-1 border border-border rounded-xl bg-[#080808] overflow-hidden shadow-inner">
              <Editor
                height="100%"
                defaultLanguage="json"
                theme="vs-dark"
                value={header}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  padding: { top: 10 },
                }}
              />
            </div>
          </div>

          {/* Payload Editor */}
          <div className="flex-[2] flex flex-col space-y-1.5 min-h-0">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 italic">
                Payload: <span className="text-primary">Data & Claims</span>
              </label>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-[10px]"
                onClick={() => copyToClipboard(payload)}
              >
                COPY
              </Button>
            </div>
            <div className="flex-1 border border-border rounded-xl bg-[#080808] overflow-hidden shadow-inner">
              <Editor
                height="100%"
                defaultLanguage="json"
                theme="vs-dark"
                value={payload}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  padding: { top: 10 },
                }}
              />
            </div>
          </div>

          {/* Signature Notice */}
          <div className="p-3 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-3 shrink-0">
            <ShieldCheck className="w-4 h-4 text-primary mt-0.5" />
            <div className="text-[10px] text-muted-foreground leading-snug">
              <span className="font-black text-primary uppercase mr-1">
                Signature Verification:
              </span>
              This tool only decodes the Base64 content. Verification requires
              the secret/public key which is not processed here for security.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
