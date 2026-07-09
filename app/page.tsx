"use client";

import { useState, useMemo } from 'react';
import { Copy, Download, Trash2, Plus, AlertCircle, Check, Braces } from 'lucide-react';

type Param = { id: string; name: string; type: string; description: string; required: boolean };

export default function MCPBuilder() {
  const [toolName, setToolName] = useState('search_docs');
  const [toolDescription, setToolDescription] = useState('Search documentation for relevant information');
  const [params, setParams] = useState<Param[]>([
    { id: '1', name: 'query', type: 'string', description: 'The search query', required: true },
    { id: '2', name: 'limit', type: 'number', description: 'Maximum results to return', required: false }
  ]);
  const [copied, setCopied] = useState(false);

  const schema = useMemo(() => {
    const properties: Record<string, any> = {};
    const required: string[] = [];

    params.forEach(p => {
      if (p.name) {
        properties[p.name] = { type: p.type, description: p.description };
        if (p.required) required.push(p.name);
      }
    });

    return {
      name: toolName.replace(/\s+/g, '_').toLowerCase(),
      description: toolDescription,
      inputSchema: {
        type: 'object',
        properties,
        required: required.length > 0 ? required : undefined,
      },
    };
  }, [toolName, toolDescription, params]);

  const addParam = () => setParams([...params, { id: Date.now().toString(), name: '', type: 'string', description: '', required: false }]);
  const updateParam = (id: string, field: keyof Param, value: any) => {
    setParams(params.map(p => p.id === id ? { ...p, [field]: value } : p));
  };
  const removeParam = (id: string) => setParams(params.filter(p => p.id !== id));

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(schema, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${schema.name}.json`;
    a.click();
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
              <Braces size={18} className="text-accent" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight">
                MCP Schema Generator
                <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded bg-accent/15 text-accent border border-accent/30 align-middle">
                  v2
                </span>
              </h1>
              <p className="text-xs text-muted-foreground">Design, preview, and export MCP tool schemas in seconds</p>
            </div>
          </div>
          <a 
            href="https://modelcontextprotocol.io" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            MCP Docs ↗
          </a>
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Form Column */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-1 h-5 bg-accent rounded-full" />
                <h2 className="text-sm font-semibold tracking-tight">Tool Definition</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Tool Name</label>
                  <input 
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm font-mono focus:outline-none focus:border-accent/50 transition-colors" 
                    placeholder="my_tool" 
                    value={toolName} 
                    onChange={e => setToolName(e.target.value)} 
                  />
                </div>
                
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Description</label>
                  <input 
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:border-accent/50 transition-colors" 
                    placeholder="What this tool does..." 
                    value={toolDescription} 
                    onChange={e => setToolDescription(e.target.value)} 
                  />
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-5 bg-accent rounded-full" />
                  <h2 className="text-sm font-semibold tracking-tight">Parameters</h2>
                  <span className="text-xs text-muted-foreground ml-2">({params.length})</span>
                </div>
                <button 
                  onClick={addParam} 
                  className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 rounded-lg transition-colors"
                >
                  <Plus size={12} /> New Parameter
                </button>
              </div>

              <div className="space-y-3">
                {params.map((p, idx) => (
                  <div key={p.id} className="bg-background border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Param {idx + 1}</span>
                      <button 
                        onClick={() => removeParam(p.id)} 
                        className="text-muted-foreground hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <input 
                        className="px-2.5 py-1.5 bg-card border border-border rounded text-xs font-mono focus:outline-none focus:border-accent/50 transition-colors" 
                        placeholder="parameter_name" 
                        value={p.name} 
                        onChange={e => updateParam(p.id, 'name', e.target.value)} 
                      />
                      <select 
                        className="px-2.5 py-1.5 bg-card border border-border rounded text-xs font-mono focus:outline-none focus:border-accent/50 transition-colors cursor-pointer" 
                        value={p.type} 
                        onChange={e => updateParam(p.id, 'type', e.target.value)}
                      >
                        {['string', 'number', 'boolean', 'array', 'object'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    
                    <input 
                      className="w-full px-2.5 py-1.5 bg-card border border-border rounded text-xs mb-2 focus:outline-none focus:border-accent/50 transition-colors" 
                      placeholder="Parameter description" 
                      value={p.description} 
                      onChange={e => updateParam(p.id, 'description', e.target.value)} 
                    />
                    
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={p.required} 
                        onChange={e => updateParam(p.id, 'required', e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-border bg-card cursor-pointer accent-current"
                        style={{ accentColor: 'hsl(var(--accent))' }}
                      />
                      <span className="text-xs text-muted-foreground">Required</span>
                    </label>
                  </div>
                ))}
                
                {params.length === 0 && (
                  <div className="text-center py-6 text-xs text-muted-foreground border border-dashed border-border rounded-lg">
                    No parameters defined yet — click "New Parameter" above to add your first one.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Preview Column */}
          <div className="lg:sticky lg:top-6 lg:self-start">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                  </div>
                  <span className="text-xs text-muted-foreground ml-2 font-mono">{schema.name}.json</span>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={copyToClipboard} 
                    className="p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground"
                    title="Copy to clipboard"
                  >
                    {copied ? <Check size={14} className="text-accent" /> : <Copy size={14} />}
                  </button>
                  <button 
                    onClick={downloadJSON} 
                    className="p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground"
                    title="Download as JSON"
                  >
                    <Download size={14} />
                  </button>
                </div>
              </div>
              
              <pre className="p-5 text-xs font-mono leading-relaxed overflow-auto max-h-[600px] text-foreground/90">
                {JSON.stringify(schema, null, 2)}
              </pre>
              
              {params.some(p => !p.name) && (
                <div className="border-t border-border px-5 py-3 bg-yellow-500/5 flex items-center gap-2 text-xs text-yellow-400/90">
                  <AlertCircle size={13} /> Parameters without names are excluded from the schema
                </div>
              )}
            </div>

            <div className="mt-4 px-1 text-xs text-muted-foreground">
              Tip: paste this into your <span className="font-mono text-foreground/80">claude_desktop_config.json</span> tools array, or drop it straight into your server's tool registry.
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-border mt-12">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between text-xs text-muted-foreground">
          <span>Built for developers shipping MCP tools</span>
          <span className="font-mono">100% client-side · No tracking · Open source</span>
        </div>
      </footer>
    </main>
  );
}