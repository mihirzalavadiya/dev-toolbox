'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { parseCurl } from '@/lib/curl-parser';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Terminal, Send, Trash2, Plus, Zap } from 'lucide-react';
import { useTheme } from 'next-themes';

// Monaco Editor Fix for Hydration
const Editor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-sidebar animate-pulse" />,
});

export default function ApiTester() {
  const { theme } = useTheme();
  const [url, setUrl] = useState(
    'https://jsonplaceholder.typicode.com/todos/1'
  );
  const [method, setMethod] = useState('GET');
  const [headers, setHeaders] = useState([
    { key: 'Content-Type', value: 'application/json' },
  ]);
  const [body, setBody] = useState('{}');
  const [curlInput, setCurlInput] = useState('');
  const [isCurlMode, setIsCurlMode] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleImportCurl = () => {
    if (!curlInput.trim()) return toast.error('Paste a cURL command first');
    try {
      const cleanedInput = curlInput.replace(/\s-(v|L|s|i|S|f|k)\s/g, ' ');
      const parsed = parseCurl(cleanedInput);

      if (parsed.data) {
        try {
          const innerPayload = JSON.parse(parsed.data);
          if (innerPayload.url) {
            setUrl(innerPayload.url);
            setMethod(innerPayload.method || 'GET');
            setHeaders(innerPayload.headers || []);
            setBody(
              typeof innerPayload.data === 'string'
                ? innerPayload.data
                : JSON.stringify(innerPayload.data, null, 2)
            );
            setIsCurlMode(false);
            toast.success('Target URL extracted from nested cURL!');
            return;
          }
        } catch (e) {}
      }

      if (!parsed.url) {
        const simpleUrlMatch = curlInput.match(/https?:\/\/[^\s'"]+/);
        if (simpleUrlMatch) {
          setUrl(simpleUrlMatch[0]);
          setMethod('GET');
          setIsCurlMode(false);
          toast.success('Simple URL imported!');
          return;
        }
        throw new Error('URL not found');
      }

      setUrl(parsed.url);
      setMethod(parsed.method);
      if (parsed.headers.length > 0) setHeaders(parsed.headers);
      if (parsed.data) setBody(parsed.data);
      setIsCurlMode(false);
      toast.success('cURL Parsed Successfully!');
    } catch (err) {
      toast.error('Format not recognized.');
    }
  };

  const handleSendRequest = async () => {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, method, headers, data: body }),
      });
      const result = await res.json();
      if (!res.ok) {
        setResponse({
          error: 'Failed',
          message: result.message,
          details: result.response,
        });
        toast.error(`${result.code || 'Error'}: ${result.message}`);
      } else {
        setResponse(result);
        toast.success('Request Successful');
      }
    } catch (err) {
      toast.error('Proxy service is down');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-4 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-primary uppercase">
            API Tester
          </h2>
          <p className="text-muted-foreground text-sm italic">
            Debug your endpoints in style.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsCurlMode(!isCurlMode)}
          className="gap-2 border-primary/20 hover:bg-primary/10 text-primary"
        >
          <Terminal className="w-4 h-4" />{' '}
          {isCurlMode ? 'Back to Editor' : 'Import cURL'}
        </Button>
      </div>

      {isCurlMode ? (
        <div className="flex-1 flex flex-col space-y-4 animate-in zoom-in-95 duration-200">
          <textarea
            placeholder="Paste cURL here..."
            className="flex-1 p-4 rounded-2xl bg-sidebar border border-sidebar-border font-mono text-sm text-primary outline-none focus:ring-1 focus:ring-primary/50 resize-none"
            value={curlInput}
            onChange={(e) => setCurlInput(e.target.value)}
          />
          <Button
            onClick={handleImportCurl}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-bold shadow-lg shadow-primary/20"
          >
            <Zap className="w-4 h-4 mr-2" /> PARSE cURL COMMAND
          </Button>
        </div>
      ) : (
        <>
          {/* URL Bar */}
          <div className="flex gap-2 shrink-0">
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="w-[120px] font-bold text-primary bg-sidebar border-sidebar-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-sidebar border-sidebar-border">
                {['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map((m) => (
                  <SelectItem key={m} value={m} className="font-mono">
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="https://api.example.com/v1/resource"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1 bg-sidebar border-sidebar-border focus-visible:ring-primary/30"
            />
            <Button
              onClick={handleSendRequest}
              disabled={loading}
              className="gap-2 px-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 font-bold"
            >
              <Send className="w-4 h-4" /> {loading ? '...' : 'Send'}
            </Button>
          </div>

          {/* Editor Grid */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
            <div className="border border-sidebar-border rounded-2xl flex flex-col bg-sidebar/50 overflow-hidden shadow-sm">
              <Tabs
                defaultValue="headers"
                className="flex-1 flex flex-col overflow-hidden"
              >
                <TabsList className="justify-start rounded-none border-b border-sidebar-border bg-transparent px-2 h-10 gap-2">
                  <TabsTrigger
                    value="headers"
                    className="data-[state=active]:text-primary data-[state=active]:bg-primary/5"
                  >
                    Headers
                  </TabsTrigger>
                  <TabsTrigger
                    value="body"
                    className="data-[state=active]:text-primary data-[state=active]:bg-primary/5"
                  >
                    Body
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="headers"
                  className="p-4 space-y-2 overflow-y-auto flex-1"
                >
                  {headers.map((h, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <Input
                        value={h.key}
                        onChange={(e) => {
                          const newH = [...headers];
                          newH[i].key = e.target.value;
                          setHeaders(newH);
                        }}
                        className="h-9 bg-background border-sidebar-border text-xs focus-visible:ring-primary/20"
                      />
                      <Input
                        value={h.value}
                        onChange={(e) => {
                          const newH = [...headers];
                          newH[i].value = e.target.value;
                          setHeaders(newH);
                        }}
                        className="h-9 bg-background border-sidebar-border text-xs focus-visible:ring-primary/20"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          setHeaders(headers.filter((_, idx) => idx !== i))
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 text-[10px] border-dashed border-primary/30 text-primary/70 hover:bg-primary/5"
                    onClick={() =>
                      setHeaders([...headers, { key: '', value: '' }])
                    }
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Header
                  </Button>
                </TabsContent>

                <TabsContent value="body" className="flex-1 p-0 mt-0">
                  <Editor
                    height="100%"
                    defaultLanguage="json"
                    theme={theme === 'dark' ? 'vs-dark' : 'light'}
                    value={body}
                    onChange={(v) => setBody(v || '')}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      automaticLayout: true,
                      padding: { top: 10 },
                    }}
                  />
                </TabsContent>
              </Tabs>
            </div>

            <div className="border border-sidebar-border rounded-2xl flex flex-col bg-card overflow-hidden shadow-xl">
              <div className="p-3 border-b border-sidebar-border flex justify-between items-center bg-muted/30">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                  Response Console
                </span>
                {response && (
                  <Badge
                    className={
                      response.status < 400
                        ? 'bg-green-500/10 text-green-500 border-green-500/20'
                        : 'bg-destructive/10 text-destructive border-destructive/20'
                    }
                  >
                    {response.status || 'ERR'}{' '}
                    {response.statusText || 'Offline'}
                  </Badge>
                )}
              </div>
              <div className="flex-1 overflow-hidden">
                <Editor
                  height="100%"
                  defaultLanguage="json"
                  theme={theme === 'dark' ? 'vs-dark' : 'light'}
                  value={JSON.stringify(
                    response?.data || response || {},
                    null,
                    2
                  )}
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 13,
                    automaticLayout: true,
                    padding: { top: 10 },
                  }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
