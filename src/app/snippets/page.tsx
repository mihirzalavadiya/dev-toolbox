'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  FolderCode,
  Plus,
  Search,
  Trash2,
  Copy,
  Save,
  X,
  Code2,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';

const Editor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-sidebar animate-pulse rounded-xl border border-border" />
  ),
});

interface Snippet {
  id: string;
  title: string;
  code: string;
  language: string;
  date: string;
}

export default function SnippetManager() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [search, setSearch] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentSnippet, setCurrentSnippet] = useState<Snippet | null>(null);

  const languages = [
    'javascript',
    'typescript',
    'python',
    'html',
    'css',
    'json',
    'sql',
    'java',
    'cpp',
    'rust',
    'php',
    'markdown',
    'shell',
  ];

  useEffect(() => {
    const saved = localStorage.getItem('devtoolbox-snippets');
    if (saved) setSnippets(JSON.parse(saved));
  }, []);

  const saveToLocal = (updated: Snippet[]) => {
    setSnippets(updated);
    localStorage.setItem('devtoolbox-snippets', JSON.stringify(updated));
  };

  const handleAddNew = () => {
    setCurrentSnippet({
      id: Date.now().toString(),
      title: '',
      code: '// Start coding...',
      language: 'javascript',
      date: new Date().toLocaleDateString('en-GB'),
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!currentSnippet?.title.trim()) return toast.error('Title required');
    const updated = snippets.find((s) => s.id === currentSnippet.id)
      ? snippets.map((s) => (s.id === currentSnippet.id ? currentSnippet : s))
      : [currentSnippet, ...snippets];
    saveToLocal(updated);
    setIsEditing(false);
    setCurrentSnippet(null);
    toast.success('Snippet Saved');
  };

  const filtered = snippets.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.language.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-3 animate-in fade-in duration-500 max-w-7xl mx-auto w-full px-2 overflow-hidden">
      {/* Header Area: Compact Padding */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-border pb-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <FolderCode className="w-5 h-5 text-primary" />
          <div>
            <h2 className="text-xl font-black tracking-tighter uppercase italic leading-none">
              Snippet Vault
            </h2>
            <p className="text-[9px] text-muted-foreground font-bold mt-1 uppercase tracking-widest opacity-60 italic">
              Debug your snippets in style.
            </p>
          </div>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56 group">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-9 text-xs bg-sidebar border-border rounded-lg focus-visible:ring-primary/20"
            />
          </div>
          <Button
            onClick={handleAddNew}
            className="h-8 px-4 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest text-[9px] shadow-lg shadow-primary/20 gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add New
          </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden pb-2">
        {/* Left Side: Compact Snippets List */}
        <div className="lg:col-span-3 flex flex-col space-y-1.5 overflow-y-auto pr-1 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="mt-8 text-center opacity-30 italic text-[9px] font-black uppercase tracking-widest">
              No Items Found
            </div>
          ) : (
            filtered.map((s) => (
              <div
                key={s.id}
                onClick={() => {
                  setCurrentSnippet(s);
                  setIsEditing(true);
                }}
                className={`group p-3 rounded-xl border transition-all cursor-pointer relative ${
                  currentSnippet?.id === s.id
                    ? 'bg-primary/10 border-primary/30 shadow-sm'
                    : 'bg-sidebar border-border hover:border-primary/20'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-[11px] font-bold truncate pr-5 text-foreground/90">
                    {s.title || 'Untitled'}
                  </h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      saveToLocal(snippets.filter((x) => x.id !== s.id));
                    }}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="text-[8px] px-1.5 py-0 font-black border-primary/20 text-primary uppercase bg-primary/5"
                  >
                    {s.language}
                  </Badge>
                  <span className="text-[9px] text-muted-foreground/40 font-medium tabular-nums">
                    {s.date}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Side: Elevated Editor Box (Tight Padding) */}
        <div className="lg:col-span-9 flex flex-col min-h-0 border border-border rounded-[1.5rem] bg-sidebar/10 overflow-hidden relative shadow-xl shadow-black/10">
          {isEditing && currentSnippet ? (
            <div className="flex flex-col h-full animate-in slide-in-from-right-2 duration-500">
              {/* Box Toolbar: Reduced Padding */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/40 bg-sidebar/5">
                <div className="flex items-center gap-3 flex-1">
                  <input
                    value={currentSnippet.title}
                    onChange={(e) =>
                      setCurrentSnippet({
                        ...currentSnippet,
                        title: e.target.value,
                      })
                    }
                    className="bg-transparent text-[13px] font-bold text-primary outline-none w-1/3 placeholder:text-muted-foreground/20"
                    placeholder="Snippet Title..."
                  />
                  <div className="h-3.5 w-[1px] bg-border/40" />
                  <div className="relative flex items-center group">
                    <select
                      value={currentSnippet.language}
                      onChange={(e) =>
                        setCurrentSnippet({
                          ...currentSnippet,
                          language: e.target.value,
                        })
                      }
                      className="appearance-none bg-transparent pr-5 text-[9px] font-black uppercase text-muted-foreground outline-none cursor-pointer hover:text-primary transition-colors"
                    >
                      {languages.map((l) => (
                        <option
                          key={l}
                          value={l}
                          className="bg-zinc-950 text-xs"
                        >
                          {l}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-0 w-3 h-3 text-muted-foreground pointer-events-none group-hover:text-primary transition-all" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    onClick={handleSave}
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-primary hover:bg-primary/10 transition-all active:scale-90"
                  >
                    <Save className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => {
                      setIsEditing(false);
                      setCurrentSnippet(null);
                    }}
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:bg-muted"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Box Editor Workspace: Compact Editor Padding */}
              <div className="flex-1 relative group">
                <Editor
                  height="100%"
                  language={currentSnippet.language}
                  theme="vs-dark"
                  value={currentSnippet.code}
                  onChange={(v) =>
                    setCurrentSnippet({ ...currentSnippet, code: v || '' })
                  }
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    padding: { top: 16, bottom: 16 },
                    scrollBeyondLastLine: false,
                    fontFamily: 'var(--font-geist-mono)',
                    automaticLayout: true,
                    lineNumbers: 'on',
                    cursorSmoothCaretAnimation: 'on',
                    roundedSelection: true,
                  }}
                />
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(currentSnippet.code);
                    toast.success('Copied');
                  }}
                  className="absolute top-3 right-4 h-7 px-3 text-[9px] font-black bg-zinc-900/90 hover:bg-primary hover:text-white border border-border/50 backdrop-blur-sm transition-all rounded-md opacity-0 group-hover:opacity-100 shadow-lg"
                >
                  <Copy className="w-3 h-3 mr-1.5" /> Copy
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-20">
              <div className="w-16 h-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center mb-4 border border-primary/20">
                <Code2 className="w-7 h-7 text-primary" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">
                Snippet Standby
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
