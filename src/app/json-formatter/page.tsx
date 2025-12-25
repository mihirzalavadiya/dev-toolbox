'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Copy, Trash2, Wand2, Code2, Braces, Sparkles } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const Editor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-sidebar animate-pulse rounded-xl" />
  ),
});

export default function JsonFormatter() {
  const [input, setInput] = useState<string>(
    '{"name":"DevToolBox", "status": "awesome", "features": ["API Tester", "Regex", "JSON"], "version": 1.0}'
  );
  const [tsOutput, setTsOutput] = useState<string>('');

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(input);
      setInput(JSON.stringify(parsed, null, 2));
      toast.success('JSON Formatted!');
    } catch (error) {
      toast.error('Invalid JSON structure');
    }
  };

  const generateTsInterface = (
    obj: any,
    interfaceName: string = 'RootObject'
  ): string => {
    let result = '';
    let subInterfaces = '';

    const processObject = (currentObj: any, name: string): string => {
      let str = `export interface ${name} {\n`;
      Object.keys(currentObj).forEach((key) => {
        const value = currentObj[key];
        if (value === null) str += `  ${key}: null;\n`;
        else if (Array.isArray(value)) {
          if (
            value.length > 0 &&
            typeof value[0] === 'object' &&
            value[0] !== null
          ) {
            const nestedName =
              key.charAt(0).toUpperCase() +
              key.slice(1).replace(/s$/, '') +
              'Item';
            subInterfaces += processObject(value[0], nestedName) + '\n\n';
            str += `  ${key}: ${nestedName}[];\n`;
          } else {
            str += `  ${key}: ${
              value.length > 0 ? typeof value[0] : 'any'
            }[];\n`;
          }
        } else if (typeof value === 'object') {
          const nestedName = key.charAt(0).toUpperCase() + key.slice(1);
          subInterfaces += processObject(value, nestedName) + '\n\n';
          str += `  ${key}: ${nestedName};\n`;
        } else str += `  ${key}: ${typeof value};\n`;
      });
      return str + '}';
    };

    if (Array.isArray(obj)) {
      result =
        obj.length > 0 && typeof obj[0] === 'object'
          ? processObject(obj[0], interfaceName)
          : `type ${interfaceName} = ${typeof obj[0] || 'any'}[];`;
    } else result = processObject(obj, interfaceName);

    return subInterfaces + result;
  };

  const handleConvertToTs = () => {
    try {
      const parsed = JSON.parse(input);
      setTsOutput(generateTsInterface(parsed));
      toast.success('TypeScript Generated!');
    } catch (error) {
      toast.error('Invalid JSON');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-4 animate-in fade-in duration-500 max-w-7xl mx-auto w-full px-2 overflow-hidden">
      {/* Header: Compact & Clean */}
      <div className="flex justify-between items-center border-b border-border pb-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Braces className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tighter text-foreground uppercase italic leading-none">
              JSON Suite
            </h2>
            <p className="text-[10px] text-muted-foreground font-medium mt-1">
              Format, validate, and generate types instantly.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInput('')}
            className="h-8 text-[10px] font-bold uppercase tracking-widest hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-3 h-3 mr-2" /> Clear
          </Button>
          <Badge
            variant="outline"
            className="border-primary/20 text-primary bg-primary/5 uppercase tracking-widest text-[9px] font-bold py-1 px-3"
          >
            Stable Engine
          </Badge>
        </div>
      </div>

      <Tabs
        defaultValue="format"
        className="flex-1 flex flex-col min-h-0 overflow-hidden"
      >
        <TabsList className="bg-sidebar border border-border p-1 h-10 w-fit mb-4 rounded-xl shadow-sm">
          <TabsTrigger
            value="format"
            className="text-[10px] gap-2 px-6 h-8 font-black uppercase tracking-widest data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-all"
          >
            <Wand2 className="w-3 h-3" /> Formatter
          </TabsTrigger>
          <TabsTrigger
            value="typescript"
            onClick={handleConvertToTs}
            className="text-[10px] gap-2 px-6 h-8 font-black uppercase tracking-widest data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-all"
          >
            <Code2 className="w-3 h-3" /> JSON to TS
          </TabsTrigger>
        </TabsList>

        {/* --- FORMATTER TAB --- */}
        <TabsContent
          value="format"
          className="flex-1 m-0 flex flex-col space-y-3 min-h-0"
        >
          <div className="flex-1 border border-border rounded-2xl overflow-hidden bg-[#121212] shadow-xl relative group focus-within:border-primary/40 transition-colors">
            <Editor
              height="100%"
              defaultLanguage="json"
              theme="vs-dark"
              value={input}
              onChange={(v) => setInput(v || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                automaticLayout: true,
                padding: { top: 15 },
                scrollBeyondLastLine: false,
                cursorSmoothCaretAnimation: 'on',
              }}
            />
            <Button
              onClick={() => copyToClipboard(input)}
              variant="secondary"
              size="sm"
              className="absolute top-3 right-3 h-7 text-[9px] font-black bg-zinc-900/80 hover:bg-primary hover:text-white border border-white/5 uppercase tracking-widest"
            >
              <Copy className="w-3 h-3 mr-1.5" /> Copy JSON
            </Button>
          </div>
          <Button
            onClick={handleFormat}
            className="h-11 bg-primary hover:opacity-90 font-black uppercase tracking-[0.2em] shadow-lg shadow-primary/20 shrink-0 gap-2"
          >
            <Sparkles className="w-4 h-4" /> Prettify JSON
          </Button>
        </TabsContent>

        {/* --- TYPESCRIPT TAB --- */}
        <TabsContent
          value="typescript"
          className="flex-1 m-0 flex flex-col space-y-4 min-h-0"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
            {/* Input Editor */}
            <div className="flex flex-col space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-2">
                JSON Schema
              </label>
              <div className="flex-1 border border-border rounded-2xl overflow-hidden bg-[#121212] shadow-sm focus-within:border-primary/30 transition-all">
                <Editor
                  height="100%"
                  defaultLanguage="json"
                  theme="vs-dark"
                  value={input}
                  onChange={(v) => setInput(v || '')}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 12,
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>
            </div>

            {/* TS Output Editor */}
            <div className="flex flex-col space-y-2">
              <div className="flex justify-between items-center px-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary italic">
                  Generated Interface
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-[9px] font-black uppercase tracking-widest text-primary hover:bg-primary/10"
                  onClick={() => copyToClipboard(tsOutput)}
                >
                  <Copy className="w-3 h-3 mr-1.5" /> Copy Code
                </Button>
              </div>
              <div className="flex-1 border border-primary/20 rounded-2xl overflow-hidden bg-[#0a0a0a] shadow-inner relative">
                <Editor
                  height="100%"
                  defaultLanguage="typescript"
                  theme="vs-dark"
                  value={tsOutput}
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 12,
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>
            </div>
          </div>
          <Button
            onClick={handleConvertToTs}
            variant="outline"
            className="h-11 border-primary/20 text-primary hover:bg-primary/5 font-black uppercase tracking-[0.2em] shrink-0 gap-2 border-dashed"
          >
            <Code2 className="w-4 h-4" /> Update Types
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
