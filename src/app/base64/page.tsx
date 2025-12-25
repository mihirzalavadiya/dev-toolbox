'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileImage,
  Type,
  Copy,
  Trash2,
  UploadCloud,
  RefreshCcw,
} from 'lucide-react';
import { toast } from 'sonner';

export default function Base64Tool() {
  const [textInput, setTextInput] = useState('');
  const [base64Output, setBase64Output] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dataUri, setDataUri] = useState('');

  // --- TEXT LOGIC ---
  const handleEncode = () => {
    try {
      setBase64Output(btoa(textInput));
    } catch (e) {
      toast.error('Invalid text for encoding');
    }
  };

  const handleDecode = () => {
    try {
      setTextInput(atob(base64Output));
    } catch (e) {
      toast.error('Invalid Base64 for decoding');
    }
  };

  // --- IMAGE LOGIC ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setDataUri(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = (val: string) => {
    if (!val) return toast.error('Nothing to copy');
    navigator.clipboard.writeText(val);
    toast.success('Copied!');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-4 animate-in fade-in duration-500 max-w-6xl mx-auto w-full px-2 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-black tracking-tighter uppercase italic">
            Base64 Converter
          </h2>
        </div>
        <Badge
          variant="outline"
          className="text-[10px] font-bold border-primary/20 text-primary"
        >
          Data URI Ready
        </Badge>
      </div>

      <Tabs
        defaultValue="text"
        className="flex-1 flex flex-col min-h-0 overflow-hidden"
      >
        <TabsList className="w-fit bg-sidebar border border-border p-1 h-9 mb-4">
          <TabsTrigger value="text" className="text-xs gap-2 px-4 h-7">
            <Type className="w-3 h-3" /> Text
          </TabsTrigger>
          <TabsTrigger value="image" className="text-xs gap-2 px-4 h-7">
            <FileImage className="w-3 h-3" /> Image to Base64
          </TabsTrigger>
        </TabsList>

        {/* --- TEXT MODE --- */}
        <TabsContent
          value="text"
          className="flex-1 flex flex-col gap-4 m-0 min-h-0 overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0">
            <div className="flex flex-col space-y-1.5 min-h-0">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Plain Text
              </label>
              <div className="flex-1 border border-border rounded-xl bg-sidebar overflow-hidden shadow-sm">
                <Textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Paste your text here..."
                  className="w-full h-full bg-transparent border-none resize-none p-3 font-mono text-sm focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-1.5 min-h-0">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary">
                  Base64 Output
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => copyToClipboard(base64Output)}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
              <div className="flex-1 border border-border rounded-xl bg-background overflow-hidden shadow-sm border-dashed">
                <Textarea
                  value={base64Output}
                  onChange={(e) => setBase64Output(e.target.value)}
                  placeholder="Base64 result..."
                  className="w-full h-full bg-transparent border-none resize-none p-3 font-mono text-sm text-primary focus-visible:ring-0"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 shrink-0 pb-2 mt-auto">
            <Button
              onClick={handleEncode}
              className="bg-primary hover:opacity-90 h-9 px-6 text-xs font-bold gap-2"
            >
              ENCODE ↓
            </Button>
            <Button
              onClick={handleDecode}
              variant="outline"
              className="h-9 px-6 text-xs font-bold gap-2 border-primary/20 text-primary hover:bg-primary/5"
            >
              DECODE ↑
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setTextInput('');
                setBase64Output('');
              }}
              className="h-9 px-3 ml-auto text-muted-foreground hover:text-red-500"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </TabsContent>

        {/* --- IMAGE MODE --- */}
        <TabsContent
          value="image"
          className="flex-1 flex flex-col gap-4 m-0 min-h-0 overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0 overflow-hidden">
            {/* Upload/Preview Area */}
            <div className="lg:col-span-5 flex flex-col space-y-2 min-h-0">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Image Preview
              </label>
              <div className="flex-1 border-2 border-dashed border-border rounded-2xl bg-sidebar flex flex-col items-center justify-center p-4 hover:border-primary/40 transition-all group relative overflow-hidden">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-full max-w-full rounded-lg object-contain shadow-md z-10"
                  />
                ) : (
                  <div className="text-center space-y-2">
                    <UploadCloud className="w-8 h-8 mx-auto text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">
                      Click to upload image
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
              </div>
              {imagePreview && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setImagePreview(null);
                    setDataUri('');
                  }}
                  className="h-8 text-[10px] font-bold uppercase gap-2 border-red-500/20 text-red-500 hover:bg-red-500/5"
                >
                  <Trash2 className="w-3 h-3" /> Remove Image
                </Button>
              )}
            </div>

            {/* Data URI Result Area - FIXED HEIGHT SCROLL */}
            <div className="lg:col-span-7 flex flex-col space-y-2 min-h-0">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary">
                  Data URI / Base64
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-[10px] font-bold gap-1 text-primary hover:bg-primary/10"
                  onClick={() => copyToClipboard(dataUri)}
                >
                  <Copy className="w-3 h-3" /> COPY STRING
                </Button>
              </div>

              {/* Is div ko dhyan se dekho: flex-1 aur overflow-auto zaroori hai */}
              <div className="flex-1 border border-border rounded-2xl bg-[#080808] relative overflow-hidden group shadow-inner">
                <div className="absolute inset-0 p-4 overflow-y-auto custom-scrollbar font-mono text-[11px] break-all leading-relaxed text-zinc-400">
                  {dataUri || 'Base64 string will appear here after upload...'}
                </div>
              </div>

              {dataUri && (
                <p className="text-[9px] text-muted-foreground italic text-right px-1 uppercase tracking-tighter">
                  Size: {(dataUri.length / 1024).toFixed(2)} KB
                </p>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
