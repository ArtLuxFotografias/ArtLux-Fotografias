import React, { useState, useEffect } from "react";
import { 
  Calendar as CalendarIcon, 
  DollarSign, 
  Briefcase, 
  FileCheck, 
  Camera, 
  Layers, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertCircle,
  Activity,
  ChevronRight,
  TrendingUp
} from "lucide-react";
import { Client, Event, Invoice, Expense, ActivityLog } from "../types";

interface DashboardProps {
  events: Event[];
  clients: Client[];
  invoices: Invoice[];
  expenses: Expense[];
  logs: ActivityLog[];
  onNavigate: (tab: string) => void;
  userRole: string;
}

export default function Dashboard({ 
  events, 
  clients, 
  invoices, 
  expenses, 
  logs, 
  onNavigate,
  userRole
}: DashboardProps) {
  // Calendar preview State
  const today = new Date();

  const [selectedMonth, setSelectedMonth] = useState(
    today.getMonth()
  );

  const currentYear = today.getFullYear();

  // Calculando as Métricas do Financeiro
  const expectedRevenue =
    invoices.reduce(
       (sum, inv) => sum + inv.amount,
       0
    );

  const receivedRevenue =
    invoices.reduce(
       (sum, inv) => sum + inv.amountReceived,
       0
    );

  const pendingExpenses =
    expenses
      .filter(e => e.status === "A pagar")
      .reduce(
         (sum, e) => sum + e.amount,
         0
      );

  const estimatedProfit =
    receivedRevenue - pendingExpenses;

  const totalRecebivel = expectedRevenue;
  const totalRecebido = receivedRevenue;
  const totalAPagar = pendingExpenses;
  const totalDespesasPagas = expenses
    .filter(e => e.status === "Pago")
    .reduce((sum, item) => sum + item.amount, 0);

  // Lucro Previsto = Total Recebível - Total Despesas Geral
  const totalDespesaGeral = expenses.reduce((sum, item) => sum + item.amount, 0);
  const lucroPrevisto = totalRecebivel - totalDespesaGeral;

  // Lucro Realizado = Total Recebido - Total Despesas Pago
  const lucroRealizado = totalRecebido - totalDespesasPagas;

  const receitaPrevista30Dias = invoices
    .filter(invoice => {

      const dueDate = new Date(invoice.dueDate);

      const limitDate = new Date();

      limitDate.setDate(
        limitDate.getDate() + 30
      );

      return (
        dueDate <= limitDate &&
        invoice.status !== "Pago"
      );

    })
    .reduce(
      (sum, invoice) =>
        sum + (
          invoice.amount -
          invoice.amountReceived
        ),
      0
    );

  // Contadores operacionais
  const eventosMes = events.filter(event => {

    const eventDate = new Date(event.date);

    return (
      eventDate.getMonth() === today.getMonth() &&
      eventDate.getFullYear() === today.getFullYear()
    );

  }).length;

  const startWeek = new Date(today);

  startWeek.setDate(
    today.getDate() - today.getDay()
  );

  const endWeek = new Date(startWeek);

  endWeek.setDate(
    startWeek.getDate() + 6
  );

  const eventosSemana = events.filter(event => {

    const eventDate = new Date(event.date);

    return (
      eventDate >= startWeek &&
      eventDate <= endWeek
    );

  }).length;

  // Filter alerts
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {

    const generatedAlerts: string[] = [];

    const hoje = new Date();

    events.forEach(event => {

      const eventDate = new Date(event.date);

      const diffDays = Math.ceil(
        (eventDate.getTime() - hoje.getTime()) /
        (1000 * 60 * 60 * 24)
      );

      if (diffDays === 1) {
        generatedAlerts.push(
          `O evento "${event.title}" acontecerá amanhã às ${event.time}.`
        );
      }

      if (diffDays > 1 && diffDays <= 7) {
        generatedAlerts.push(
          `Faltam ${diffDays} dias para "${event.title}".`
        );
      }

    });

    invoices.forEach(invoice => {

      const dueDate = new Date(invoice.dueDate);

      if (
        invoice.status !== "Pago" &&
        dueDate < hoje
      ) {
        generatedAlerts.push(
          `Pagamento atrasado de ${invoice.clientName}.`
        );
      }

    });

    setAlerts(generatedAlerts);

  }, [events, invoices]);

  // Static fallback alerts if none computed
  const renderAlerts = alerts.length > 0 ? alerts : [
    "Ensaio Gestante Ar Livre de Alícia agendado para o dia 25/06/2026.",
    "Contrato da Convenção InovaTech 2026 aguarda validação do Orçamento.",
    "Parcela pendente de Mariana & Eduardo Costa vence em breve."
  ];

  const upcomingEvents = [...events]
    .filter(
      e => new Date(e.date) >= new Date()
    )
    .sort(
      (a,b) =>
        new Date(a.date).getTime() -
        new Date(b.date).getTime()
    )
    .slice(0,5);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-sans font-semibold tracking-tight text-slate-900 dark:text-white">
            Painel Geral
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Métricas em tempo real, atividades recentes e agenda operacional do seu estúdio.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg shadow-sm">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-600 dark:text-slate-300">Quarta-feira, 17 de Junho de 2026</span>
        </div>
      </div>

      {/* Alertas Automáticos */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl p-4 flex gap-3 shadow-xs">
        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 w-full">
          <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-200">Alertas e Antigargalos Automáticos:</h4>
          <ul className="text-xs text-amber-800 dark:text-amber-300 list-disc list-inside space-y-1">
            {renderAlerts.slice(0, 3).map((alert, i) => (
              <li key={i}>{alert}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Métricas Principais - Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        
        {/* Eventos do Mês */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Eventos de Junho</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-slate-900 dark:text-white">{eventosMes}</span>
              <span className="text-xs text-slate-500">agendados</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <span className="font-semibold text-emerald-600">+{eventosSemana}</span> essa semana
            </p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-950/50 p-2.5 rounded-lg text-blue-600 dark:text-blue-400">
            <CalendarIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Total a Receber */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total a Receber</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">R$</span>
              <span className="text-2xl font-semibold text-slate-900 dark:text-white">
                {totalRecebivel.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recebido: <span className="font-semibold text-slate-700 dark:text-slate-300">R$ {totalRecebido.toLocaleString("pt-BR")}</span>
            </p>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-lg text-emerald-600 dark:text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Receita Prevista 30 Dias */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Receita Prevista 30 Dias</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-semibold text-indigo-500">R$</span>
              <span className="text-2xl font-semibold text-indigo-600 dark:text-indigo-400">
                {receitaPrevista30Dias.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Previsão para os próximos 30 dias
            </p>
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-950/50 p-2.5 rounded-lg text-indigo-600 dark:text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Lucros Previsto */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Lucro Previsto</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-semibold text-emerald-500">R$</span>
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {lucroPrevisto.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-col gap-0.5">
              <span>Realizado: <span className="font-semibold">R$ {lucroRealizado.toLocaleString("pt-BR")}</span></span>
              <span>Lucro Caixa Estimado: <span className="font-semibold text-emerald-600 dark:text-emerald-400">R$ {estimatedProfit.toLocaleString("pt-BR")}</span></span>
            </p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-950/50 p-2.5 rounded-lg text-purple-600 dark:text-purple-400">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* Pendências Operacionais */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Financeiro: Contas a Pagar</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-semibold text-amber-500">R$</span>
              <span className="text-2xl font-semibold text-amber-600 dark:text-amber-400">
                {totalAPagar.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Despesas Pagas: <span className="font-semibold text-slate-700 dark:text-slate-300">R$ {totalDespesasPagas.toLocaleString("pt-BR")}</span>
            </p>
          </div>
          <div className="bg-rose-50 dark:bg-rose-950/50 p-2.5 rounded-lg text-rose-600 dark:text-rose-400">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Seção Principal 2 Colunas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Próximos Eventos & Atividades */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Próximos Eventos */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Camera className="w-4 h-4 text-indigo-500" />
                Próximos Trabalhos na Agenda
              </h3>
              <button 
                onClick={() => onNavigate("agenda")} 
                className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline flex items-center gap-1"
              >
                Ver agenda completa <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {upcomingEvents.map((event) => {
                const eventDate = new Date(event.date + "T00:00:00");
                const day = eventDate.getDate().toString().padStart(2, "0");
                const monthsShort = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
                const month = monthsShort[eventDate.getMonth()];
                
                return (
                  <div key={event.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {/* Date Badge */}
                      <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-slate-700 flex flex-col items-center justify-center text-center shrink-0">
                        <span className="text-xs uppercase font-semibold text-indigo-600 dark:text-indigo-300 font-mono tracking-tight">{month}</span>
                        <span className="text-lg font-bold text-slate-800 dark:text-white leading-none font-mono">{day}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-slate-800 dark:text-white">{event.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2">
                          <span>{event.type}</span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span>{event.time}h</span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="text-slate-600 dark:text-slate-300 font-medium">{event.location}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 min-w-[100px]">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        event.status === "Contratado" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                        event.status === "Finalizado" ? "bg-slate-100 text-slate-700 border border-slate-300" :
                        event.status === "Negociação" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                        "bg-slate-100 text-slate-600"
                      }`}>
                        {event.status}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                        R$ {event.price.toLocaleString("pt-BR")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gráfico do Histórico de Desempenho (SVG) */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <Activity className="w-w text-emerald-500" />
              Evolução e Fluxo de Caixa (2026)
            </h3>
            <p className="text-xs text-slate-500 mb-6">Receitas brutas acumuladas vs despesas do estúdio por mês.</p>

            <div className="relative h-44 w-full">
              {/* Graphic container using standard visual SVG */}
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150">
                {/* Grid Lines */}
                <line x1="0" y1="30" x2="500" y2="30" stroke="#f1f5f9" strokeDasharray="3,3" />
                <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeDasharray="3,3" />
                <line x1="0" y1="130" x2="500" y2="130" stroke="#f1f5f9" strokeDasharray="3,3" />

                {/* AREA PATH for Revenue */}
                <path 
                  d="M0,130 L100,110 L200,95 L300,50 L400,20 L500,30 L500,140 L0,140 Z" 
                  fill="url(#revGrad)" 
                  opacity="0.1" 
                />

                {/* LINE PATH for Revenue */}
                <path 
                  d="M0,130 L100,110 L200,95 L300,50 L400,20 L500,30" 
                  fill="none" 
                  stroke="#10b981" 
                  strokeWidth="3.5" 
                  strokeLinecap="round"
                />

                {/* LINE PATH for expense */}
                <path 
                  d="M0,135 L100,128 L200,130 L300,115 L400,120 L500,110" 
                  fill="none" 
                  stroke="#ef4444" 
                  strokeWidth="2" 
                  strokeLinecap="round"
                  strokeDasharray="4,2"
                />

                {/* Circles for values */}
                <circle cx="100" cy="110" r="4" fill="#10b981" />
                <circle cx="200" cy="95" r="4" fill="#10b981" />
                <circle cx="300" cy="50" r="4" fill="#10b981" />
                <circle cx="400" cy="20" r="5" fill="#10b981" stroke="white" strokeWidth="2" />
                <circle cx="500" cy="30" r="4" fill="#10b981" />

                {/* Month labels */}
                <text x="10" y="148" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">Jan</text>
                <text x="100" y="148" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">Fev</text>
                <text x="200" y="148" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">Mar</text>
                <text x="300" y="148" fill="#94a3b8" fontSize="8" fontFamily="sans-serif">Abr</text>
                <text x="400" y="148" fill="#475569" fontWeight="bold" fontSize="8" fontFamily="sans-serif">Mai</text>
                <text x="480" y="148" fill="#475569" fontWeight="bold" fontSize="8" fontFamily="sans-serif">Jun</text>

                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div className="flex items-center gap-4 mt-2 justify-center text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-3 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
                Faturamento Bruto
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-3 h-1.5 border-t-2 border-dashed border-rose-500 rounded-full inline-block"></span>
                Despesas Totais
              </span>
            </div>
          </div>

        </div>

        {/* Sidebar Widgets (Calendário Resumido, Atividades Recentes) */}
        <div className="space-y-6">
          
          {/* Calendário Resumido */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3 text-slate-800 dark:text-white">
              <span className="font-semibold text-sm">Julho 2026</span>
              <span className="text-xs text-indigo-600 hover:underline cursor-pointer">Ver calendário</span>
            </div>

            {/* Simulação rápida de dias */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-400 font-mono mb-2">
              <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
            </div>
            
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-mono">
              {/* empty days for June starting */}
              <span className="p-1.5 text-slate-200 dark:text-slate-700">28</span>
              <span className="p-1.5 text-slate-200 dark:text-slate-700">29</span>
              <span className="p-1.5 text-slate-200 dark:text-slate-700">30</span>
              <span className="p-1.5">1</span>
              <span className="p-1.5">2</span>
              <span className="p-1.5">3</span>
              <span className="p-1.5">4</span>
              
              <span className="p-1.5">5</span>
              <span className="p-1.5">6</span>
              <span className="p-1.5">7</span>
              <span className="p-1.5">8</span>
              <span className="p-1.5">9</span>
              <span className="p-1.5">10</span>
              <span className="p-1.5">11</span>
              
              <span className="p-1.5">12</span>
              <span className="p-1.5">13</span>
              <span className="p-1.5">14</span>
              <span className="p-1.5">15</span>
              <span className="p-1.5">16</span>
              <span className="p-1.5">17</span>
              {/* Event highlight e-1: Casamento on 18th */}
              <span className="p-1.5 bg-indigo-600 text-white font-bold rounded-lg relative cursor-help" title="Casamento Mariana & Eduardo de R$ 8.500">
                18
                <span className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-white rounded-full"></span>
              </span>
              
              <span className="p-1.5">19</span>
              <span className="p-1.5">20</span>
              <span className="p-1.5">21</span>
              <span className="p-1.5">22</span>
              <span className="p-1.5">23</span>
              <span className="p-1.5">24</span>
              <span className="p-1.5">25</span>
              
              <span className="p-1.5">26</span>
              <span className="p-1.5">27</span>
              <span className="p-1.5">28</span>
              <span className="p-1.5">29</span>
              <span className="p-1.5">30</span>
              <span className="p-1.5">31</span>
              <span className="p-1.5 text-slate-200 dark:text-slate-700">1</span>
            </div>
            
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-indigo-600 rounded-md"></span>
              <span className="text-xs text-slate-600 dark:text-slate-300">18/07: Casamento Mariana & Eduardo</span>
            </div>
          </div>

          {/* Atividades Recentes (Logs de ações) */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              Atividades Recentes
            </h3>

            <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
              {logs.slice(0, 5).map((log) => {
                const dateObj = new Date(log.timestamp);
                const timeStr = isNaN(dateObj.getTime()) ? "" : dateObj.toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' });
                return (
                  <div key={log.id} className="text-xs border-l-2 border-slate-100 dark:border-slate-700 pl-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-1 text-slate-400 font-mono">
                      <span>{log.userName}</span>
                      <span>{timeStr}</span>
                    </div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{log.action}</p>
                    <p className="text-slate-500 dark:text-slate-400 line-clamp-1">{log.details}</p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
