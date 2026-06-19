import React, { useState } from "react";
import { 
  FileText, Plus, Shield, Send, CheckCircle, RefreshCw, Eye, Edit, 
  Trash, ExternalLink, Download, FileSignature, Webhook, Check, X, AlertCircle 
} from "lucide-react";
import { Contract, Event, Client } from "../types";

interface ContratosProps {
  contracts: Contract[];
  events: Event[];
  clients: Client[];
  onAddContract: (contract: Omit<Contract, "id" | "createdAt" | "clientName" | "eventTitle">) => void;
  onEditContract: (id: string, contract: Partial<Contract>) => void;
  onSendToAutentique: (id: string) => Promise<{ success: boolean; status: string; autentiqueId: string }>;
  onSimulateWebhook: (id: string) => Promise<{ success: boolean; status: string; signedAt: string }>;
  userRole: string;
}

export default function Contratos({
  contracts,
  events,
  clients,
  onAddContract,
  onEditContract,
  onSendToAutentique,
  onSimulateWebhook,
  userRole
}: ContratosProps) {
  const [selectedContract, setSelectedContract] = useState<Contract | null>(contracts[0] || null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // Create state
  const [cEventId, setCEventId] = useState("");
  const [cClientId, setCClientId] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cContent, setCContent] = useState("");

  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  const handleLaunchContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cClientId || !cTitle) return;

    onAddContract({
      eventId: cEventId,
      clientId: cClientId,
      title: cTitle,
      content: cContent || "Contrato Padrão de Fotografia",
      status: "Rascunho"
    });

    setCTitle("");
    setCContent("");
    setIsAddOpen(false);
  };

  const handleSendAutentique = async (id: string) => {
    setLoadingMap(prev => ({ ...prev, [id]: true }));
    try {
      const res = await onSendToAutentique(id);
      if (res.success && selectedContract?.id === id) {
        setSelectedContract(prev => prev ? { ...prev, status: "Enviado" as any, autentiqueId: res.autentiqueId } : null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMap(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleTriggerWebhook = async (id: string) => {
    setLoadingMap(prev => ({ ...prev, ["web-" + id]: true }));
    try {
      const res = await onSimulateWebhook(id);
      if (res.success && selectedContract?.id === id) {
        setSelectedContract(prev => prev ? { ...prev, status: "Assinado" as any, signedAt: res.signedAt } : null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMap(prev => ({ ...prev, ["web-" + id]: false }));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSignature className="w-6 h-6 text-indigo-600" />
            Central de Contratos (Autentique)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Crie cláusulas contratuais robustas, despache para assinaturas eletrônicas via Autentique API e controle as confirmações via Webhooks.
          </p>
        </div>

        <button
          onClick={() => {
            if (clients.length === 0) {
              alert("Por favor, crie um cliente primeiro no CRM.");
              return;
            }
            setCClientId(clients[0].id);
            setCEventId(events[0]?.id || "");
            setIsAddOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-medium transition-colors shadow-sm self-start"
        >
          <Plus className="w-4 h-4" />
          Gerar Contrato
        </button>
      </div>

      {/* Grid Container split left list and right visual detailed document */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Contracts list */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Meus Documentos de Venda</h3>
          
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {contracts.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedContract(c)}
                className={`w-full text-left p-3 rounded-lg border transition-all space-y-1 block ${
                  selectedContract?.id === c.id
                    ? "bg-indigo-50/70 border-indigo-400 text-slate-900 dark:bg-indigo-950/20"
                    : "border-slate-100 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700"
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-semibold text-sm line-clamp-1 text-slate-800 dark:text-white">{c.title}</h4>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold shrink-0 uppercase tracking-tight ${
                    c.status === "Assinado" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                    c.status === "Enviado" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                    "bg-slate-100 text-slate-600 border border-slate-300"
                  }`}>
                    {c.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Cliente: <span className="font-semibold">{c.clientName}</span></p>
                {c.eventTitle && <p className="text-[10px] text-slate-400 truncate">Evento: {c.eventTitle}</p>}
              </button>
            ))}

            {contracts.length === 0 && (
              <p className="text-center text-xs text-slate-400 italic p-6">Nenhum contrato ativo.</p>
            )}
          </div>
        </div>

        {/* Right Column: Complete Autentique detail viewer */}
        <div className="lg:col-span-2">
          {selectedContract ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs space-y-5">
              
              {/* Header */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b pb-4">
                <div className="space-y-1">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    selectedContract.status === "Assinado" ? "bg-emerald-50 text-emerald-700" :
                    selectedContract.status === "Enviado" ? "bg-blue-50 text-blue-700" :
                    "bg-slate-100 text-slate-600"
                  }`}>
                    Status: {selectedContract.status}
                  </span>
                  
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedContract.title}</h2>
                  <p className="text-xs text-slate-500">
                    Proprietário: {selectedContract.clientName} | Evento: {selectedContract.eventTitle || "Geral/Avulso"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {/* View PDF */}
                  <a
                    href={`/api/contracts/pdf/${selectedContract.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-slate-50 hover:bg-slate-100 border rounded-lg text-slate-600 hover:text-slate-900 flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </a>
                </div>
              </div>

              {/* Autentique Integration Console bar */}
              <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                  <Shield className="w-4 h-4" />
                  <span>Autentique API Integrator Console</span>
                </div>

                {selectedContract.status === "Rascunho" && (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <p className="text-xs text-slate-500 leading-relaxed max-w-[420px]">
                      Este contrato ainda é um Rascunho interno. Envie para o sistema eletrônico da Autentique para coletar assinaturas oficiais via e-mail.
                    </p>
                    <button
                      onClick={() => handleSendAutentique(selectedContract.id)}
                      disabled={loadingMap[selectedContract.id]}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold text-xs px-4 py-2.5 rounded-md flex items-center gap-2 transition"
                    >
                      {loadingMap[selectedContract.id] ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      Enviar para Autentique
                    </button>
                  </div>
                )}

                {selectedContract.status === "Enviado" && (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Aguardando cliente assinar... ID de Rastreamento Autentique:
                        </p>
                        <code className="text-xs font-mono text-purple-600 bg-purple-50 dark:bg-purple-950/20 px-2 py-0.5 rounded-sm block mt-1">
                          {selectedContract.autentiqueId}
                        </code>
                      </div>

                      {/* SIMULE CLIENT WITH WEBHOOK */}
                      <button
                        onClick={() => handleTriggerWebhook(selectedContract.id)}
                        disabled={loadingMap["web-" + selectedContract.id]}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold text-xs px-4 py-2.5 rounded-md flex items-center gap-2 transition-all self-start sm:self-auto"
                      >
                        <Webhook className="w-4 h-4" />
                        {loadingMap["web-" + selectedContract.id] ? (
                          <span>Gatilhando...</span>
                        ) : (
                          <span>Simular webhook de Assinatura</span>
                        )}
                      </button>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-950/20 rounded-md p-3 flex gap-2 border border-amber-200 dark:border-amber-900/50">
                      <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                        <strong>Simulação Didática:</strong> Ao clicar acima, nosso servidor recebe o callback assíncrono exatamente como o webhook real do Autentique faria. O status muda para <strong>Assinado</strong> e o checklist do evento correspondente avança para <strong>"Contrato assinado"</strong> automaticamente!
                      </p>
                    </div>
                  </div>
                )}

                {selectedContract.status === "Assinado" && (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <p className="text-emerald-700 dark:text-emerald-400 font-bold text-xs flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Documento Totalmente Formalizado e Assinado!
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">Assinado em: {new Date(selectedContract.signedAt || "").toLocaleString("pt-BR")}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 bg-slate-100 dark:bg-slate-800 p-2 rounded-md border text-center font-mono select-all">
                      TOKEN SHA256: d826a71e...291f
                    </span>
                  </div>
                )}

              </div>

              {/* Real Terms text display mockup */}
              <div className="border border-slate-100 dark:border-slate-700 rounded-xl p-5 bg-slate-50 dark:bg-slate-900 font-serif text-xs md:text-sm text-slate-800 dark:text-slate-300 leading-relaxed whitespace-pre-wrap max-h-[380px] overflow-y-auto font-sans">
                {selectedContract.content}
              </div>

            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-800 border border-dashed text-center p-12 text-slate-400 rounded-xl">
              <FileSignature className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              Selecione um contrato na listagem lateral ou clique em "Gerar Contrato" para desenhar novas metas juridicas.
            </div>
          )}
        </div>

      </div>

      {/* Model: Add Contract Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-700 space-y-4 shadow-xl">
            
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-500" />
                Criar Nova Minuta de Contrato
              </h2>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLaunchContract} className="space-y-3.5 text-xs">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold">Vincular Cliente *</label>
                  <select
                    required
                    value={cClientId}
                    onChange={(e) => setCClientId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md text-slate-800 dark:text-white"
                  >
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1 font-semibold">Trabalho da Agenda</label>
                  <select
                    value={cEventId}
                    onChange={(e) => setCEventId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md text-slate-800 dark:text-white"
                  >
                    <option value="">Livre / Geral</option>
                    {events.map(ev => (
                      <option key={ev.id} value={ev.id}>{ev.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-semibold">Título do Documento *</label>
                <input
                  required
                  type="text"
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  placeholder="Ex: Contrato de Casamento Premium - Cláusulas de Entrega"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Conteúdo das Cláusulas Contratuais (Markdown ou Texto Simples)</label>
                <textarea
                  value={cContent}
                  onChange={(e) => setCContent(e.target.value)}
                  placeholder="Insira as cláusulas oficiais de fotografia, prazos, formas de pagamento, cancelamento e autorização de uso de imagem..."
                  rows={8}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md text-slate-800 dark:text-white font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-md font-medium"
                >
                  Criar Contrato
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
