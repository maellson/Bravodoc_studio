import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Play, 
  CheckCircle2, 
  LayoutDashboard, 
  FileText, 
  History, 
  ChevronRight, 
  ChevronLeft,
  X,
  File,
  Loader2,
  AlertCircle,
  RefreshCw,
  Trash2,
  Edit3,
  Star,
  Download,
  Copy,
  ArrowRight,
  Search,
  Filter,
  Check,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Phase, Section, ReferenceDocument, SessionVersion, SectionStatus, ApprovalStatus } from './types';
import { BLUEPRINT_ETP, MOCK_VERSIONS } from './constants';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Stepper = ({ currentPhase, setPhase }: { currentPhase: Phase, setPhase: (p: Phase) => void }) => {
  const phases: { id: Phase, label: string, icon: any }[] = [
    { id: 'upload', label: 'Upload', icon: Upload },
    { id: 'generation', label: 'Geração', icon: Play },
    { id: 'evaluation', label: 'Avaliação', icon: CheckCircle2 },
    { id: 'analysis', label: 'Análise', icon: LayoutDashboard },
    { id: 'result', label: 'Resultado', icon: FileText },
    { id: 'history', label: 'Histórico', icon: History },
  ];

  return (
    <div className="w-full bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <nav className="flex-1 flex items-center gap-1">
            {phases.map((phase, idx) => {
              const Icon = phase.icon;
              const isActive = currentPhase === phase.id;
              const isPast = phases.findIndex(p => p.id === currentPhase) > idx;
              
              return (
                <React.Fragment key={phase.id}>
                  <button
                    onClick={() => setPhase(phase.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-medium",
                      isActive ? "bg-brand-primary text-white shadow-md" : 
                      isPast ? "text-brand-primary hover:bg-slate-100" : "text-slate-400 hover:bg-slate-50"
                    )}
                  >
                    <Icon size={16} />
                    <span className="hidden md:inline">{phase.label}</span>
                  </button>
                  {idx < phases.length - 1 && (
                    <ChevronRight size={14} className="text-slate-300 mx-1" />
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 ml-8">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Usuário</p>
              <p className="text-sm font-semibold text-slate-700">Servidor Público</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
              <img src="https://picsum.photos/seed/user/40/40" alt="Avatar" referrerPolicy="no-referrer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DocumentHeader = ({ objective, setObjective }: { objective: string, setObjective: (s: string) => void }) => {
  return (
    <div className="bg-slate-900 text-white py-8 px-8 shadow-inner border-b border-slate-800">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-primary mb-2">Tipo de Documento</p>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase leading-tight">ETP - Estudo Técnico Preliminar</h1>
          <p className="text-slate-500 text-xs mt-2 font-medium">Sessão de Geração Assistida por IA</p>
        </div>
        
        <div className="lg:col-span-2 bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50">
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
            Objetivo da Sessão (Contexto para IA)
          </label>
          <textarea
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="Descreva o objetivo deste documento para orientar a geração da IA..."
            className="bg-transparent border-none focus:ring-0 text-lg font-light text-slate-100 placeholder:text-slate-600 w-full h-24 p-0 leading-relaxed overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
          />
          <p className="text-[10px] text-slate-500 italic mt-2">Este campo serve apenas como guia para os agentes e não será exportado.</p>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [phase, setPhase] = useState<Phase>('upload');
  const [objective, setObjective] = useState('Contratação de serviços de nuvem para modernização do datacenter municipal, visando alta disponibilidade e redução de custos operacionais.');
  const [sections, setSections] = useState<Section[]>(BLUEPRINT_ETP);
  const [documents, setDocuments] = useState<ReferenceDocument[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSections, setSelectedSections] = useState<string[]>(BLUEPRINT_ETP.map(s => s.id));

  // Simulation logic
  const simulateGeneration = async () => {
    setIsGenerating(true);
    const sectionsToGenerate = sections.filter(s => selectedSections.includes(s.id) && !s.isManual);
    
    for (const section of sectionsToGenerate) {
      setSections(prev => prev.map(s => s.id === section.id ? { ...s, status: 'generating', progress: 0 } : s));
      
      // Simulate streaming
      let content = "";
      const mockText = `Este Estudo Técnico Preliminar visa detalhar a necessidade de ${objective.toLowerCase()}. 
      
## Justificativa
A modernização é essencial para garantir a continuidade dos serviços públicos. Atualmente, a infraestrutura local apresenta gargalos de performance e riscos de segurança que podem ser mitigados com a migração para nuvem.

## Requisitos
- Escalabilidade automática
- Segurança de dados (LGPD)
- Suporte 24/7
- Latência inferior a 50ms

## Conclusão
A solução proposta atende aos critérios técnicos e econômicos estabelecidos pelo planejamento estratégico da instituição.`;

      const words = mockText.split(' ');
      for (let i = 0; i < words.length; i++) {
        content += words[i] + ' ';
        const progress = Math.round((i / words.length) * 100);
        setSections(prev => prev.map(s => s.id === section.id ? { ...s, content, progress } : s));
        await new Promise(r => setTimeout(r, 30));
      }

      // Add evaluation
      const score = Math.floor(Math.random() * 40) + 60; // 60-100
      const suggestions = [
        "Considere detalhar mais os requisitos de segurança.",
        "A estimativa de custos poderia ser mais granular.",
        "Verifique se o alinhamento com o PDI está explícito."
      ];

      setSections(prev => prev.map(s => s.id === section.id ? { 
        ...s, 
        status: 'completed', 
        progress: 100,
        evaluation: { score, suggestions }
      } : s));
    }
    setIsGenerating(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const newDocs: ReferenceDocument[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.name.split('.').pop() || 'unknown',
      status: 'processing'
    }));

    setDocuments(prev => [...prev, ...newDocs]);

    // Simulate processing
    newDocs.forEach(doc => {
      setTimeout(() => {
        setDocuments(prev => prev.map(d => d.id === doc.id ? { ...d, status: 'ready', chunks: Math.floor(Math.random() * 50) + 10 } : d));
      }, 2000);
    });
  };

  const removeDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const toggleSectionSelection = (id: string) => {
    setSelectedSections(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
  };

  const discardSection = (id: string) => {
    if (confirm('Tem certeza que deseja descartar esta seção? Ela não aparecerá no documento final.')) {
      setSections(prev => prev.map(s => s.id === id ? { ...s, status: 'discarded' } : s));
    }
  };

  const restoreSection = (id: string) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, status: 'pending' } : s));
  };

  const updateSectionContent = (id: string, content: string) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, content, approvalStatus: 'edited' } : s));
  };

  const setApproval = (id: string, status: ApprovalStatus) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, approvalStatus: status } : s));
  };

  const setRating = (id: string, rating: number) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, rating } : s));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Stepper currentPhase={phase} setPhase={setPhase} />
      <DocumentHeader objective={objective} setObjective={setObjective} />

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-8">
        <AnimatePresence mode="wait">
          {phase === 'upload' && (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">Upload de Referências</h1>
                  <p className="text-slate-500 mt-1">Envie documentos para servir de base para a geração do conteúdo.</p>
                </div>
                <button 
                  onClick={() => setPhase('generation')}
                  className="flex items-center gap-2 bg-brand-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-secondary transition-all shadow-lg shadow-brand-primary/20"
                >
                  Continuar para Geração
                  <ArrowRight size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="relative group">
                    <input 
                      type="file" 
                      multiple 
                      onChange={handleFileUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="border-2 border-dashed border-slate-300 rounded-3xl p-12 flex flex-col items-center justify-center gap-4 bg-white group-hover:border-brand-primary group-hover:bg-brand-primary/5 transition-all">
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-brand-primary/10 group-hover:text-brand-primary transition-all">
                        <Upload size={32} />
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold text-slate-700">Arraste arquivos ou clique para selecionar</p>
                        <p className="text-sm text-slate-400 mt-1">PDF, DOCX, TXT, ODT (Máx. 50MB)</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <File size={18} className="text-brand-primary" />
                        Documentos Enviados
                      </h3>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{documents.length} Arquivos</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {documents.length === 0 ? (
                        <div className="p-12 text-center text-slate-400 italic">Nenhum documento enviado ainda.</div>
                      ) : (
                        documents.map(doc => (
                          <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                                {doc.type}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-700">{doc.name}</p>
                                <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                                  <span>{(doc.size / 1024 / 1024).toFixed(2)} MB</span>
                                  <span>•</span>
                                  <span className={cn(
                                    "flex items-center gap-1",
                                    doc.status === 'ready' ? "text-success" : doc.status === 'error' ? "text-error" : "text-brand-primary"
                                  )}>
                                    {doc.status === 'processing' && <Loader2 size={12} className="animate-spin" />}
                                    {doc.status === 'ready' && <Check size={12} />}
                                    {doc.status === 'error' && <AlertCircle size={12} />}
                                    {doc.status === 'processing' ? 'Processando...' : doc.status === 'ready' ? `Pronto (${doc.chunks} chunks)` : 'Falhou'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => removeDocument(doc.id)}
                              className="p-2 text-slate-300 hover:text-error hover:bg-error/10 rounded-lg transition-all"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-brand-primary/5 border border-brand-primary/10 rounded-3xl p-6">
                    <h3 className="font-bold text-brand-primary flex items-center gap-2 mb-4">
                      <AlertCircle size={18} />
                      Dicas de Upload
                    </h3>
                    <ul className="space-y-3 text-sm text-slate-600">
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary mt-1.5 shrink-0" />
                        Documentos de referência ajudam a IA a entender o tom e os requisitos técnicos específicos.
                      </li>
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary mt-1.5 shrink-0" />
                        Você pode enviar editais anteriores, termos de referência ou manuais técnicos.
                      </li>
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary mt-1.5 shrink-0" />
                        O upload é opcional. A IA usará o objetivo e o blueprint se nenhum arquivo for enviado.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'generation' && (
            <motion.div 
              key="generation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Control Panel */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm sticky top-20 z-40">
                <div className="flex flex-wrap items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Painel de Geração</h2>
                      <p className="text-sm text-slate-500">Blueprint: <span className="font-semibold text-brand-primary">ETP - Estudo Técnico Preliminar</span></p>
                    </div>
                    <div className="h-10 w-px bg-slate-200" />
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          checked={selectedSections.length === sections.length}
                          onChange={() => setSelectedSections(selectedSections.length === sections.length ? [] : sections.map(s => s.id))}
                          className="rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                        />
                        <span className="text-sm font-medium text-slate-600">Selecionar todas</span>
                      </div>
                      <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
                        {selectedSections.length} de {sections.length} SEÇÕES
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isGenerating ? (
                      <button 
                        onClick={() => setIsGenerating(false)}
                        className="flex items-center gap-2 bg-error text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-600 transition-all shadow-lg shadow-error/20"
                      >
                        <X size={18} />
                        Parar Geração
                      </button>
                    ) : (
                      <button 
                        onClick={simulateGeneration}
                        className="flex items-center gap-2 bg-brand-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-secondary transition-all shadow-lg shadow-brand-primary/20"
                      >
                        <Play size={18} />
                        Gerar Selecionadas
                      </button>
                    )}
                    <button 
                      onClick={() => setPhase('evaluation')}
                      className="flex items-center gap-2 bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-200 transition-all"
                    >
                      Avaliar Resultados
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>

                {isGenerating && (
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                      <span>Progresso Geral</span>
                      <span>{Math.round((sections.filter(s => s.status === 'completed').length / selectedSections.length) * 100)}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-brand-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${(sections.filter(s => s.status === 'completed').length / selectedSections.length) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Sections List */}
              <div className="space-y-8">
                {sections.map((section) => (
                  <div 
                    key={section.id} 
                    className={cn(
                      "bg-white rounded-[2rem] border transition-all duration-500 overflow-hidden",
                      section.status === 'generating' ? "border-brand-primary ring-4 ring-brand-primary/5 shadow-xl" : 
                      section.status === 'completed' ? "border-slate-200 shadow-sm" : 
                      section.status === 'discarded' ? "opacity-50 grayscale border-slate-200" : "border-slate-200"
                    )}
                  >
                    {/* Section Header */}
                    <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox" 
                            checked={selectedSections.includes(section.id)}
                            onChange={() => toggleSectionSelection(section.id)}
                            className="rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                          />
                          <span className="text-2xl font-black text-slate-200">0{section.number}</span>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-800">{section.title}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className={cn(
                              "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md",
                              section.status === 'completed' ? "bg-success/10 text-success" :
                              section.status === 'generating' ? "bg-brand-primary/10 text-brand-primary animate-pulse" :
                              section.status === 'error' ? "bg-error/10 text-error" : "bg-slate-100 text-slate-400"
                            )}>
                              {section.status === 'completed' ? 'Concluída' : 
                               section.status === 'generating' ? 'Gerando...' : 
                               section.status === 'discarded' ? 'Descartada' : 'Pendente'}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                              <Loader2 size={10} className={section.status === 'generating' ? "animate-spin" : "hidden"} />
                              {section.provider} • {section.model}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {section.status === 'discarded' ? (
                          <button 
                            onClick={() => restoreSection(section.id)}
                            className="flex items-center gap-2 text-xs font-bold text-brand-primary hover:bg-brand-primary/5 px-4 py-2 rounded-xl transition-all"
                          >
                            Restaurar Seção
                          </button>
                        ) : (
                          <>
                            <button className="p-2 text-slate-400 hover:text-brand-primary hover:bg-slate-100 rounded-xl transition-all">
                              <Edit3 size={18} />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-brand-primary hover:bg-slate-100 rounded-xl transition-all">
                              <RefreshCw size={18} />
                            </button>
                            <button 
                              onClick={() => discardSection(section.id)}
                              className="p-2 text-slate-400 hover:text-error hover:bg-error/5 rounded-xl transition-all"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Section Content */}
                    <div className="p-8">
                      {section.status === 'pending' && !section.isManual && (
                        <div className="py-12 flex flex-col items-center justify-center text-slate-300 gap-4">
                          <Play size={48} strokeWidth={1} />
                          <p className="font-medium">Aguardando início da geração</p>
                        </div>
                      )}

                      {section.isManual ? (
                        <div className="space-y-4">
                          <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Conteúdo Manual</label>
                          <textarea 
                            value={section.content}
                            onChange={(e) => updateSectionContent(section.id, e.target.value)}
                            className="w-full min-h-[150px] p-6 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-slate-700"
                          />
                        </div>
                      ) : (
                        <div className="relative">
                          {section.status === 'generating' && (
                            <div className="absolute top-0 right-0 flex items-center gap-2 text-xs font-bold text-brand-primary">
                              <Loader2 size={14} className="animate-spin" />
                              STREAMING...
                            </div>
                          )}
                          <div className="markdown-body min-h-[100px]">
                            <Markdown>{section.content || '_O conteúdo gerado aparecerá aqui..._'}</Markdown>
                          </div>
                        </div>
                      )}

                      {/* Agent Evaluation */}
                      {section.evaluation && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-8 bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden"
                        >
                          <div className="flex flex-col md:flex-row">
                            <div className={cn(
                              "md:w-48 p-6 flex flex-col items-center justify-center text-white",
                              section.evaluation.score >= 80 ? "bg-success" : 
                              section.evaluation.score >= 60 ? "bg-warning" : "bg-error"
                            )}>
                              <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Score IA</span>
                              <span className="text-4xl font-black">{section.evaluation.score}</span>
                              <span className="text-xs font-medium opacity-80">/ 100</span>
                            </div>
                            <div className="flex-1 p-6">
                              <h4 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                                <AlertCircle size={16} className="text-brand-primary" />
                                Sugestões do Validador
                              </h4>
                              <ul className="space-y-2">
                                {section.evaluation.suggestions.map((sug, i) => (
                                  <li key={i} className="text-sm text-slate-600 flex gap-2">
                                    <div className="w-1 h-1 rounded-full bg-slate-300 mt-2 shrink-0" />
                                    {sug}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'evaluation' && (
            <motion.div 
              key="evaluation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-8"
            >
              {/* Sidebar Navigation */}
              <div className="lg:col-span-1 space-y-4">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center justify-between">
                    Seções
                    <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">
                      {sections.filter(s => s.approvalStatus !== 'pending').length}/{sections.length}
                    </span>
                  </h3>
                  <div className="space-y-2">
                    {sections.map(s => (
                      <button 
                        key={s.id}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-between group",
                          s.approvalStatus === 'approved' ? "bg-success/5 text-success border border-success/10" :
                          s.approvalStatus === 'rejected' ? "bg-error/5 text-error border border-error/10" :
                          "bg-slate-50 text-slate-600 border border-transparent hover:border-slate-200"
                        )}
                      >
                        <span className="truncate">{s.number}. {s.title}</span>
                        {s.approvalStatus === 'approved' && <Check size={14} />}
                        {s.approvalStatus === 'rejected' && <X size={14} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Main Evaluation Area */}
              <div className="lg:col-span-3 space-y-8">
                {sections.filter(s => s.status !== 'discarded').map(section => (
                  <div key={section.id} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                      <div>
                        <h3 className="text-xl font-bold text-slate-800">{section.number}. {section.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">{section.provider} • {section.model}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 mr-4">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button 
                              key={star}
                              onClick={() => setRating(section.id, star)}
                              className={cn(
                                "p-1 transition-all",
                                (section.rating || 0) >= star ? "text-warning" : "text-slate-200 hover:text-warning/50"
                              )}
                            >
                              <Star size={18} fill={(section.rating || 0) >= star ? "currentColor" : "none"} />
                            </button>
                          ))}
                        </div>
                        <button 
                          onClick={() => setApproval(section.id, 'rejected')}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
                            section.approvalStatus === 'rejected' ? "bg-error text-white" : "text-error hover:bg-error/5"
                          )}
                        >
                          <X size={16} />
                          Rejeitar
                        </button>
                        <button 
                          onClick={() => setApproval(section.id, 'approved')}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
                            section.approvalStatus === 'approved' ? "bg-success text-white" : "text-success hover:bg-success/5"
                          )}
                        >
                          <Check size={16} />
                          Aprovar
                        </button>
                      </div>
                    </div>

                    <div className="p-8">
                      <div className="markdown-body">
                        <Markdown>{section.content}</Markdown>
                      </div>

                      {section.evaluation && (
                        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
                          <div className={cn(
                            "p-6 rounded-3xl flex flex-col items-center justify-center text-white",
                            section.evaluation.score >= 80 ? "bg-success" : 
                            section.evaluation.score >= 60 ? "bg-warning" : "bg-error"
                          )}>
                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Score IA</span>
                            <span className="text-4xl font-black">{section.evaluation.score}</span>
                          </div>
                          <div className="md:col-span-3 bg-slate-50 rounded-3xl p-6 border border-slate-100">
                            <h4 className="font-bold text-slate-800 mb-3">Sugestões de Melhoria</h4>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                              {section.evaluation.suggestions.map((sug, i) => (
                                <li key={i} className="text-sm text-slate-600 flex gap-2">
                                  <div className="w-1 h-1 rounded-full bg-slate-300 mt-2 shrink-0" />
                                  {sug}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'analysis' && (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Dashboard Resumo */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Score Médio</p>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-black text-brand-primary">78</span>
                    <span className="text-slate-400 font-bold mb-1">/ 100</span>
                  </div>
                  <div className="mt-4 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-primary w-[78%]" />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Status Seções</p>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-black text-success">{sections.filter(s => s.approvalStatus === 'approved').length}</p>
                      <p className="text-[10px] font-bold text-slate-400">APROVADAS</p>
                    </div>
                    <div className="w-px h-8 bg-slate-100" />
                    <div className="text-center">
                      <p className="text-2xl font-black text-warning">{sections.filter(s => s.approvalStatus === 'pending').length}</p>
                      <p className="text-[10px] font-bold text-slate-400">PENDENTES</p>
                    </div>
                    <div className="w-px h-8 bg-slate-100" />
                    <div className="text-center">
                      <p className="text-2xl font-black text-error">{sections.filter(s => s.approvalStatus === 'rejected').length}</p>
                      <p className="text-[10px] font-bold text-slate-400">REJEITADAS</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Consumo de Tokens</p>
                  <div className="flex items-end gap-1">
                    <span className="text-2xl font-black text-slate-800">12.4k</span>
                    <span className="text-slate-400 text-xs font-bold mb-1">TOTAL</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Custo estimado: R$ 0,42</p>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Tempo Total</p>
                  <div className="flex items-end gap-1">
                    <span className="text-2xl font-black text-slate-800">04:12</span>
                    <span className="text-slate-400 text-xs font-bold mb-1">MINUTOS</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Média: 35s / seção</p>
                </div>
              </div>

              {/* Filters & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1">
                  <button className="px-4 py-2 text-xs font-bold bg-brand-primary text-white rounded-lg">Todas</button>
                  <button className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg">Aprovadas</button>
                  <button className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg">Pendentes</button>
                </div>
                <div className="flex items-center gap-3">
                  <button className="flex items-center gap-2 text-sm font-bold text-success hover:bg-success/5 px-4 py-2 rounded-xl transition-all">
                    <Check size={16} />
                    Aprovar todas pendentes
                  </button>
                  <button className="flex items-center gap-2 text-sm font-bold text-brand-primary hover:bg-brand-primary/5 px-4 py-2 rounded-xl transition-all">
                    <RefreshCw size={16} />
                    Regenerar rejeitadas
                  </button>
                </div>
              </div>

              {/* Compact List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sections.map(section => (
                  <div key={section.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg",
                          section.approvalStatus === 'approved' ? "bg-success/10 text-success" :
                          section.approvalStatus === 'rejected' ? "bg-error/10 text-error" : "bg-slate-100 text-slate-400"
                        )}>
                          {section.number}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 truncate max-w-[150px]">{section.title}</h4>
                          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{section.provider}</p>
                        </div>
                      </div>
                      <div className={cn(
                        "text-lg font-black",
                        (section.evaluation?.score || 0) >= 80 ? "text-success" : 
                        (section.evaluation?.score || 0) >= 60 ? "text-warning" : "text-error"
                      )}>
                        {section.evaluation?.score || '--'}
                      </div>
                    </div>
                    
                    <p className="text-xs text-slate-500 line-clamp-2 mb-6 italic">
                      {section.evaluation?.suggestions[0] || 'Nenhuma sugestão pendente.'}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      <div className="flex items-center gap-1">
                        <button className="p-2 text-slate-400 hover:text-success hover:bg-success/5 rounded-lg transition-all"><Check size={14} /></button>
                        <button className="p-2 text-slate-400 hover:text-error hover:bg-error/5 rounded-lg transition-all"><X size={14} /></button>
                        <button className="p-2 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/5 rounded-lg transition-all"><Edit3 size={14} /></button>
                      </div>
                      <button className="text-[10px] font-bold text-brand-primary uppercase tracking-widest hover:underline">Ver Detalhes</button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'result' && (
            <motion.div 
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-8"
            >
              {/* Sidebar Index */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm sticky top-20">
                  <h3 className="font-bold text-slate-800 mb-4">Índice do Documento</h3>
                  <div className="space-y-1">
                    {sections.filter(s => s.approvalStatus === 'approved' && s.status !== 'discarded').map(s => (
                      <a 
                        key={s.id} 
                        href={`#section-${s.id}`}
                        className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-brand-primary transition-all"
                      >
                        {s.number}. {s.title}
                      </a>
                    ))}
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ações de Exportação</p>
                    <button className="w-full flex items-center justify-between bg-slate-900 text-white px-4 py-3 rounded-xl font-bold text-sm hover:bg-black transition-all">
                      Baixar PDF
                      <Download size={16} />
                    </button>
                    <button className="w-full flex items-center justify-between bg-white border border-slate-200 text-slate-700 px-4 py-3 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all">
                      Baixar DOCX
                      <Download size={16} />
                    </button>
                    <button className="w-full flex items-center justify-between bg-white border border-slate-200 text-slate-700 px-4 py-3 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all">
                      Baixar ODT
                      <Download size={16} />
                    </button>
                    <button className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-brand-primary transition-all text-xs font-bold uppercase tracking-widest pt-2">
                      <Copy size={14} />
                      Copiar Tudo
                    </button>
                  </div>
                </div>
              </div>

              {/* Document Preview */}
              <div className="lg:col-span-3">
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl min-h-[1000px] p-16 max-w-[900px] mx-auto">
                  <div className="text-center mb-16">
                    <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Estudo Técnico Preliminar</h1>
                    <p className="text-slate-400 mt-2 font-medium">Documento gerado via BravoGov Assistente Inteligente</p>
                    <div className="w-24 h-1 bg-brand-primary mx-auto mt-6 rounded-full" />
                  </div>

                  <div className="space-y-12">
                    {sections.filter(s => s.approvalStatus === 'approved' && s.status !== 'discarded').map(section => (
                      <div key={section.id} id={`section-${section.id}`} className="scroll-mt-24">
                        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-4">
                          <span className="text-brand-primary opacity-30">0{section.number}</span>
                          {section.title}
                        </h2>
                        <div className="markdown-body text-slate-700 leading-relaxed">
                          <Markdown>{section.content}</Markdown>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-24 pt-12 border-t border-slate-100 text-center text-slate-400 text-xs">
                    <p>© 2024 BravoGov - Gestão Pública Inteligente</p>
                    <p className="mt-1">Data de Emissão: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">Histórico da Sessão</h1>
                  <p className="text-slate-500 mt-1">Versões geradas e salvas durante este projeto.</p>
                </div>
              </div>

              <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Versão</th>
                      <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data / Hora</th>
                      <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Score Médio</th>
                      <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Seções</th>
                      <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Providers</th>
                      <th className="px-8 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MOCK_VERSIONS.map(v => (
                      <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-6">
                          <span className="font-bold text-slate-700">#{v.id.toUpperCase()}</span>
                        </td>
                        <td className="px-8 py-6">
                          <p className="text-sm text-slate-600">{v.timestamp}</p>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "text-sm font-black",
                              v.avgScore >= 80 ? "text-success" : "text-warning"
                            )}>{v.avgScore}</span>
                            <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                              <div className={cn(
                                "h-full",
                                v.avgScore >= 80 ? "bg-success" : "bg-warning"
                              )} style={{ width: `${v.avgScore}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">{v.sectionsCount} Seções</span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex -space-x-2">
                            {v.providers.map((p, i) => (
                              <div key={i} className="w-8 h-8 rounded-full bg-white border-2 border-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 shadow-sm" title={p}>
                                {p[0]}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <button 
                            onClick={() => setPhase('evaluation')}
                            className="text-brand-primary font-bold text-sm hover:underline"
                          >
                            Carregar Versão
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 px-8">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between text-slate-400 text-xs">
          <p>© 2024 BravoGov - Sistema de Gestão Pública Inteligente</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-brand-primary transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-brand-primary transition-colors">Privacidade</a>
            <a href="#" className="hover:text-brand-primary transition-colors">Suporte Técnico</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
