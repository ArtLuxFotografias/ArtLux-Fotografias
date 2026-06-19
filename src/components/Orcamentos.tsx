import React, { useState } from "react";
import { 
  FileText, Sparkles, Send, Coins, FileCheck, CheckCircle2, 
  Trash2, X, Plus, Clock, ExternalLink, RefreshCw 
} from "lucide-react";
import { Proposal, Client, EventType } from "../types";

interface OrcamentosProps {
  proposals: Proposal[];
  clients: Client[];
  onAddProposal: (proposal: Omit<Proposal, "id" | "createdAt" | "status">) => void;
  onEditProposal: (id: string, proposal: Partial<Proposal>) => void;
  onConvertProposal: (id: string) => Promise<any>;
  userRole: string;
}

export default function Orcamentos({
  proposals,
  clients,
  onAddProposal,
  onEditProposal,
  onConvertProposal,
  userRole
}: OrcamentosProps) {
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(proposals[0] || null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State
  const [clientId, setClientId] = useState(clients[0]?.id || "");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<EventType>("Casamento");
  const [value, setValue] = useState(3500);
  const [details, setDetails] = useState("");

  const templates: Record<EventType, { title: string; value: number; details: string }> = {
    Casamento: {
      title: "Proposta Fotografia Casamento Premium",
      value: 8500,
      details: "### PROPOSTA CASAMENTO PREMIUM\n\n- Cobertura Completa do making-of, cerimônia e festa (até 10 horas de serviço).\n- Equipe com 2 profissionais experientes.\n- Todas as fotos entregues tratadas individualmente.\n- Galeria online do Selpics para visualização e download em alta resolução.\n- Mini-álbum impresso (20x20cm, 30 páginas com capa fotográfica)."
    },
    Aniversário: {
      title: "Proposta Cobertura Infantil Premium",
      value: 1200,
      details: "### PROPOSTA COBERTURA INFANTIL PREMIUM\n\n- Cobertura de até 4 horas de festa.\n- Fotos espontâneas dos convidados, decoração e momento da mesa do bolo.\n- Entrega de galeria digital de alta velocidade em até 5 dias úteis."
    },
    Ensaio: {
      title: "Exclusivo Ensaio Fotográfico Externo",
      value: 1500,
      details: "### PROPOSTA ENSAIO EXTERNO\n\n- Duração de até 3 horas de sessão externa (Locais sugeridos: fazendas, casarios ou estúdio particular).\n- 2 trocas de look.\n- 40 fotos selecionadas tratadas no Lightroom."
    },
    Corporativo: {
      title: "Proposta Fotografia Corporativa e Institucional",
      value: 4500,
      details: "### PROPOSTA CORPORATIVO INSTITUCIONAL\n\n- Cobertura de palestra empresarial (até 6h).\n- Retratos corporativos (headshots) de até 15 executivos do comitê com fundo cinza fotográfico.\n- Direitos de uso comercial irrestritos."
    },
    Esportivo: {
      title: "Cobertura de Competições Esportivas",
      value: 3000,
      details: "### PROPOSTA COBERTURA ESPORTIVA\n\n- 1 fotógrafo focado com lentes telefoto profissionais.\n- Imagens em altíssima velocidade de ação e retratos de pódio."
    },
    Formatura: {
      title: "Cobertura de Colação de Grau Individual",
      value: 2000,
      details: "### PROPOSTA COLAÇÃO INDIVIDUAL\n\n- Fotos do rito de colação de grau oficial, valsa e brinde com familiares."
    },
    Outros: {
      title: "Proposta Comercial Especial de Eventos",
      value: 1800,
      details: "### PROPOSTA COMERCIAL GENÉRICA\n\n- Planejamento sob medida conforme briefing técnico com o cliente."
    }
  };

  const handleApplyTemplate = (evtType: EventType) => {
    const t = templates[evtType];
    setTitle(t.title);
    setValue(t.value);
    setDetails(t.details);
  };

  const handleNewProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !title) return;

    const client = clients.find(c => c.id === clientId);

    onAddProposal({
      clientId,
      clientName: client ? client.name : "Desconhecido",
      title,
      type,
      value: Number(value),
      details
    });

    setTitle("");
    setDetails("");
    setIsOpen(false);
  };

  const handleConvertAction = async (id: string) => {
    setLoading(true);
    try {
      const res = await onConvertProposal(id);
      if (res.success && selectedProposal) {
        setSelectedProposal(prev => prev ? { ...prev, status: "Convertido" } : null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Coins className="w-6 h-6 text-indigo-600" />
            Gerador de Orçamentos e Propostas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Apresente propostas comerciais de alto impacto no fechamento, gerencie rascunhos de orçamentos e formalize o fechamento convertendo-os em contratos automáticos.
          </p>
        </div>

        <button
          onClick={() => {
            if (clients.length === 0) {
              alert("Cadastre pelo menos 1 cliente primeiro no CRM.");
              return;
            }
            setClientId(clients[0].id);
            handleApplyTemplate("Casamento");
            setIsOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-medium transition-colors shadow-sm self-start"
        >
          <Plus className="w-4 h-4" />
          Gerar Proposta
        </button>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column list */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Meus Orçamentos</h3>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {proposals.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedProposal(p)}
                className={`w-full text-left p-3.5 rounded-lg border transition-all text-xs block ${
                  selectedProposal?.id === p.id
                    ? "bg-indigo-50/70 border-indigo-400 text-slate-900 dark:bg-indigo-950/25"
                    : "border-slate-100 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700"
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-1">
                  <h4 className="font-bold text-slate-800 dark:text-white line-clamp-1">{p.title}</h4>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    p.status === "Convertido" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-slate-500 font-medium">{p.clientName}</p>
                <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1.5 font-mono">
                  <span>{p.type}</span>
                  <span className="font-bold text-slate-600 dark:text-slate-300">R$ {p.value.toLocaleString("pt-BR")}</span>
                </div>
              </button>
            ))}

            {proposals.length === 0 && (
              <p className="text-center text-xs text-slate-400 italic p-6">Nenhuma proposta ativa.</p>
            )}
          </div>
        </div>

        {/* Right Details Screen */}
        <div className="lg:col-span-2">
          {selectedProposal ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs space-y-6">
              
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b pb-4">
                <div className="space-y-1">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                    selectedProposal.status === "Convertido" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    Orcamento {selectedProposal.status}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedProposal.title}</h2>
                  <p className="text-xs text-indigo-600 font-medium">Cliente: {selectedProposal.clientName}</p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Valor Investimento</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                    R$ {selectedProposal.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Conversion bar trigger */}
              {selectedProposal.status === "Pendente" && (
                <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-indigo-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div className="space-y-1 max-w-[450px]">
                    <p className="text-xs font-bold text-indigo-950 dark:text-indigo-400">Fechar Negócio e Avançar para Venda</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      O cliente aprovou a proposta comercial? Converta em Contrato de Venda, lance a faturamento, automatize checklists padrão da produção e agende na grade central com um clique.
                    </p>
                  </div>

                  <button
                    onClick={() => handleConvertAction(selectedProposal.id)}
                    disabled={loading}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-3 rounded-lg flex items-center gap-1.5 shrink-0 shadow-xs transition"
                  >
                    {loading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileCheck className="w-4 h-4" />
                    )}
                    Converter em Contrato
                  </button>
                </div>
              )}

              {selectedProposal.status === "Convertido" && (
                <div className="bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl p-4 border border-emerald-100 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h5 className="text-xs font-bold text-emerald-900 dark:text-emerald-300">Negócio Fechado com Sucesso!</h5>
                    <p className="text-[11px] text-emerald-800 dark:text-emerald-400 mt-0.5">
                      Esta proposta foi convertida em contrato de serviços ativos. O evento e as faturas foram gerados e sincronizados com a agenda!
                    </p>
                  </div>
                </div>
              )}

              {/* Content text */}
              <div className="border border-slate-100 dark:border-slate-700 rounded-xl p-5 bg-slate-50 dark:bg-slate-900 text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                {selectedProposal.details}
              </div>

            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed text-center p-12 text-slate-400 rounded-xl">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              Desenhe novas propostas personalizadas para os clientes e converta-os em contratos fechados instantaneamente.
            </div>
          )}
        </div>

      </div>

      {/* Model: Add Proposal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-700 space-y-4 shadow-xl">
            
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                Gerar Novo Orçamento Comercial
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleNewProposalSubmit} className="space-y-3.5 text-xs">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold">Cliente do CRM *</label>
                  <select
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md"
                  >
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1 font-semibold">Aplicar Pacote de Exemplo</label>
                  <select
                    onChange={(e) => handleApplyTemplate(e.target.value as EventType)}
                    className="w-full bg-slate-100 dark:bg-slate-700 border p-2 rounded-md text-slate-700 dark:text-slate-200 font-semibold"
                  >
                    <option value="Casamento">Casamento Premium (R$ 8.500,00)</option>
                    <option value="Aniversário">Aniversário Infantil (R$ 1.200,00)</option>
                    <option value="Ensaio">Ensaio Externo (R$ 1.500,00)</option>
                    <option value="Corporativo">Corporativo (R$ 4.500,00)</option>
                    <option value="Esportivo">Esportivo Ação (R$ 3.000,00)</option>
                    <option value="Formatura">Formatura Individual (R$ 2.000,00)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block mb-1 font-semibold">Título da Proposta Comercial *</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Proposta Fotografia Casamento Premium"
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md"
                  />
                </div>

                <div>
                  <label className="block mb-1 font-semibold">Valor Proposta (R$)</label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 font-semibold">Categoria Geral</label>
                <select
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value as EventType);
                    handleApplyTemplate(e.target.value as EventType);
                  }}
                  className="w-full bg-slate-50 border p-2 rounded-md"
                >
                  <option value="Casamento">Casamento</option>
                  <option value="Aniversário">Aniversário</option>
                  <option value="Ensaio">Ensaio</option>
                  <option value="Corporativo">Corporativo</option>
                  <option value="Esportivo">Esportivo</option>
                  <option value="Formatura">Formatura</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>

              <div>
                <label className="block mb-1 font-semibold">Detalhamento Comercial e Planos inclusos</label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  rows={8}
                  placeholder="Incorpore as vantagens, tempo de cobertura, entrega tratada..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-md font-medium"
                >
                  Confirmar e Registrar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
