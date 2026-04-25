/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Upload, 
  Search, 
  AlertTriangle, 
  ExternalLink, 
  Info, 
  CheckCircle2, 
  XCircle,
  RefreshCcw,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeEmail, AnalysisResult } from './services/geminiService';
import { cn } from './lib/utils';

export default function App() {
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setContent(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const startAnalysis = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const data = await analyzeEmail(content);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError('Analysis failed. Please check your connection or try a shorter text.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAnalysis = () => {
    setResult(null);
    setContent('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex flex-col">
      {/* Navigation */}
      <nav className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 italic">
              PhishGuard <span className="text-blue-600 not-italic uppercase text-xs font-black tracking-widest ml-1">AI</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Real-time Threat Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-2">
            <span className="px-3 py-1 bg-green-50 text-green-600 text-xs font-semibold rounded-full border border-green-100">System Active</span>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full border border-blue-100 italic font-mono">v2.4 Core</span>
          </div>
          {result && (
            <button 
              onClick={resetAnalysis}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
            >
              <ArrowLeft className="w-4 h-4" /> NEW SCAN
            </button>
          )}
        </div>
      </nav>

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="input-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-3xl mx-auto flex flex-col gap-8"
              >
                <div className="text-center space-y-3">
                  <h2 className="text-4xl font-black text-slate-800 tracking-tight leading-tight italic">
                    Identify <span className="text-blue-600 not-italic uppercase text-3xl">Malicious</span> Intent
                  </h2>
                  <p className="text-slate-500 text-lg max-w-xl mx-auto font-medium">
                    Paste email source code or content to run a deep-learning analysis against current phishing patterns.
                  </p>
                </div>

                <div className="sleek-card p-6 flex flex-col min-h-[450px]">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Input Analysis Source</h2>
                    <button 
                      onClick={() => setContent('')}
                      className="text-blue-600 text-[10px] font-black uppercase tracking-tighter hover:underline"
                    >
                      Clear Content
                    </button>
                  </div>
                  
                  <div className="flex-1 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-6 flex flex-col relative group">
                    <textarea 
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Paste text here or drop an email file..."
                      className="flex-1 bg-transparent text-slate-800 placeholder:text-slate-300 focus:outline-none resize-none font-mono text-sm leading-relaxed"
                    />
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 text-[10px] font-bold uppercase transition-colors hover:bg-slate-50"
                        >
                          <Upload className="w-3.5 h-3.5" /> Attach .EML
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".txt,.eml" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-300">
                        {content.length > 0 ? `${content.length} CHARS` : 'RAW_DATA_INPUT'}
                      </span>
                    </div>
                    {isAnalyzing && <div className="scanline" />}
                  </div>

                  <button 
                    onClick={startAnalysis}
                    disabled={!content.trim() || isAnalyzing}
                    className={cn(
                      "mt-6 w-full py-4 text-white rounded-xl font-black uppercase tracking-widest transition-all shadow-lg text-sm",
                      content.trim() && !isAnalyzing 
                        ? "bg-slate-900 hover:bg-slate-800 shadow-slate-300" 
                        : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                    )}
                  >
                    {isAnalyzing ? "Processing Intelligence..." : "Run AI Scan"}
                  </button>
                </div>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-xs font-bold uppercase tracking-tight">{error}</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="result-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Result Header Card */}
                <div className="lg:col-span-12 sleek-card p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                    <div className="relative w-32 h-32">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                        <motion.circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray={351.8}
                          initial={{ strokeDashoffset: 351.8 }}
                          animate={{ strokeDashoffset: 351.8 - (351.8 * result.riskScore) / 100 }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className={cn(
                            result.riskScore < 30 ? "text-emerald-500" :
                            result.riskScore < 60 ? "text-yellow-500" :
                            "text-red-500"
                          )}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-black text-slate-800 tracking-tighter">{result.riskScore}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Score</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-slate-800 flex items-center justify-center md:justify-start gap-3">
                        {result.riskLevel} Risk Detected
                        <span className={cn(
                          "w-4 h-4 rounded-full animate-pulse",
                          result.riskLevel === 'Safe' ? "bg-emerald-500" : result.riskLevel === 'Low' || result.riskLevel === 'Medium' ? "bg-yellow-500" : "bg-red-500"
                        )} />
                      </h3>
                      <p className="text-slate-500 text-lg max-w-xl italic font-medium">{result.summary}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center min-w-[200px]">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Threat Status</p>
                    <p className={cn(
                      "text-xl font-black uppercase italic",
                      result.riskLevel === 'Safe' ? "text-emerald-600" : "text-red-500"
                    )}>
                      {result.riskLevel === 'Safe' ? "VERIFIED SAFE" : "FLAG AS SPAM"}
                    </p>
                  </div>
                </div>

                {/* Left Detail Col */}
                <div className="lg:col-span-5 space-y-8">
                  {/* Link Analysis */}
                  <div className="sleek-card p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="p-2 bg-orange-50 rounded-lg text-orange-600 border border-orange-100">
                        <ExternalLink className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider italic">Suspicious Links</h4>
                    </div>
                    <div className="space-y-4">
                      {result.suspiciousLinks.map((link, idx) => (
                        <div key={idx} className="p-4 bg-red-50 border border-red-100 rounded-2xl">
                          <p className="text-[10px] font-black text-red-600 uppercase tracking-tighter mb-2 truncate">{link.url}</p>
                          <p className="text-xs text-slate-600 font-medium">{link.reason}</p>
                        </div>
                      ))}
                      {result.suspiciousLinks.length === 0 && (
                        <div className="p-8 text-center text-slate-400 flex flex-col items-center gap-2">
                          <CheckCircle2 className="w-8 h-8 opacity-20" />
                          <p className="text-xs font-bold uppercase italic tracking-widest">No target masking detected</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Manipulation Patterns */}
                  <div className="sleek-card p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="p-2 bg-slate-900 rounded-lg text-white">
                        <Search className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider italic">Threat Intelligence</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.socialEngineeringPatterns.map((pattern, idx) => (
                        <span key={idx} className="px-3 py-1.5 bg-slate-50 border border-slate-100 text-slate-600 text-[10px] font-black rounded-lg uppercase tracking-tight italic">
                          {pattern}
                        </span>
                      ))}
                    </div>
                    {result.socialEngineeringPatterns.length > 0 && (
                      <p className="mt-6 text-xs leading-relaxed text-slate-500 italic font-serif">
                        "{result.socialEngineeringPatterns.join('", "')}" elements used to bypass rational filters.
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Detail Col */}
                <div className="lg:col-span-7 space-y-8">
                  {/* Keywords */}
                  <div className="sleek-card p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="p-2 bg-purple-50 rounded-lg text-purple-600 border border-purple-100">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider italic">Keyword Analysis</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {result.scamKeywords.map((item, idx) => (
                        <div key={idx} className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-2xl">
                          <span className="px-2 py-1 bg-white text-indigo-600 text-[10px] font-black rounded uppercase mb-2 inline-block shadow-sm">
                            {item.keyword}
                          </span>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.context}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Safety Suggestions - Highlight Box */}
                  <div className="bg-blue-600 rounded-[2rem] shadow-xl shadow-blue-200 p-8 flex flex-col md:flex-row items-center justify-between text-white gap-8">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-[0.2em] opacity-80 mb-4 italic">Defensive Strategy</h4>
                      <ul className="space-y-3">
                        {result.safetySuggestions.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-white/60 flex-shrink-0 mt-0.5" />
                            <span className="text-sm font-bold tracking-tight">{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-white/10 p-6 rounded-2xl backdrop-blur-md border border-white/20 text-center min-w-[160px]">
                      <p className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70">Security Check</p>
                      <p className="text-3xl font-black italic">{result.riskScore > 50 ? "FAIL" : "PASS"}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Status Bar */}
      <footer className="h-12 bg-white border-t border-slate-200 px-8 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
        <div className="hidden md:flex gap-8">
          <span>THREAT_BANK: GLOBAL_V41.2</span>
          <span>ML_CONFIDENCE: 98.6%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          AI_ENGINE_OPTIMIZED
        </div>
      </footer>
    </div>
  );
}
