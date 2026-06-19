import React, { useState } from "react";
import { 
  Calendar as CalendarIcon, Clock, MapPin, DollarSign, Users, Info, 
  ChevronLeft, ChevronRight, Plus, Eye, List, Grid, CalendarDays, X, AlertTriangle 
} from "lucide-react";
import { Client, Event, EventType, EventStatus } from "../types";

interface AgendaProps {
  events: Event[];
  clients: Client[];
  onAddEvent: (event: Omit<Event, "id" | "clientName" | "createdAt">) => void;
  onEditEvent: (id: string, event: Partial<Event>) => void;
  onDeleteEvent: (id: string) => void;
  userRole: string;
}

export default function Agenda({
  events,
  clients,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  userRole
}: AgendaProps) {
  const [viewMode, setViewMode] = useState<"month" | "week" | "day" | "list">("month");
  const [currentDate, setCurrentDate] = useState(new Date("2026-06-17T12:00:00")); // Static centered date
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(events[0] || null);

  // Form states for new event
  const [clientId, setClientId] = useState(clients[0]?.id || "");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<EventType>("Casamento");
  const [date, setDate] = useState("2026-06-18");
  const [time, setTime] = useState("14:00");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState(3500);
  const [teamStr, setTeamStr] = useState("Bruna Souza");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<EventStatus>("Contratado");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !title) return;

    onAddEvent({
      clientId,
      title,
      type,
      date,
      time,
      location,
      address,
      price: Number(price),
      assignedTeam: teamStr.split(",").map(item => item.trim()).filter(Boolean),
      notes,
      status
    });

    // Reset Form
    setTitle("");
    setLocation("");
    setAddress("");
    setPrice(3500);
    setTeamStr("Bruna Souza");
    setNotes("");
    setIsAddOpen(false);
  };

  // Month navigation helpers
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMothWeekday = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const startDayOffset = getFirstDayOfMothWeekday(year, month);

  const monthsPortuguese = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const handlePrev = () => {
    if (viewMode === "month") {
      setCurrentDate(new Date(year, month - 1, 15));
    } else {
      setCurrentDate(new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000));
    }
  };

  const handleNext = () => {
    if (viewMode === "month") {
      setCurrentDate(new Date(year, month + 1, 15));
    } else {
      setCurrentDate(new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000));
    }
  };

  const categoryColors: Record<EventType, string> = {
    Casamento: "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200",
    Aniversário: "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200",
    Ensaio: "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200",
    Corporativo: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200",
    Esportivo: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200",
    Formatura: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300 border-cyan-200",
    Outros: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-indigo-600" />
            Agenda Profissional
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Escalone sua agenda operacional, gerencie equipes de fotografia externas e controle o status do fluxo.
          </p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-medium transition-colors shadow-sm self-start"
        >
          <Plus className="w-4 h-4" />
          Agendar Evento
        </button>
      </div>

      {/* Control Navigation Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-xl shadow-xs">
        {/* Navigation Buttons */}
        <div className="flex items-center gap-3">
          <button onClick={handlePrev} className="p-1.5 hover:bg-slate-100 rounded-md shrink-0 dark:hover:bg-slate-700">
            <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          
          <h2 className="text-sm md:text-base font-bold text-slate-900 dark:text-white min-w-[140px] text-center font-sans">
            {viewMode === "month" ? `${monthsPortuguese[month]} ${year}` : `Semana de ${currentDate.toLocaleDateString("pt-BR")}`}
          </h2>

          <button onClick={handleNext} className="p-1.5 hover:bg-slate-100 rounded-md shrink-0 dark:hover:bg-slate-700">
            <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
        </div>

        {/* View Selection Row */}
        <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-900 text-xs text-slate-500">
          <button
            onClick={() => setViewMode("month")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1 ${
              viewMode === "month" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-xs" : "hover:text-slate-900"
            }`}
          >
            <Grid className="w-3.5 h-3.5" /> Mês
          </button>
          <button
            onClick={() => setViewMode("week")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1 ${
              viewMode === "week" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-xs" : "hover:text-slate-900"
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" /> Semana
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1-half ${
              viewMode === "list" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-xs" : "hover:text-slate-900"
            }`}
          >
            <List className="w-3.5 h-3.5" /> Lista
          </button>
        </div>
      </div>

      {/* Main Agenda Grid containing calendar / details side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Calendar / Schedule view */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs">
          
          {viewMode === "month" && (
            <div className="space-y-4">
              {/* Day names headers */}
              <div className="grid grid-cols-7 gap-1 text-center font-semibold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                <span>Dom</span><span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span>
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-2">
                {/* Empty cells first */}
                {Array.from({ length: startDayOffset }).map((_, idx) => (
                  <div key={`offset-${idx}`} className="aspect-square bg-slate-50/50 dark:bg-slate-900/40 rounded-lg border border-slate-100/50 dark:border-slate-800/40"></div>
                ))}

                {/* Day values */}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const dayStr = `${year}-${(month + 1).toString().padStart(2, "0")}-${dayNum.toString().padStart(2, "0")}`;
                  
                  // Filter events on this day
                  const dayEvents = events.filter(e => e.date === dayStr);

                  return (
                    <div 
                      key={`day-${dayNum}`} 
                      className={`aspect-square p-1.5 border border-slate-100 dark:border-slate-700 rounded-lg flex flex-col justify-between hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors ${
                        dayStr === "2026-06-17" ? "bg-amber-50/80 border-2 border-amber-400 dark:bg-amber-950/20" : ""
                      }`}
                    >
                      <span className="text-xs font-semibold font-mono text-slate-400 dark:text-slate-400">{dayNum}</span>
                      
                      <div className="space-y-1 overflow-hidden">
                        {dayEvents.map(e => (
                          <button
                            key={e.id}
                            onClick={() => setSelectedEvent(e)}
                            className="w-full text-left truncate text-[9px] px-1 py-0.5 rounded-sm border font-medium font-sans block"
                            style={{
                              backgroundColor: "rgba(99, 102, 241, 0.08)",
                              borderColor: "rgba(99, 102, 241, 0.2)",
                              color: "#4f46e5"
                            }}
                            title={e.title}
                          >
                            {e.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === "week" && (
            <div className="space-y-4 text-xs">
              <p className="text-slate-400 italic text-center py-10">Agenda semanal interativa. Todos os eventos mapeados abaixo.</p>
              <div className="grid grid-cols-7 gap-3 border-t border-b p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                {["Seg 15", "Ter 16", "Qua 17", "Qui 18", "Sex 19", "Sáb 20", "Dom 21"].map((w, index) => {
                  const dataSim = `2026-06-${(15 + index).toString().padStart(2, "0")}`;
                  const items = events.filter(e => e.date === dataSim);

                  return (
                    <div key={w} className="space-y-1.5">
                      <span className="font-bold block text-slate-500 text-[10px] uppercase font-mono tracking-wider">{w}</span>
                      <div className="space-y-1">
                        {items.map(it => (
                          <button
                            key={it.id}
                            onClick={() => setSelectedEvent(it)}
                            className="bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-700 p-1.5 rounded-md font-medium tracking-tight block w-full text-left"
                          >
                            {it.title} - {it.time}h
                          </button>
                        ))}
                        {items.length === 0 && <span className="text-[10px] text-slate-300 italic block">Livre</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === "list" && (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {events.map((e) => (
                <div key={e.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 font-sans">
                  <div>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white">{e.title}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-x-2 mt-1">
                      <span>{new Date(e.date + "T00:00:00").toLocaleDateString("pt-BR")}</span>
                      <span>•</span>
                      <span>{e.time}</span>
                      <span>•</span>
                      <span>R$ {e.price.toLocaleString("pt-BR")}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedEvent(e)}
                      className="px-3 py-1.5 bg-slate-50 text-slate-600 text-xs font-semibold rounded-md hover:bg-slate-100"
                    >
                      Visualizar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Details Column */}
        <div className="lg:col-span-1 space-y-4">
          {selectedEvent ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-4">
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${categoryColors[selectedEvent.type]}`}>
                {selectedEvent.type}
              </span>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">{selectedEvent.title}</h3>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Cliente: {selectedEvent.clientName}</p>
              </div>

              {/* Quick Info Block */}
              <div className="space-y-2.5 pt-2 text-xs border-t border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-slate-400" />
                  <span>{new Date(selectedEvent.date + "T00:00:00").toLocaleDateString("pt-BR")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>{selectedEvent.time} horas</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold">{selectedEvent.location}</span>
                </div>
                {selectedEvent.address && (
                  <p className="text-[11px] pl-6 text-slate-400 italic">{selectedEvent.address}</p>
                )}
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold">R$ {selectedEvent.price.toLocaleString("pt-BR")}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold block mb-0.5">Equipe Atribuída:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedEvent.assignedTeam.map(t => (
                        <span key={t} className="bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-sm border border-slate-100 text-[10px]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Status control */}
              <div className="space-y-1.5 pt-3 border-t border-b pb-3 border-slate-100 dark:border-slate-700">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status do Evento</label>
                <div className="flex flex-wrap gap-1">
                  {(["Lead", "Orçamento enviado", "Negociação", "Contratado", "Em andamento", "Finalizado"] as EventStatus[]).map(st => (
                    <button
                      key={st}
                      onClick={() => onEditEvent(selectedEvent.id, { status: st })}
                      className={`text-[9px] font-bold px-2 py-1 rounded-sm border ${
                        selectedEvent.status === st
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-400 hover:bg-slate-100"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Checklist pre-requisites review */}
              <div className="bg-slate-50 dark:bg-slate-900 border p-3 rounded-lg text-xs space-y-1">
                <h4 className="font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                  <Info className="w-3.5 h-3.5 text-amber-500" />
                  Instruções & Notas Operacionais
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed whitespace-pre-wrap">
                  {selectedEvent.notes || "Nenhuma anotação técnica especial para este trabalho."}
                </p>
              </div>

              {userRole === "Administrador" && (
                <button
                  onClick={() => {
                    if (confirm("Quer mesmo remover este evento do sistema? (Isto limpará faturas vinculadas e andamento)")) {
                      onDeleteEvent(selectedEvent.id);
                      setSelectedEvent(null);
                    }
                  }}
                  className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs py-2 rounded-lg font-medium transition-colors mt-2"
                >
                  Remover do Calendário
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 text-center p-8 text-xs text-slate-400 rounded-xl">
              Clique em um evento no calendário para obter detalhes operacionais.
            </div>
          )}
        </div>

      </div>

      {/* Model: Add Event form */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-700 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-indigo-500" />
                Agendar Ensaios ou Projetos
              </h2>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="grid grid-cols-2 gap-4 text-xs">
              
              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Vincular Cliente CPF *</label>
                <select
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md dark:text-white"
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Título do Evento *</label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Casamento Religião - Amanda & Roberto"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Categoria do Trabalho</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as EventType)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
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
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Preço Acordado (R$)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Data Agendada</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Horário Previsto</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Local (Nome do Salão/Sítio)</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex: Buffet Colonial"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Endereço Completo</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Alameda dos Anapurus, 120 - Moema"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Equipe Responsável (Separado por vírgula)</label>
                <input
                  type="text"
                  value={teamStr}
                  onChange={(e) => setTeamStr(e.target.value)}
                  placeholder="Ex: Artur Konzen, Bruna Souza"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Observações Iniciais Operacionais</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Adicione referências, contatos dos assessores e outros..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="col-span-2 flex justify-end gap-2 pt-3 border-t">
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
                  Confirmar Agendamento
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
