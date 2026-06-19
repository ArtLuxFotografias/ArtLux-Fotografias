import React, { useState } from "react";
import { 
  DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, 
  Plus, Calendar, Eye, Receipt, Layers, Filter, Trash2, CheckCircle2, AlertCircle, X
} from "lucide-react";
import { Invoice, Expense, Client, Event, COMPANY_SETTINGS } from "../types";

interface FinanceiroProps {
  invoices: Invoice[];
  expenses: Expense[];
  clients: Client[];
  events: Event[];
  onAddInvoice: (invoice: Omit<Invoice, "id" | "createdAt" | "amountReceived">) => void;
  onEditInvoice: (id: string, invoice: Partial<Invoice>) => void;
  onAddExpense: (expense: Omit<Expense, "id" | "createdAt">) => void;
  onEditExpense: (id: string, expense: Partial<Expense>) => void;
  onDeleteExpense: (id: string) => void;
  userRole: string;
}

export default function Financeiro({
  invoices,
  expenses,
  clients,
  events,
  onAddInvoice,
  onEditInvoice,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  userRole
}: FinanceiroProps) {
  const [subTab, setSubTab] = useState<"receitas" | "despesas" | "dre">("receitas");
  const [invoiceFilter, setInvoiceFilter] = useState<"Todos" | "Pago" | "Parcial" | "Em aberto" | "Atrasado">("Todos");
  const [expenseFilter, setExpenseFilter] = useState<"Todos" | "Pago" | "A pagar">("Todos");

  // Form states for Revenue modal
  const [isReceitaOpen, setIsReceitaOpen] = useState(false);
  const [rClientId, setRClientId] = useState(clients[0]?.id || "");
  const [rEventId, setREventId] = useState("");
  const [rAmount, setRAmount] = useState(2500);
  const [rMethod, setRMethod] = useState("Pix");
  const [rInstallments, setRInstallments] = useState(1);
  const [rDueDate, setRDueDate] = useState("2026-07-05");
  const [rStatus, setRStatus] = useState<"Pago" | "Parcial" | "Em aberto" | "Atrasado">("Em aberto");

  // Form states for Expense modal
  const [isDespesaOpen, setIsDespesaOpen] = useState(false);
  const [dDescription, setDDescription] = useState("");
  const [dAmount, setDAmount] = useState(150);
  const [dCategory, setDCategory] = useState<Expense["category"]>("Equipamentos");
  const [dStatus, setDStatus] = useState<"Pago" | "A pagar">("A pagar");
  const [dDueDate, setDDueDate] = useState("2026-06-25");
  const [dNotes, setDNotes] = useState("");

  const handleCreateReceita = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rClientId) return;
    const client = clients.find(c => c.id === rClientId);
    const event = events.find(ev => ev.id === rEventId);

    onAddInvoice({
      clientId: rClientId,
      clientName: client ? client.name : "Desconhecido",
      eventId: rEventId || undefined,
      eventTitle: event ? event.title : undefined,
      amount: Number(rAmount),
      paymentMethod: rMethod,
      installmentsCount: Number(rInstallments),
      dueDate: rDueDate,
      status: rStatus,
    });
    setIsReceitaOpen(false);
  };

  const handleCreateDespesa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dDescription) return;

    onAddExpense({
      description: dDescription,
      amount: Number(dAmount),
      category: dCategory,
      status: dStatus,
      dueDate: dDueDate,
      notes: dNotes
    });

    setDDescription("");
    setDAmount(150);
    setIsDespesaOpen(false);
  };

  // Finance Indicators computing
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

  const totalRecebiveisGeral = expectedRevenue;
  const totalRecebidoDinheiro = receivedRevenue;

  const despesaPaga = expenses.filter(e => e.status === "Pago").reduce((sum, item) => sum + item.amount, 0);
  const despesaPendente = pendingExpenses;
  const despesaTotalCalculada = despesaPaga + despesaPendente;

  const lucroPrevistoDRE = totalRecebiveisGeral - despesaTotalCalculada;
  const lucroRealizadoDRE = totalRecebidoDinheiro - despesaPaga;

  // Monthly ticket medio
  const totalInvoicedEventsCount = invoices.length || 1;
  const ticketMedio = totalRecebiveisGeral / totalInvoicedEventsCount;

  // Filter lists
  const filteredInvoices = invoices.filter(inv => {
    if (invoiceFilter === "Todos") return true;
    return inv.status === invoiceFilter;
  });

  const filteredExpenses = expenses.filter(exp => {
    if (expenseFilter === "Todos") return true;
    return exp.status === expenseFilter;
  });

  // Category values mapping
  const despesasPorCategoriaArr = expenses.reduce((accum: Record<string, number>, curr) => {
    accum[curr.category] = (accum[curr.category] || 0) + curr.amount;
    return accum;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-indigo-600" />
            Finanças do Estúdio
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Fluxo de caixa consolidado, controle de entrada parcelada, faturamento anual e demonstrativo DRE simplificado.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => window.open(COMPANY_SETTINGS.portalNfse, "_blank")}
            className="border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 font-semibold transition"
          >
            <Receipt className="w-4 h-4 text-emerald-500" /> Emitir NFS-e
          </button>
          <button
            onClick={() => setIsDespesaOpen(true)}
            className="border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 font-semibold transition"
          >
            <Plus className="w-4 h-4" /> Despesa
          </button>
          <button
            onClick={() => setIsReceitaOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 font-semibold transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" /> Recebimento
          </button>
        </div>
      </div>

      {/* Grid Dashboard Widgets Mini */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Ticket Médio */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Ticket Médio</span>
            <span className="text-lg font-bold text-slate-800 dark:text-white">R$ {ticketMedio.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-700/60 p-2 rounded-lg text-slate-600 dark:text-slate-300">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        {/* Faturamento Total */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Faturamento Previsto</span>
            <span className="text-lg font-bold text-slate-800 dark:text-white">R$ {expectedRevenue.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-lg text-indigo-600 dark:text-indigo-400">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* Total Recebido Dinheiro */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Entrada Líquida Realizada</span>
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">R$ {receivedRevenue.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/35 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        {/* Custos Operacionais */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Despesas Totais</span>
            <span className="text-lg font-bold text-rose-600 dark:text-rose-400">R$ {despesaTotalCalculada.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="bg-rose-50 dark:bg-rose-950/45 p-2 rounded-lg text-rose-600 dark:text-rose-400">
            <ArrowDownRight className="w-4 h-4" />
          </div>
        </div>

        {/* Lucro Estimado */}
        <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider block">Lucro Caixa Estimado</span>
            <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">R$ {estimatedProfit.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="bg-emerald-500/10 dark:bg-emerald-500/20 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>

      </div>

      {/* Navegação de tabs internas */}
      <div className="flex border-b border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setSubTab("receitas")}
          className={`px-5 py-3 text-xs font-semibold border-b-2 -mb-2-px transition-all flex items-center gap-1.5 ${
            subTab === "receitas" 
              ? "border-indigo-600 text-indigo-600 dark:text-white font-bold" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Receitas (Contratos e Cobranças)
        </button>
        <button
          onClick={() => setSubTab("despesas")}
          className={`px-5 py-3 text-xs font-semibold border-b-2 -mb-2-px transition-all flex items-center gap-1.5 ${
            subTab === "despesas" 
              ? "border-indigo-600 text-indigo-600 dark:text-white font-bold" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <TrendingDown className="w-4 h-4" /> Despesas do Estúdio
        </button>
        <button
          onClick={() => setSubTab("dre")}
          className={`px-5 py-3 text-xs font-semibold border-b-2 -mb-2-px transition-all flex items-center gap-1.5 ${
            subTab === "dre" 
              ? "border-indigo-600 text-indigo-600 dark:text-white font-bold" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Layers className="w-4 h-4" /> DRE Simplificado e Caixa
        </button>
      </div>

      {/* TAB CONTENTS */}
      {subTab === "receitas" && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Lista de Recebíveis Ativos</h3>
            
            {/* Filter tags inside recipes */}
            <div className="flex gap-1">
              {(["Todos", "Pago", "Parcial", "Em aberto", "Atrasado"] as const).map(flt => (
                <button
                  key={flt}
                  onClick={() => setInvoiceFilter(flt)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-sm border ${
                    invoiceFilter === flt
                      ? "bg-slate-900 border-slate-900 text-white dark:bg-slate-700 dark:border-slate-700"
                      : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {flt}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-slate-400 border-b border-slate-100 dark:border-slate-700 uppercase tracking-wider text-[10px] font-semibold">
                  <th className="p-3">Cliente / Evento</th>
                  <th className="p-3">Valor Total</th>
                  <th className="p-3">Recebido</th>
                  <th className="p-3">Forma de Pagto</th>
                  <th className="p-3">Vencimento</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700 font-sans">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                    <td className="p-3">
                      <p className="font-semibold text-slate-800 dark:text-white">{inv.clientName}</p>
                      {inv.eventTitle && <p className="text-[10px] text-slate-400">{inv.eventTitle}</p>}
                    </td>
                    <td className="p-3 font-semibold font-mono">R$ {inv.amount.toLocaleString("pt-BR")}</td>
                    <td className="p-3 font-mono text-emerald-600 font-semibold">
                      R$ {inv.amountReceived.toLocaleString("pt-BR")}
                    </td>
                    <td className="p-3 text-slate-500">
                      {inv.paymentMethod} ({inv.installmentsCount}x)
                    </td>
                    <td className="p-3 text-slate-500">{new Date(inv.dueDate + "T00:00:00").toLocaleDateString("pt-BR")}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === "Pago" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                        inv.status === "Parcial" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                        "bg-rose-50 text-rose-700 border border-rose-100"
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {inv.status !== "Pago" && (
                        <button
                          onClick={() => {
                            // Simula recebimento integral da fatura
                            onEditInvoice(inv.id, { 
                              amountReceived: inv.amount, 
                              status: "Pago" 
                            });
                          }}
                          className="text-[10px] bg-slate-900 hover:bg-black text-white px-2 py-1 rounded-sm font-semibold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Liquidar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "despesas" && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Despesas e Custos Fixos/Variáveis</h3>

            {/* Filter tags inside expenses */}
            <div className="flex gap-1">
              {(["Todos", "Pago", "A pagar"] as const).map(flt => (
                <button
                  key={flt}
                  onClick={() => setExpenseFilter(flt)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-sm border ${
                    expenseFilter === flt
                      ? "bg-slate-900 border-slate-900 text-white dark:bg-slate-700"
                      : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {flt}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-slate-400 border-b border-slate-100 dark:border-slate-700 uppercase tracking-wider text-[10px] font-semibold">
                  <th className="p-3">Descrição</th>
                  <th className="p-3">Valor</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3">Vencimento</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700 font-sans">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                    <td className="p-3">
                      <p className="font-semibold text-slate-800 dark:text-white">{exp.description}</p>
                      {exp.notes && <p className="text-[10px] text-slate-400">{exp.notes}</p>}
                    </td>
                    <td className="p-3 font-semibold text-rose-600 font-mono">R$ {exp.amount.toLocaleString("pt-BR")}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-sm border text-[10px]">
                        {exp.category}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{new Date(exp.dueDate + "T00:00:00").toLocaleDateString("pt-BR")}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        exp.status === "Pago" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}>
                        {exp.status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-1 shrink-0">
                      {exp.status === "A pagar" && (
                        <button
                          onClick={() => {
                            onEditExpense(exp.id, { status: "Pago", paymentDate: new Date().toISOString().split('T')[0] });
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] px-2 py-1 rounded-sm font-semibold"
                        >
                          Marcar Pago
                        </button>
                      )}
                      {(userRole === "Administrador" || userRole === "Financeiro") && (
                        <button
                          onClick={() => {
                            if (confirm("Quer mesmo apagar esta despesa?")) {
                              onDeleteExpense(exp.id);
                            }
                          }}
                          className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-md"
                          title="Apagar despesa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DRE Simplificado / Caixa */}
      {subTab === "dre" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Caixa demonstrativo table */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="font-semibold text-slate-950 dark:text-white text-base">Demonstrativo de Resultado (DRE Simplificado 2026)</h3>
            <p className="text-xs text-slate-400 mt-1">Análise consolidada baseada na competência contratada vs caixa realizado.</p>

            <div className="space-y-3 pt-3 border-t text-xs">
              
              <div className="flex justify-between font-semibold border-b pb-2">
                <span className="text-slate-600 dark:text-slate-300">Receita Operacional Bruta (CONTRATOS)</span>
                <span className="text-right text-slate-900 dark:text-white font-mono">R$ {totalRecebiveisGeral.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
              </div>

              <div className="flex justify-between pl-4 text-slate-500 border-b pb-2">
                <span>(-) Custos Variáveis (Impostos, combustível, freelancers, marketing)</span>
                <span className="text-right text-rose-500 font-mono">
                  - R$ {(despesaTotalCalculada).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between font-bold text-sm bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-lg">
                <span className="text-slate-800 dark:text-white">LUCRO NET PREVISTO (Com margem futura)</span>
                <span className={`text-right font-mono ${lucroPrevistoDRE >= 0 ? "text-indigo-700 dark:text-indigo-300" : "text-rose-600"}`}>
                  R$ {lucroPrevistoDRE.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between font-semibold border-b pt-4 pb-2">
                <span className="text-slate-600 dark:text-slate-300">RECEITA EFETIVAMENTE RECEBIDA (CAIXA)</span>
                <span className="text-right text-emerald-600 font-mono">R$ {totalRecebidoDinheiro.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
              </div>

              <div className="flex justify-between pl-4 text-slate-500 border-b pb-2">
                <span>(-) Despesas Físicas Efetivamente Pagas</span>
                <span className="text-right text-rose-500 font-mono">- R$ {despesaPaga.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
              </div>

              <div className="flex justify-between font-bold text-sm bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg">
                <span className="text-slate-800 dark:text-emerald-300">LUCRO EFETIVO REALIZADO (CAIXA REAL)</span>
                <span className="text-right text-emerald-700 dark:text-emerald-400 font-mono">R$ {lucroRealizadoDRE.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
              </div>

            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-4">
            <h4 className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-slate-400">Distribuição de Despesas</h4>
            
            {/* simple SVG layout displaying metrics inside */}
            <div className="space-y-3">
              {Object.keys(despesasPorCategoriaArr).map(catName => {
                const valor = despesasPorCategoriaArr[catName];
                const pct = despesaTotalCalculada > 0 ? (valor / despesaTotalCalculada) * 100 : 0;
                
                return (
                  <div key={catName} className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                      <span className="font-medium">{catName}</span>
                      <span className="font-bold">{pct.toFixed(0)}% (R$ {valor})</span>
                    </div>
                    {/* Visual Bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5">
                      <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
              {Object.keys(despesasPorCategoriaArr).length === 0 && (
                <p className="text-xs text-slate-400 italic">Sem custos lançados para exibir análise de categorias.</p>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Model: Add Receita Modal */}
      {isReceitaOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-700 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Registrar Fatura / Cobrança
              </h2>
              <button onClick={() => setIsReceitaOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Trash2 className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateReceita} className="space-y-3 text-xs">
              <div>
                <label className="block mb-1 font-semibold">Cliente *</label>
                <select
                  required
                  value={rClientId}
                  onChange={(e) => setRClientId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md"
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1 font-semibold">Trabalho Vinculado (Opcional)</label>
                <select
                  value={rEventId}
                  onChange={(e) => setREventId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md"
                >
                  <option value="">Nenhum</option>
                  {events.map(ev => (
                    <option key={ev.id} value={ev.id}>{ev.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 font-semibold">Pacote total (R$)</label>
                  <input
                    type="number"
                    value={rAmount}
                    onChange={(e) => setRAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md"
                  />
                </div>

                <div>
                  <label className="block mb-1 font-semibold">Parcelas</label>
                  <input
                    type="number"
                    value={rInstallments}
                    onChange={(e) => setRInstallments(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 font-semibold">Método de Pgto</label>
                  <input
                    type="text"
                    value={rMethod}
                    onChange={(e) => setRMethod(e.target.value)}
                    placeholder="Pix, Cartão, Boleto"
                    className="w-full bg-slate-50 border p-2 rounded-md"
                  />
                </div>

                <div>
                  <label className="block mb-1 font-semibold">Status de Entrada</label>
                  <select
                    value={rStatus}
                    onChange={(e) => setRStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border p-2 rounded-md"
                  >
                    <option value="Em aberto">Em aberto</option>
                    <option value="Parcial">Sinal Pago (Parcial)</option>
                    <option value="Pago">Totalmente Pago (Quitado)</option>
                    <option value="Atrasado">Atrasado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-semibold">Data de Vencimento</label>
                <input
                  type="date"
                  value={rDueDate}
                  onChange={(e) => setRDueDate(e.target.value)}
                  className="w-full bg-slate-50 border p-2 rounded-md"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsReceitaOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-md font-medium"
                >
                  Confirmar Receita
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Model: Add Despesa Modal */}
      {isDespesaOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-700 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3 font-sans">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-rose-500" />
                Registrar Despesas e Desembolsos
              </h2>
              <button onClick={() => setIsDespesaOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDespesa} className="space-y-3 text-xs">
              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Descrição / Fornecedor *</label>
                <input
                  required
                  type="text"
                  value={dDescription}
                  onChange={(e) => setDDescription(e.target.value)}
                  placeholder="Ex: Aluguel de Lente 85mm"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Valor (R$) *</label>
                  <input
                    required
                    type="number"
                    value={dAmount}
                    onChange={(e) => setDAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                  />
                </div>

                <div>
                  <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Categoria</label>
                  <select
                    value={dCategory}
                    onChange={(e) => setDCategory(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                  >
                    <option value="Equipamentos">Equipamentos</option>
                    <option value="Combustível">Combustível</option>
                    <option value="Alimentação">Alimentação</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Impostos">Impostos</option>
                    <option value="Softwares">Softwares</option>
                    <option value="Freelancer">Freelancer</option>
                    <option value="Manutenção">Manutenção</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Vencimento</label>
                  <input
                    type="date"
                    value={dDueDate}
                    onChange={(e) => setDDueDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                  />
                </div>

                <div>
                  <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Situação</label>
                  <select
                    value={dStatus}
                    onChange={(e) => setDStatus(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                  >
                    <option value="A pagar">A pagar</option>
                    <option value="Pago">Pago</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Anotações Internas</label>
                <input
                  type="text"
                  value={dNotes}
                  onChange={(e) => setDNotes(e.target.value)}
                  placeholder="Ex: referente ao Casamento de Mariana"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsDespesaOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 rounded-md font-medium"
                >
                  Salvar Despesa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
