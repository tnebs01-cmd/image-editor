
import React, { useState, useCallback, useRef } from 'react';
import { extractDocFromImage } from './services/geminiService';
import { generateWordFile, saveAs } from './services/docxGenerator';
import { generateHtmlFile } from './services/htmlGenerator';
import { generateTxtFile } from './services/txtGenerator';
import { AppState, DocElementType, Alignment } from './types';
import { 
  FileUp, 
  Loader2, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  ImageIcon,
  PlusCircle,
  FileEdit,
  ExternalLink,
  Globe,
  Copy,
  Check,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  FileCode,
  FileText,
  FileJson
} from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    status: 'idle',
    imagePreview: null,
    extractedDoc: null,
    errorMsg: null,
  });
  
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [individualCopyId, setIndividualCopyId] = useState<number | null>(null);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setState({
      status: 'processing',
      imagePreview: URL.createObjectURL(file),
      extractedDoc: null,
      errorMsg: null,
    });
    setIsDownloaded(false);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        try {
          const docData = await extractDocFromImage(base64);
          setState(prev => ({
            ...prev,
            status: 'success',
            extractedDoc: { ...docData, originalImageBase64: base64 },
          }));
        } catch (err: any) {
          setState(prev => ({
            ...prev,
            status: 'error',
            errorMsg: err.message || 'Failed to analyze document.',
          }));
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setState(prev => ({
        ...prev,
        status: 'error',
        errorMsg: 'An unexpected error occurred.',
      }));
    }
  }, []);

  const handleDownloadWord = async () => {
    if (!state.extractedDoc) return;
    try {
      const blob = await generateWordFile(state.extractedDoc);
      saveAs(blob, `${(state.extractedDoc.title || 'document')}.docx`);
      setIsDownloaded(true);
    } catch (err) {
      alert("Word export failed.");
    }
  };

  const handleDownloadHtml = () => {
    if (!state.extractedDoc) return;
    const htmlContent = generateHtmlFile(state.extractedDoc);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    saveAs(blob, `${(state.extractedDoc.title || 'document')}.html`);
    setIsDownloaded(true);
  };

  const handleDownloadTxt = () => {
    if (!state.extractedDoc) return;
    const txtContent = generateTxtFile(state.extractedDoc);
    const blob = new Blob([txtContent], { type: 'text/plain' });
    saveAs(blob, `${(state.extractedDoc.title || 'document')}.txt`);
    setIsDownloaded(true);
  };

  const copyToClipboard = async (text: string, type: 'all' | number) => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'all') {
        setCopyFeedback('all');
        setTimeout(() => setCopyFeedback(null), 2000);
      } else {
        setIndividualCopyId(type);
        setTimeout(() => setIndividualCopyId(null), 2000);
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const copyAllText = () => {
    if (!state.extractedDoc) return;
    const allText = state.extractedDoc.elements.map(el => el.text).join('\n\n');
    copyToClipboard(allText, 'all');
  };

  const setAlignment = (idx: number, alignment: Alignment) => {
    if (!state.extractedDoc) return;
    const newEls = [...state.extractedDoc.elements];
    newEls[idx].alignment = alignment;
    setState(prev => ({...prev, extractedDoc: {...prev.extractedDoc!, elements: newEls}}));
  };

  const reset = () => {
    setState({ status: 'idle', imagePreview: null, extractedDoc: null, errorMsg: null });
    setIsDownloaded(false);
    setCopyFeedback(null);
    setIndividualCopyId(null);
  };

  const openExternalConverter = () => {
    window.open('https://tamilfontconverter.in/unicode_to_lttm.html', '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4 bg-[#fcfcfc] text-slate-900 font-['Inter']">
      <div className="max-w-7xl w-full space-y-6">
        
        <nav className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl shadow-sm sticky top-4 z-50">
           <div className="flex items-center space-x-2 cursor-pointer" onClick={reset}>
              <div className="p-2 bg-blue-600 rounded-xl">
                <FileEdit className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-black">Snap<span className="text-blue-600">Word</span></span>
           </div>
           
           {state.status === 'success' && (
             <button onClick={reset} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
               <PlusCircle size={20} className="text-slate-500" />
             </button>
           )}
        </nav>

        {state.status === 'idle' && (
          <div className="text-center py-20 space-y-6">
            <h1 className="text-6xl font-black tracking-tight">Image to <span className="text-blue-600">Word</span></h1>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              Professional OCR engine for document reconstruction. Preserves text script, colors, and layout perfectly.
            </p>
            <div className="pt-10 max-w-xl mx-auto">
              <label className="group relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-200 rounded-[2rem] cursor-pointer bg-white hover:bg-blue-50 hover:border-blue-400 transition-all overflow-hidden">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-5 bg-blue-50 rounded-2xl group-hover:scale-110 transition-transform">
                    <FileUp size={40} className="text-blue-600" />
                  </div>
                  <span className="font-bold text-slate-600">Upload Image to Start</span>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
        )}

        {state.status === 'processing' && (
          <div className="flex flex-col items-center justify-center py-40 space-y-8">
            <Loader2 className="h-16 w-16 text-blue-600 animate-spin" />
            <div className="text-center">
              <h2 className="text-3xl font-black">Analyzing Document</h2>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">Extracting structure and styles</p>
            </div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="p-4 bg-red-50 rounded-full">
              <AlertCircle className="h-12 w-12 text-red-500" />
            </div>
            <h2 className="text-3xl font-black">Analysis Failed</h2>
            <p className="text-slate-500 max-w-md text-center">{state.errorMsg}</p>
            <button onClick={reset} className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold">Try Again</button>
          </div>
        )}

        {state.status === 'success' && state.extractedDoc && (
          <div className="flex flex-col lg:flex-row h-full min-h-[700px] bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
            
            <aside className="w-full lg:w-80 bg-slate-50 p-6 border-r border-slate-100 overflow-y-auto space-y-8">
              <div>
                <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                  <ImageIcon size={14} />
                  <span>Reference Image</span>
                </div>
                <img src={state.imagePreview!} className="w-full rounded-xl shadow-sm border-4 border-white" />
              </div>

              <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 space-y-4">
                <div className="flex items-center space-x-2 text-blue-700">
                  <Globe size={16} />
                  <span className="text-xs font-black uppercase tracking-wider">Tamil Font Converter</span>
                </div>
                <p className="text-[11px] text-blue-600 leading-relaxed font-medium">
                  Need to convert this text to LT-TM or other legacy Tamil formats?
                </p>
                <button 
                  onClick={openExternalConverter}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all group"
                >
                  <span>Open Converter</span>
                  <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </div>

              <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Editor Tools</span>
                  <button 
                    onClick={copyAllText}
                    className={`flex items-center space-x-1 text-[10px] font-bold px-2 py-1 rounded transition-colors ${copyFeedback === 'all' ? 'text-emerald-500 bg-emerald-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                  >
                    {copyFeedback === 'all' ? <Check size={10} /> : <Copy size={10} />}
                    <span>{copyFeedback === 'all' ? 'Copied' : 'Copy All'}</span>
                  </button>
                </div>
                <div className="space-y-2">
                  <button onClick={handleDownloadWord} className="w-full py-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-sm transition-all">
                    <Download size={14} />
                    <span>Download Word (.docx)</span>
                  </button>
                  <button onClick={handleDownloadHtml} className="w-full py-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-sm transition-all">
                    <FileCode size={14} />
                    <span>Download HTML (.html)</span>
                  </button>
                  <button onClick={handleDownloadTxt} className="w-full py-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-sm transition-all">
                    <FileText size={14} />
                    <span>Download Text (.txt)</span>
                  </button>
                </div>
              </div>
            </aside>

            <section className="flex-1 flex flex-col p-8 lg:p-12 relative">
              <div className="max-w-3xl mx-auto w-full flex-1">
                <header className="mb-12 text-center group relative">
                  <input 
                    className="text-5xl font-black w-full text-center border-none focus:ring-0 p-0 bg-transparent"
                    value={state.extractedDoc.title}
                    onChange={(e) => setState(prev => ({...prev, extractedDoc: {...prev.extractedDoc!, title: e.target.value}}))}
                    style={{ color: state.extractedDoc.themeColor }}
                    placeholder="Document Title"
                  />
                  <div className="h-1 w-24 bg-blue-600 mx-auto mt-6 rounded-full opacity-20"></div>
                </header>

                <div className="space-y-12 pb-32">
                  {state.extractedDoc.elements.map((el, idx) => (
                    <div key={idx} className="group relative">
                      <div className="absolute -left-16 top-4 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col space-y-2">
                        <button 
                          onClick={() => copyToClipboard(el.text, idx)}
                          title="Copy this element"
                          className={`p-2 rounded-lg transition-colors ${individualCopyId === idx ? 'bg-emerald-500 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'}`}
                        >
                          {individualCopyId === idx ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                        <div className="flex flex-col bg-white border border-slate-100 rounded-lg shadow-sm overflow-hidden">
                          <button onClick={() => setAlignment(idx, 'LEFT')} className={`p-1.5 hover:bg-slate-50 ${el.alignment === 'LEFT' ? 'text-blue-600' : 'text-slate-400'}`} title="Left"><AlignLeft size={14}/></button>
                          <button onClick={() => setAlignment(idx, 'CENTER')} className={`p-1.5 hover:bg-slate-50 border-t border-slate-50 ${el.alignment === 'CENTER' ? 'text-blue-600' : 'text-slate-400'}`} title="Center"><AlignCenter size={14}/></button>
                          <button onClick={() => setAlignment(idx, 'RIGHT')} className={`p-1.5 hover:bg-slate-50 border-t border-slate-50 ${el.alignment === 'RIGHT' ? 'text-blue-600' : 'text-slate-400'}`} title="Right"><AlignRight size={14}/></button>
                          <button onClick={() => setAlignment(idx, 'JUSTIFIED')} className={`p-1.5 hover:bg-slate-50 border-t border-slate-50 ${el.alignment === 'JUSTIFIED' ? 'text-blue-600' : 'text-slate-400'}`} title="Justify"><AlignJustify size={14}/></button>
                        </div>
                      </div>
                      <textarea
                        className={`w-full border-none focus:ring-0 p-4 bg-transparent resize-none overflow-hidden transition-all rounded-xl hover:bg-slate-50 ${el.type === 'HEADING_1' ? 'text-4xl font-black' : ''} ${el.type === 'HEADING_2' ? 'text-2xl font-bold' : 'text-xl font-medium'}`}
                        style={{ 
                          textAlign: (el.alignment?.toLowerCase() || 'left') as any, 
                          color: el.color,
                          textAlignLast: el.alignment === 'JUSTIFIED' ? 'left' : 'auto'
                        }}
                        value={el.text}
                        onChange={(e) => {
                          const newEls = [...state.extractedDoc!.elements];
                          newEls[idx].text = e.target.value;
                          setState(prev => ({...prev, extractedDoc: {...prev.extractedDoc!, elements: newEls}}));
                        }}
                        onInput={(e) => {
                          const target = e.target as HTMLTextAreaElement;
                          target.style.height = 'auto';
                          target.style.height = target.scrollHeight + 'px';
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-20 flex justify-center sticky bottom-0 py-6 bg-white/80 backdrop-blur-sm space-x-4">
                <button
                  onClick={handleDownloadWord}
                  className="px-12 lg:px-20 py-6 bg-slate-900 hover:bg-black text-white rounded-[2rem] font-black text-xl shadow-2xl flex items-center space-x-4 transition-all hover:-translate-y-1"
                >
                  <Download size={28} />
                  <span>Download Word</span>
                </button>
              </div>

              {isDownloaded && (
                <div className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center space-y-6 animate-in fade-in duration-300 text-center px-4">
                  <CheckCircle2 size={80} className="text-emerald-500" />
                  <h2 className="text-4xl font-black">Document Ready!</h2>
                  <p className="text-slate-500 max-w-sm">Your file has been generated. You can now use it in your preferred application.</p>
                  <button onClick={() => setIsDownloaded(false)} className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold transition-transform hover:scale-105">Back to Editor</button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
