import React, { useState } from "react";
import { 
  Heart, Download, Eye, FileSignature, Image as ImageIcon, CheckCircle2, 
  ExternalLink, CalendarDays, Coins, ShieldCheck, Mail, MapPin, Sparkles, X, UserCheck 
} from "lucide-react";
import { Client, Event, Contract, Invoice } from "../types";

interface PortalClienteProps {
  clients: Client[];
  events: Event[];
  contracts: Contract[];
  invoices: Invoice[];
  userRole: string;
}

export default function PortalCliente({
  clients,
  events,
  contracts,
  invoices,
  userRole
}: PortalClienteProps) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(clients[0] || null);
  
  // Photo selection lists mockup
  const samplePhotos = [
    { id: "p1", url: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600&auto=format&fit=crop", loved: false, title: "Making off - Vestido" },
    { id: "p2", url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600&auto=format&fit=crop", loved: true, title: "O Beijo da Cerimônia" },
    { id: "p3", url: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?q=80&w=600&auto=format&fit=crop", loved: false, title: "Dança dos Noivos" },
    { id: "p4", url: "https://images.unsplash.com/photo-1519225495810-7512c696505a?q=80&w=600&auto=format&fit=crop", loved: false, title: "Mesa de Bolo Decorativa" },
    { id: "p5", url: "https://images.unsplash.com/photo-1507504038482-7621ef187ce9?q=80&w=600&auto=format&fit=crop", loved: true, title: "Ensaio do Pôr do Sol" },
    { id: "p6", url: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=600&auto=format&fit=crop", loved: false, title: "Saída dos Padrinhos" }
  ];

  const [photos, setPhotos] = useState(samplePhotos);
  const toggleHeart = (id: string) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, loved: !p.loved } : p));
  };

  // Resolve events, contracts, invoices for target client
  const clientEvents = selectedClient ? events.filter(e => e.clientId === selectedClient.id) : [];
  const clientContracts = selectedClient ? contracts.filter(c => c.clientId === selectedClient.id) : [];
  const clientInvoices = selectedClient ? invoices.filter(i => i.clientId === selectedClient.id) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-indigo-600" />
            Portal do Cliente (Área Co-Criativa)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Simulador imersivo da experiência de entrega para o cliente final. Escolha de fotos facilitada, visualização de cronogramas e status das assinaturas.
          </p>
        </div>

        {/* Selected Customer Simulator Switch */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border p-2 rounded-lg py-1.5 self-start">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Visualizar Como:</span>
          <select
            value={selectedClient?.id || ""}
            onChange={(e) => {
              const found = clients.find(c => c.id === e.target.value);
              if (found) setSelectedClient(found);
            }}
            className="text-xs bg-transparent font-semibold border-0 focus:ring-0 dark:text-white focus:outline-hidden"
          >
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedClient ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column: Client metadata stubs, schedule & contract stubs */}
          <div className="space-y-5">
            
            {/* Card Portal Greeting */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-xl p-5 border border-indigo-950 space-y-4">
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider font-bold text-indigo-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" /> Boas-vindas, {selectedClient.name}
                </span>
                <h3 className="text-base font-bold leading-tight">Sua Galeria Segura e Área Exclusiva</h3>
                <p className="text-xs text-indigo-100/80">Acompanhe seus contratos, faça a seleção fina de fotos para o álbum e pague tarifas de forma centralizada.</p>
              </div>

              <div className="space-y-2 text-xs border-t border-indigo-800/80 pt-3 text-slate-200">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-indigo-300 shrink-0" />
                  <span className="truncate">{selectedClient.email}</span>
                </div>
                {selectedClient.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-indigo-300 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{selectedClient.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Event Timeline Tracker */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-blue-500" />
                Meus Cronogramas Agendados
              </h4>

              <div className="space-y-3">
                {clientEvents.map(e => {
                  const timeline = e.portalTimeline;
                  return (
                    <div key={e.id} className="border-l-2 border-indigo-600 pl-3.5 py-1 text-xs space-y-3">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-white">{e.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {new Date(e.date + "T00:00:00").toLocaleDateString("pt-BR")} às {e.time} • Local: {e.location}
                        </p>
                        <span className="inline-block bg-slate-100 dark:bg-slate-700 text-slate-600 px-2 py-0.2 rounded-md font-semibold text-[9px] mt-1.5 uppercase">
                          {e.status}
                        </span>
                      </div>

                      {timeline && (() => {
                        const daysRemaining = timeline.estimatedDeliveryDate ? Math.ceil(
                          (new Date(timeline.estimatedDeliveryDate).getTime() - new Date().getTime()) /
                          (1000 * 60 * 60 * 24)
                        ) : null;

                        return (
                          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-lg space-y-3">
                            <div className="flex justify-between items-center">
                              <h2 className="text-xs font-bold text-slate-800 dark:text-white">Andamento do Projeto</h2>
                              {daysRemaining !== null && (
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                  daysRemaining < 0 
                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" 
                                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                }`}>
                                  {daysRemaining < 0 
                                    ? `Atrasado por ${Math.abs(daysRemaining)} dias` 
                                    : daysRemaining === 0 
                                    ? "Entrega é hoje!" 
                                    : `${daysRemaining} ${daysRemaining === 1 ? 'dia restante' : 'dias restantes'}`}
                                </span>
                              )}
                            </div>
                            
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                              <div
                                style={{
                                  width: `${timeline.progress}%`,
                                  height: 10,
                                  background: "#16a34a"
                                }}
                              />
                            </div>

                            {daysRemaining !== null && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                                Entrega prevista em {daysRemaining} dias
                              </p>
                            )}

                            <div className="space-y-2 mt-2">
                              {timeline.steps.map(step => (
                                <div key={step.id} className="flex justify-between items-center text-[11px]">
                                  <h4 className="font-medium text-slate-700 dark:text-slate-300">{step.title}</h4>
                                  <p className="text-slate-500 text-[10px]">
                                    {step.completedAt
                                      ? (isNaN(new Date(step.completedAt).getTime()) ? step.completedAt : new Date(step.completedAt).toLocaleDateString("pt-BR"))
                                      : "Aguardando"}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
                {clientEvents.length === 0 && (
                  <p className="text-xs text-slate-400 italic">Nenhum ensaio ou evento agendado recentemente.</p>
                )}
              </div>
            </div>

            {/* Contracts & Invoices check */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileSignature className="w-4 h-4 text-purple-500" />
                Minhas Obrigações Assinadas
              </h4>

              <div className="space-y-3">
                {clientContracts.map(c => (
                  <div key={c.id} className="text-xs border-b border-dashed dark:border-slate-700 pb-2.5 last:border-0 last:pb-0 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-300 text-[13px]">{c.title}</p>
                      <p className="text-slate-400 text-[10px]">Autentique Token: {c.autentiqueId ? c.autentiqueId.slice(0, 12) + "..." : "Não assinado"}</p>
                    </div>
                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-sm ${
                      c.status === "Assinado" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }`}>{c.status}</span>
                  </div>
                ))}
                {clientContracts.length === 0 && (
                  <p className="text-xs text-slate-400 italic">Sem termos ou contratos ativos.</p>
                )}
              </div>
            </div>

            {/* Invoices List */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-emerald-500" />
                Parcelas e Boletos de Entrada
              </h4>

              <div className="space-y-3">
                {clientInvoices.map(inv => (
                  <div key={inv.id} className="text-xs border-b border-dashed dark:border-slate-700 pb-2.5 last:border-0 last:pb-0 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-300">R$ {inv.amount.toLocaleString("pt-BR")}</p>
                      <p className="text-[10px] text-slate-400">Vencimento em: {new Date(inv.dueDate + "T00:00:00").toLocaleDateString("pt-BR")}</p>
                    </div>
                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-sm ${
                      inv.status === "Pago" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                    }`}>{inv.status}</span>
                  </div>
                ))}
                {clientInvoices.length === 0 && (
                  <p className="text-xs text-slate-400 italic">Sem lançamentos financeiros pendentes.</p>
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Immersive black-themed Fine art photography visualizer selection */}
          <div className="lg:col-span-2 bg-slate-950 text-slate-100 border border-slate-900 rounded-xl p-6 space-y-6">
            
            <div className="flex justify-between items-center border-b border-slate-900 pb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">Fine-Art Gallery Selection</span>
                <h3 className="text-lg font-bold font-sans">Selecione suas Fotos Favoritas</h3>
              </div>
              
              <div className="bg-slate-900 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 text-slate-300">
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span>Escolhidas: {photos.filter(p => p.loved).length} fotos</span>
              </div>
            </div>

            {/* Photo Grid container */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {photos.map((p) => (
                <div key={p.id} className="space-y-2 group relative bg-slate-900 border border-slate-900 rounded-lg overflow-hidden flex flex-col justify-between">
                  {/* Photo Visual block */}
                  <div className="relative aspect-square bg-slate-900 overflow-hidden">
                    <img 
                      src={p.url} 
                      alt={p.title} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                    />

                    {/* Dark gradient mask */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                      <span className="text-[11px] font-medium leading-snug">{p.title}</span>
                    </div>

                    {/* Heart badge toggle button */}
                    <button
                      onClick={() => toggleHeart(p.id)}
                      className={`absolute top-2.5 right-2.5 p-2 rounded-full cursor-pointer backdrop-blur-xs transition ${
                        p.loved 
                          ? "bg-rose-600 text-white shadow-md shadow-rose-600/30" 
                          : "bg-black/50 hover:bg-black/80 text-white"
                      }`}
                      title="Marcar como favorita"
                    >
                      <Heart className={`w-3.5 h-3.5 ${p.loved ? "fill-white" : ""}`} />
                    </button>
                  </div>

                  {/* Footer detail simple name */}
                  <div className="p-2.5 pt-0.5 flex items-center justify-between gap-1">
                    <span className="text-[10px] text-slate-400 truncate w-[70%] font-medium">{p.title}</span>
                    <button 
                      onClick={() => alert("As fotos de alta resolução originais e sem marcas d'água serão baixadas automaticamente.")}
                      className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-md"
                      title="Download em Alta Definição"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Customer choices submit stubs */}
            <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Pronto para enviar sua seleção?
                </p>
                <p className="text-[11px] text-slate-400">Ao submeter, o fotógrafo receberá em tempo real no dashboard todos os IDs e tags que você favoritou.</p>
              </div>

              <button
                onClick={() => alert("Parabéns! Sua seleção foi salva no banco de dados e notificada ao estúdio.")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold text-xs"
              >
                Submeter Minhas Fotos
              </button>
            </div>

          </div>

        </div>
      ) : (
        <div className="bg-slate-50 border border-dashed text-center p-10 text-slate-400">
          Nenhum cliente cadastrado no CRM ainda.
        </div>
      )}

    </div>
  );
}
