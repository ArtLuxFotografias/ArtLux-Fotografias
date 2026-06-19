import React, { useState, useEffect } from "react";
import { 
  ProjectCard, ProjectStage, TeamMember, Event, TimelineHistory 
} from "../types";
import { 
  Layers, ChevronLeft, ChevronRight, Folder, RefreshCw, CheckCircle, 
  ExternalLink, HardDrive, Edit2, Play, CheckSquare, 
  Send, Database, ArrowRight, User, AlertCircle, Calendar, Clock, Edit3, Settings2, FileText, Check, ShieldAlert
} from "lucide-react";

interface ProducaoKanbanProps {
  projects: ProjectCard[];
  users: TeamMember[];
  onUpdateProject: (id: string, update: Partial<ProjectCard>) => void;
  onSimulateSelpicsCreate: (id: string) => Promise<any>;
  onSimulateSelpicsComplete: (id: string) => Promise<any>;
  onSimulateFolderOrganize: (eventId: string) => Promise<any>;
  userRole: string;
  events?: Event[];
  onRecalculateTimeline?: (id: string, body?: any) => Promise<any>;
}

export default function ProducaoKanban({
  projects,
  users,
  onUpdateProject,
  onSimulateSelpicsCreate,
  onSimulateSelpicsComplete,
  onSimulateFolderOrganize,
  userRole,
  events = [],
  onRecalculateTimeline
}: ProducaoKanbanProps) {
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  // Timeline override & audit state
  const [targetEventId, setTargetEventId] = useState<string | null>(null);
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);
  const [timelineHistoryList, setTimelineHistoryList] = useState<TimelineHistory[]>([]);
  const [recalculating, setRecalculating] = useState(false);

  // Form states
  const [prazoSelecaoDias, setPrazoSelecaoDias] = useState<number>(4);
  const [prazoEdicaoDias, setPrazoEdicaoDias] = useState<number>(20);
  const [prazoEntregaDias, setPrazoEntregaDias] = useState<number>(3);

  const [selectionDateOverride, setSelectionDateOverride] = useState<string>("");
  const [editingDateOverride, setEditingDateOverride] = useState<string>("");
  const [deliveryDateOverride, setDeliveryDateOverride] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  const openTimelineModal = (eventId: string) => {
    const ev = events.find(e => e.id === eventId);
    if (ev) {
      setTargetEventId(eventId);
      setPrazoSelecaoDias(ev.workflowSettings?.prazoSelecaoDias || 4);
      setPrazoEdicaoDias(ev.workflowSettings?.prazoEdicaoDias || 20);
      setPrazoEntregaDias(ev.workflowSettings?.prazoEntregaDias || 3);
      
      setSelectionDateOverride(ev.timelineOverrides?.selectionDateOverride || "");
      setEditingDateOverride(ev.timelineOverrides?.editingDateOverride || "");
      setDeliveryDateOverride(ev.timelineOverrides?.deliveryDateOverride || "");
      setNotes(ev.timelineOverrides?.notes || "");
      setReason("");
      setIsTimelineModalOpen(true);
    }
  };

  // Fetch history list when event id changes
  useEffect(() => {
    if (targetEventId) {
      fetch(`/api/events/${targetEventId}/timeline-history`)
        .then(res => res.json())
        .then(data => setTimelineHistoryList(data))
        .catch(err => console.error(err));
    }
  }, [targetEventId]);

  // Kanban Columns
  const stages: ProjectStage[] = [
    "Evento realizado",
    "Backup realizado",
    "Seleção enviada",
    "Seleção recebida",
    "Edição iniciada",
    "Edição concluída",
    "Exportação",
    "Entrega realizada"
  ];

  const handleMoveStage = (card: ProjectCard, direction: "prev" | "next") => {
    const currentIndex = stages.indexOf(card.stage);
    if (direction === "prev" && currentIndex > 0) {
      onUpdateProject(card.id, { stage: stages[currentIndex - 1] });
    } else if (direction === "next" && currentIndex < stages.length - 1) {
      onUpdateProject(card.id, { stage: stages[currentIndex + 1] });
    }
  };

  const handleOrganizeDrive = async (card: ProjectCard) => {
    setLoadingMap(prev => ({ ...prev, ["drive-" + card.id]: true }));
    try {
      await onSimulateFolderOrganize(card.eventId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMap(prev => ({ ...prev, ["drive-" + card.id]: false }));
    }
  };

  const handleCreateSelpics = async (card: ProjectCard) => {
    setLoadingMap(prev => ({ ...prev, ["selpics-" + card.id]: true }));
    try {
      await onSimulateSelpicsCreate(card.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMap(prev => ({ ...prev, ["selpics-" + card.id]: false }));
    }
  };

  const handleCompleteSelpics = async (card: ProjectCard) => {
    setLoadingMap(prev => ({ ...prev, ["sel-done-" + card.id]: true }));
    try {
      await onSimulateSelpicsComplete(card.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMap(prev => ({ ...prev, ["sel-done-" + card.id]: false }));
    }
  };

  // Assign editor
  const handleAssignEditor = (cardId: string, editorId: string) => {
    onUpdateProject(cardId, { editorId });
  };

  const handleRecalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEventId || !onRecalculateTimeline) return;
    setRecalculating(true);

    const body = {
      workflowSettings: {
        prazoSelecaoDias: Number(prazoSelecaoDias),
        prazoEdicaoDias: Number(prazoEdicaoDias),
        prazoEntregaDias: Number(prazoEntregaDias)
      },
      timelineOverrides: {
        selectionDateOverride: selectionDateOverride || undefined,
        editingDateOverride: editingDateOverride || undefined,
        deliveryDateOverride: deliveryDateOverride || undefined,
        notes: notes || undefined
      },
      reason: reason || "Ajuste manual de datas"
    };

    try {
      const res = await onRecalculateTimeline(targetEventId, body);
      if (res && !res.error) {
        const resHist = await fetch(`/api/events/${targetEventId}/timeline-history`);
        const updatedHist = await resHist.json();
        setTimelineHistoryList(updatedHist);
        setReason("");
        alert("Cronograma recalculado e salvo com sucesso!");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao atualizar cronograma.");
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Layers className="w-6 h-6 text-indigo-600" />
          Gestão de Produção (Kanban)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Acompanhe o pós-fluxo de edição, backup duplicado, seleção do cliente via Selpics e exportação em alta-resolução.
        </p>
      </div>

      {/* Quick explanation banner */}
      <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 p-4 rounded-xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs">
          <AlertCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <p className="text-indigo-900 dark:text-indigo-200 leading-relaxed max-w-4xl">
            <strong>Automações Operacionais:</strong> Mudar o estágio dos cartões atualiza automaticamente as tarefas da agenda. Ao simular a finalização de uma galeria Selpics, o cliente escolhe as fotos e o cartão salta para <strong>Seleção recebida</strong> instantaneamente!
          </p>
        </div>
      </div>

      {/* Scroller for columns */}
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x select-none min-h-[500px]">
        {stages.map((stage) => {
          const cardsInStage = projects.filter(p => p.stage === stage);

          return (
            <div 
              key={stage} 
              className="w-72 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/65 dark:border-slate-800 shrink-0 flex flex-col snap-center max-h-[520px] overflow-y-auto"
            >
              {/* Column Header */}
              <div className="flex justify-between items-center mb-3">
                <span className="font-bold text-xs text-slate-700 dark:text-slate-200 font-sans tracking-wide truncate max-w-[80%]">
                  {stage}
                </span>
                <span className="bg-slate-200 dark:bg-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300">
                  {cardsInStage.length}
                </span>
              </div>

              {/* Cards wrapper */}
              <div className="space-y-3 flex-1 overflow-y-auto">
                {cardsInStage.map((card) => {
                  return (
                    <div 
                      key={card.id} 
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 space-y-3 shadow-xs hover:border-slate-300 dark:hover:border-slate-600 transition-all text-xs"
                    >
                      {/* Card basic metadata */}
                      <div className="space-y-1">
                        <span className="bg-indigo-50 dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 text-[9px] uppercase tracking-wide font-mono px-2 py-0.5 rounded-sm inline-block">
                          {card.eventType}
                        </span>
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-tight line-clamp-1">{card.eventTitle}</h4>
                        <p className="text-[10px] text-slate-500 font-medium">Cliente: {card.clientName}</p>
                      </div>

                      {/* Drive Section */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Google Drive</span>
                          {card.googleDriveLink ? (
                            <a 
                              href={card.googleDriveLink} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-0.5"
                            >
                              Abrir <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ) : (
                            <span className="text-[9px] text-rose-500">Pendente</span>
                          )}
                        </div>

                        {!card.googleDriveLink && (
                          <button
                            onClick={() => handleOrganizeDrive(card)}
                            disabled={loadingMap["drive-" + card.id]}
                            className="w-full border dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 py-1 rounded-sm text-[10px] font-semibold flex justify-center items-center gap-1.5 transition"
                          >
                            {loadingMap["drive-" + card.id] ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Folder className="w-3 h-3 text-amber-500" />
                            )}
                            Criar Pasta Organizada IA
                          </button>
                        )}
                      </div>

                      {/* Selpics Section */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Selpics</span>
                          <span className={`text-[9px] font-bold px-1 py-0.2 rounded-sm ${
                            card.selpicsStatus === "Finalizado" ? "bg-emerald-50 text-emerald-700" :
                            card.selpicsStatus === "Em andamento" ? "bg-amber-50 text-amber-700" :
                            "bg-slate-100 text-slate-600"
                          }`}>
                            {card.selpicsStatus || "Não iniciado"}
                          </span>
                        </div>

                        {card.selpicsStatus === "Não iniciado" && (
                          <button
                            onClick={() => handleCreateSelpics(card)}
                            disabled={loadingMap["selpics-" + card.id]}
                            className="w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white py-1 rounded-sm text-[10px] font-semibold flex justify-center items-center gap-1 hover:bg-slate-200"
                          >
                            {loadingMap["selpics-" + card.id] ? (
                              <RefreshCw className="w-3 h-3 animate-spin"/>
                            ) : (
                              <Send className="w-3 h-3" />
                            )}
                            Criar Seleção Selpics
                          </button>
                        )}

                        {card.selpicsStatus === "Em andamento" && (
                          <div className="space-y-1">
                            <button
                              onClick={() => handleCompleteSelpics(card)}
                              disabled={loadingMap["sel-done-" + card.id]}
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-1 rounded-sm text-[10px] font-semibold flex justify-center items-center gap-1"
                            >
                              {loadingMap["sel-done-" + card.id] ? (
                                <RefreshCw className="w-3 h-3 animate-spin" />
                              ) : (
                                <CheckCircle className="w-3 h-3" />
                              )}
                              Simular Cliente Escolhendo Fotos
                            </button>
                          </div>
                        )}

                        {card.selpicsStatus === "Finalizado" && (
                          <p className="text-[10px] text-slate-500 font-mono italic">
                            Selecionadas: <strong>{card.selpicsSelectedCount} fotos</strong>
                          </p>
                        )}
                      </div>

                      {/* Editor assignment */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-1">
                        <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Editor Técnico</label>
                        <select
                          value={card.editorId || ""}
                          onChange={(e) => handleAssignEditor(card.id, e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border p-1 rounded-sm text-[10px] text-slate-600 dark:text-slate-300"
                        >
                          <option value="">Não atribuído</option>
                          {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                          ))}
                        </select>
                      </div>

                      {/* Timeline & Overrides button */}
                      <div className="pt-1.5 pb-0.5">
                        <button
                          onClick={() => openTimelineModal(card.eventId)}
                          className="w-full border border-indigo-200 dark:border-indigo-900 hover:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/50 py-1.5 rounded-sm text-[10px] font-semibold flex justify-center items-center gap-1 transition-all"
                        >
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                          Ajustar Cronograma & Auditoria
                        </button>
                      </div>

                      {/* Direction Shift Controls */}
                      <div className="flex gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-700 justify-between">
                        <button
                          onClick={() => handleMoveStage(card, "prev")}
                          disabled={stages.indexOf(card.stage) === 0}
                          className="flex-1 border text-center p-1 rounded-sm text-slate-500 hover:text-indigo-600 disabled:opacity-20 hover:bg-slate-50 text-[10px]"
                        >
                          Voltar
                        </button>
                        <button
                          onClick={() => handleMoveStage(card, "next")}
                          disabled={stages.indexOf(card.stage) === stages.length - 1}
                          className="flex-1 bg-indigo-600 text-white text-center p-1 rounded-sm font-semibold hover:bg-indigo-700 disabled:opacity-20 text-[10px] flex items-center justify-center gap-0.5"
                        >
                          Avançar <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                    </div>
                  );
                })}

                {cardsInStage.length === 0 && (
                  <p className="text-center text-[11px] text-slate-400 italic py-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-lg">Vazio</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Target Event Timeline Management Modal */}
      {isTimelineModalOpen && targetEventId && (() => {
        const currentEvent = events.find(e => e.id === targetEventId);
        const permitePersonalizacao = currentEvent?.workflowSettings?.permitePersonalizacaoPrazo ?? false;
        
        return (
          <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto text-xs">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl leading-relaxed shadow-2xl max-w-4xl w-full flex flex-col max-h-[90vh] overflow-hidden">
              
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">Ajuste de Cronograma & Auditoria</h3>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="text-[11px] text-slate-500">
                        Evento: {currentEvent?.title || "Não encontrado"}
                      </span>
                      {currentEvent?.workflowSettings && (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          permitePersonalizacao 
                            ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-150 dark:border-emerald-900"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-250 dark:border-slate-700"
                        }`}>
                          <span>Plano: {currentEvent.workflowSettings.nome || "Não especificado"}</span>
                          <span>•</span>
                          <span>{permitePersonalizacao ? "Permite personalização de prazos" : "Prazos padrões rígidos"}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setIsTimelineModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full w-8 h-8 flex items-center justify-center transition"
                >
                  &times;
                </button>
              </div>

              {/* Scrollable content */}
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                
                {/* Warning notice if customization is not permitted but custom settings are attempted */}
                {!permitePersonalizacao && (
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 rounded-lg flex gap-2.5 items-start">
                    <ShieldAlert className="w-5 h-5 text-amber-650 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[11px] uppercase tracking-wide">Atenção: Plano Rígido</p>
                      <p className="text-[10.5px] mt-0.5 select-all leading-normal">
                        O plano contratado para este evento ({currentEvent?.workflowSettings?.nome || "Sem Nome"}) possui prazos padrões regulamentados. A alteração de prazos é permitida opcionalmente no sistema para acomodar exceções, mas recomenda-se cautela pois este plano não contempla customizações flexíveis por padrão.
                      </p>
                    </div>
                  </div>
                )}
                
                <form onSubmit={handleRecalculate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Workflow settings (Presets of days) */}
                <div className="bg-slate-50/70 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/80 rounded-lg p-4 space-y-4">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-slate-200/50 dark:border-slate-800">
                    <Settings2 className="w-4 h-4 text-indigo-500" />
                    <h4 className="font-bold text-slate-700 dark:text-slate-300">Configuração de Fluxo (Prazos Padrão)</h4>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Prazo Padrão Seleção (Dias)</label>
                      <input 
                        type="number" 
                        value={prazoSelecaoDias}
                        onChange={(e) => setPrazoSelecaoDias(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-sm p-1.5 text-xs text-slate-800 dark:text-slate-100"
                        min="1"
                        required
                      />
                      <span className="text-[10px] text-slate-400">Dias padrão após o evento para o cliente enviar a seleção.</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Prazo Padrão Edição (Dias)</label>
                      <input 
                        type="number" 
                        value={prazoEdicaoDias}
                        onChange={(e) => setPrazoEdicaoDias(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-sm p-1.5 text-xs text-slate-800 dark:text-slate-100"
                        min="1"
                        required
                      />
                      <span className="text-[10px] text-slate-400">Dias para o fotógrafo editar as fotos selecionadas.</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Prazo Padrão Entrega (Dias)</label>
                      <input 
                        type="number" 
                        value={prazoEntregaDias}
                        onChange={(e) => setPrazoEntregaDias(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-sm p-1.5 text-xs text-slate-800 dark:text-slate-100"
                        min="1"
                        required
                      />
                      <span className="text-[10px] text-slate-400">Dias para diagramação e entrega final.</span>
                    </div>
                  </div>
                </div>

                {/* Overrides block */}
                <div className="bg-slate-50/70 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/80 rounded-lg p-4 space-y-4">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-slate-200/50 dark:border-slate-800">
                    <Edit3 className="w-4 h-4 text-indigo-500" />
                    <h4 className="font-bold text-slate-700 dark:text-slate-300">Ajustar Datas Manuais (Overrides)</h4>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Substituir Data Prazo de Seleção</label>
                      <input 
                        type="date" 
                        value={selectionDateOverride}
                        onChange={(e) => setSelectionDateOverride(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-sm p-1.5 text-xs text-slate-800 dark:text-slate-100"
                      />
                      <span className="text-[10px] text-slate-400">Força uma data limite específica para a seleção de fotos.</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Substituir Data Edição / Layout</label>
                      <input 
                        type="date" 
                        value={editingDateOverride}
                        onChange={(e) => setEditingDateOverride(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-sm p-1.5 text-xs text-slate-800 dark:text-slate-100"
                      />
                      <span className="text-[10px] text-slate-400">Força uma data limite específica para a finalização da edição.</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Substituir Data Entrega Final</label>
                      <input 
                        type="date" 
                        value={deliveryDateOverride}
                        onChange={(e) => setDeliveryDateOverride(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-sm p-1.5 text-xs text-slate-800 dark:text-slate-100"
                      />
                      <span className="text-[10px] text-slate-400">Força uma data limite específica da entrega do álbum/mídia.</span>
                    </div>
                  </div>
                </div>

                {/* Notes and Mandatory Reason */}
                <div className="md:col-span-2 bg-indigo-50/25 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/40 rounded-lg p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-indigo-700 dark:text-indigo-400 mb-1 uppercase">Notas / Observações do Cronograma</label>
                      <textarea 
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={2}
                        placeholder="Ex: Cliente solicitou alteração devido a viagem de férias."
                        className="w-full bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-sm p-2 text-xs text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[11px] font-bold text-indigo-700 dark:text-indigo-400 mb-1 uppercase flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                        Motivo da Alteração (Fins de Auditoria)
                      </label>
                      <textarea 
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={2}
                        placeholder="Informe obrigatoriamente por que está alterando os prazos..."
                        required
                        className="w-full bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900 focus:border-rose-400 dark:focus:border-rose-500 rounded-sm p-2 text-xs text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={recalculating}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-bold py-2 px-5 rounded-sm shadow-xs transition flex items-center gap-1.5 animate-pulse"
                    >
                      {recalculating ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Recalculando...
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" /> Salvar & Recalcular Cronograma
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </form>

              {/* History Timeline Logs list */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <FileText className="w-4 h-4 text-emerald-500" />
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Registro de Auditoria de Alterações</h4>
                </div>
                
                {timelineHistoryList.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px] py-4 bg-slate-50/50 dark:bg-slate-900/50 text-center rounded-lg border border-dashed border-slate-200 dark:border-slate-800">
                    Nenhuma alteração registrada ainda para a linha do tempo desse projeto.
                  </p>
                ) : (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-950">
                    <div className="overflow-x-auto max-h-[220px]">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-100 dark:border-slate-800">
                            <th className="px-4 py-2">Fase/Etapa</th>
                            <th className="px-4 py-2">Data Anterior</th>
                            <th className="px-4 py-2">Nova Data</th>
                            <th className="px-4 py-2">Motivo / Justificativa</th>
                            <th className="px-4 py-2">Alterado Em</th>
                            <th className="px-4 py-2">Autor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                          {timelineHistoryList.map(h => (
                            <tr key={h.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                              <td className="px-4 py-2.5 font-bold text-slate-700 dark:text-slate-300">{h.step}</td>
                              <td className="px-4 py-2.5 text-rose-600 dark:text-rose-400 line-through">{h.oldDate}</td>
                              <td className="px-4 py-2.5 text-emerald-600 dark:text-emerald-400 font-bold">{h.newDate}</td>
                              <td className="px-4 py-2.5 max-w-xs text-slate-600 dark:text-slate-400 truncate" title={h.reason}>{h.reason || "Não informado"}</td>
                              <td className="px-4 py-2.5 text-slate-400 font-mono text-[10px]">{new Date(h.changedAt).toLocaleString("pt-BR")}</td>
                              <td className="px-4 py-2.5 font-medium text-slate-600 dark:text-slate-300">{h.changedBy}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
              <button 
                type="button"
                onClick={() => setIsTimelineModalOpen(false)}
                className="border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-4 py-1.5 rounded-sm transition text-xs"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
        );
      })()}
    </div>
  );
}
