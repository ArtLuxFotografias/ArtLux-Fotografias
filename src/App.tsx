import React, { useState, useEffect } from "react";
import { 
  Camera, Users, Calendar, Coins, FileSignature, Layers, 
  DollarSign, FolderOpen, Sparkles, UserCheck, LogOut, RefreshCw, 
  Menu, Moon, Sun, AlertCircle, Info, Landmark, Play, Settings, Maximize2, Minimize2
} from "lucide-react";

import { 
  User, Client, Event, Contract, Proposal, Invoice, Expense, AppFile, ActivityLog, TeamMember 
} from "./types";

import Dashboard from "./components/Dashboard";
import ClientCRM from "./components/ClientCRM";
import Agenda from "./components/Agenda";
import Orcamentos from "./components/Orcamentos";
import Contratos from "./components/Contratos";
import ProducaoKanban from "./components/ProducaoKanban";
import Financeiro from "./components/Financeiro";
import PortalCliente from "./components/PortalCliente";
import AsistentIA from "./components/AsistentIA";
import CentralArquivos from "./components/CentralArquivos";
import ConfigNotificacoes from "./components/ConfigNotificacoes";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  // States for collections
  const [clients, setClients] = useState<Client[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [files, setFiles] = useState<AppFile[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Darkmode Toggle
  const [darkMode, setDarkMode] = useState(false);

  // Focus Mode Toggle
  const [focusMode, setFocusMode] = useState(false);

  // Initial loading fetch
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const resMe = await fetch("/api/auth/me");
      const meData = await resMe.json();
      setUser(meData.user);

      // Users/Crew list
      const resUsers = await fetch("/api/users");
      const usersData = await resUsers.json();
      setUsers(usersData);

      // Clients
      const resClients = await fetch("/api/clients");
      setClients(await resClients.json());

      // Events
      const resEvents = await fetch("/api/events");
      setEvents(await resEvents.json());

      // Contracts
      const resContracts = await fetch("/api/contracts");
      setContracts(await resContracts.json());

      // Proposals
      const resProposals = await fetch("/api/proposals");
      setProposals(await resProposals.json());

      // Invoices
      const resInvoices = await fetch("/api/invoices");
      setInvoices(await resInvoices.json());

      // Expenses
      const resExpenses = await fetch("/api/expenses");
      setExpenses(await resExpenses.json());

      // Files
      const resFiles = await fetch("/api/files");
      setFiles(await resFiles.json());

      // Activity logs
      const resLogs = await fetch("/api/logs");
      setLogs(await resLogs.json());

    } catch (err) {
      console.error("Erro ao sincronizar dados com o banco de dados:", err);
    } finally {
      setLoading(false);
    }
  };

  // Swapper for role simulation
  const handleSwitchRole = async (targetUserId: string) => {
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: targetUserId })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        // Refresh logging and lists
        const resLogs = await fetch("/api/logs");
        setLogs(await resLogs.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mutators: CRM Clients
  const handleAddClient = async (newClientData: Omit<Client, "id" | "createdAt">) => {
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClientData)
      });
      const added = await res.json();
      setClients(prev => [...prev, added]);
      fetchInitialData(); // reload log events
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClient = async (id: string, editData: Partial<Client>) => {
    try {
      const res = await fetch(`/api/clients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });
      const updated = await res.json();
      setClients(prev => prev.map(c => c.id === id ? updated : c));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteClient = async (id: string) => {
    try {
      await fetch(`/api/clients/${id}`, { method: "DELETE" });
      setClients(prev => prev.filter(c => c.id !== id));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Mutators: Agenda Events
  const handleAddEvent = async (newEventData: Omit<Event, "id" | "clientName" | "createdAt">) => {
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEventData)
      });
      const added = await res.json();
      setEvents(prev => [...prev, added]);
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditEvent = async (id: string, editData: Partial<Event>) => {
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });
      const updated = await res.json();
      setEvents(prev => prev.map(e => e.id === id ? updated : e));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRecalculateTimeline = async (id: string, body?: { workflowSettings?: any; timelineOverrides?: any; reason?: string }) => {
    try {
      const res = await fetch(`/api/events/${id}/recalculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body || {})
      });
      const data = await res.json();
      if (data.event) {
        setEvents(prev => prev.map(e => e.id === id ? data.event : e));
      }
      fetchInitialData();
      return data;
    } catch (err) {
      console.error(err);
      return { error: true };
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      await fetch(`/api/events/${id}`, { method: "DELETE" });
      setEvents(prev => prev.filter(e => e.id !== id));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Mutators: Financeiro Invoices
  const handleAddInvoice = async (newInvoiceData: Omit<Invoice, "id" | "createdAt" | "amountReceived">) => {
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newInvoiceData)
      });
      const added = await res.json();
      setInvoices(prev => [...prev, added]);
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditInvoice = async (id: string, editData: Partial<Invoice>) => {
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });
      const updated = await res.json();
      setInvoices(prev => prev.map(inv => inv.id === id ? updated : inv));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Mutators: Financeiro Expenses
  const handleAddExpense = async (newExpenseData: Omit<Expense, "id" | "createdAt">) => {
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newExpenseData)
      });
      const added = await res.json();
      setExpenses(prev => [...prev, added]);
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditExpense = async (id: string, editData: Partial<Expense>) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });
      const updated = await res.json();
      setExpenses(prev => prev.map(exp => exp.id === id ? updated : exp));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      setExpenses(prev => prev.filter(exp => exp.id !== id));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Mutators: Contratos
  const handleAddContract = async (newContractData: any) => {
    try {
      const res = await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newContractData)
      });
      const added = await res.json();
      setContracts(prev => [...prev, added]);
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditContract = async (id: string, editData: Partial<Contract>) => {
    try {
      const res = await fetch(`/api/contracts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });
      const updated = await res.json();
      setContracts(prev => prev.map(c => c.id === id ? updated : c));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Autentique / Webhook simulators
  const handleSendToAutentique = async (id: string) => {
    const res = await fetch(`/api/integrations/autentique/send/${id}`, { method: "POST" });
    const data = await res.json();
    fetchInitialData();
    return data;
  };

  const handleSimulateWebhook = async (id: string) => {
    const res = await fetch(`/api/integrations/autentique/webhook/${id}`, { method: "POST" });
    const data = await res.json();
    fetchInitialData();
    return data;
  };

  // Mutators: Proposals
  const handleAddProposal = async (newProposalData: any) => {
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProposalData)
      });
      const added = await res.json();
      setProposals(prev => [...prev, added]);
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditProposal = async (id: string, editData: Partial<Proposal>) => {
    try {
      const res = await fetch(`/api/proposals/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });
      const updated = await res.json();
      setProposals(prev => prev.map(p => p.id === id ? updated : p));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleConvertProposal = async (id: string) => {
    const res = await fetch(`/api/proposals/${id}/convert`, { method: "POST" });
    const data = await res.json();
    fetchInitialData();
    return data;
  };

  // Selpics Simulators
  const handleSimulateSelpicsCreate = async (cardId: string) => {
    const res = await fetch(`/api/integrations/selpics/create-selection/${cardId}`, { method: "POST" });
    const data = await res.json();
    fetchInitialData();
    return data;
  };

  const handleSimulateSelpicsComplete = async (cardId: string) => {
    const res = await fetch(`/api/integrations/selpics/simulate-complete/${cardId}`, { method: "POST" });
    const data = await res.json();
    fetchInitialData();
    return data;
  };

  const handleSimulateFolderOrganize = async (eventId: string) => {
    const res = await fetch(`/api/integrations/gdrive/organize/${eventId}`, { method: "POST" });
    const data = await res.json();
    fetchInitialData();
    return data;
  };

  // Central de Arquivos
  const handleAddFile = async (newFileData: any) => {
    try {
      const res = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newFileData)
      });
      const added = await res.json();
      setFiles(prev => [...prev, added]);
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFile = async (id: string) => {
    try {
      await fetch(`/api/files/${id}`, { method: "DELETE" });
      setFiles(prev => prev.filter(f => f.id !== id));
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Gemini API
  const handleGenerateAI = async (task: string, promptText: string) => {
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, prompt: promptText })
    });
    return await res.json();
  };

  // Kanban update stage
  const handleUpdateProjectStage = async (id: string, update: Partial<any>) => {
    try {
      await fetch(`/api/production/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update)
      });
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const navigationItems = [
    { id: "dashboard", label: "Painel Geral", icon: Camera },
    { id: "crm", label: "CRM Clientes", icon: Users },
    { id: "agenda", label: "Agenda", icon: Calendar },
    { id: "propostas", label: "Orçamentos", icon: Coins },
    { id: "contratos", label: "Contratos (Autentique)", icon: FileSignature },
    { id: "producao", label: "Produção (Kanban)", icon: Layers },
    { id: "financeiro", label: "Financeiro", icon: DollarSign },
    { id: "arquivos", label: "Central de Arquivos", icon: FolderOpen },
    { id: "portal", label: "Portal do Cliente", icon: UserCheck },
    { id: "assistente", label: "Assistente IA Gemini", icon: Sparkles },
    { id: "configuracoes", label: "Configurações", icon: Settings },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-700">PhotoFlow Pro está carregando o estúdio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans flex text-slate-800 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-slate-50"}`}>
      
      {/* SIDE NAVIGATION */}
      <aside className={`${focusMode ? "hidden" : "w-64"} bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col shrink-0`}>
        
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-indigo-500" />
            <span className="font-extrabold tracking-tight text-white font-sans text-base">PhotoFlow <span className="bg-indigo-600 px-1 py-0.5 rounded text-[10px] text-white">PRO</span></span>
          </div>
        </div>

        {/* Logged User Card / switch */}
        <div className="p-4 border-b border-slate-800 space-y-2">
          <div className="flex items-center gap-2.5">
            <img 
              className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/50" 
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&h=50&fit=crop"} 
              alt="Avatar" 
              referrerPolicy="no-referrer"
            />
            <div className="space-y-0.2 select-none">
              <p className="text-xs font-bold text-white truncate w-36">{user?.name}</p>
              <p className="text-[10px] text-slate-400 font-bold bg-slate-800 px-1.5 py-0.2 rounded inline-block uppercase">{user?.role}</p>
            </div>
          </div>

          {/* Quick RBAC Simulator switcher */}
          <div className="pt-2 text-[10px] space-y-1">
            <span className="text-slate-500 uppercase tracking-wider font-bold block">Simular Papel (RBAC):</span>
            <div className="flex flex-wrap gap-1">
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => handleSwitchRole(u.id)}
                  className={`text-[9px] px-1.5 py-0.5 rounded-sm font-semibold border ${
                    user?.id === u.id 
                      ? "bg-indigo-600/20 border-indigo-500 text-white" 
                      : "bg-slate-800/40 border-slate-850 hover:bg-slate-850 text-slate-300"
                  }`}
                  title={`Alternar para ${u.name}`}
                >
                  {u.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2.5 ${
                  activeTab === item.id
                    ? "bg-indigo-600 text-white font-bold"
                    : "hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer info/credits */}
        <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 space-y-1">
          <p className="font-semibold text-slate-400">PhotoFlow ERP & CRM v1.0</p>
          <p>© 2026 Inteligente & Integrado</p>
        </div>
      </aside>

      {/* MAIN CONTAINER WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Header */}
        <header className="border-b bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 py-3 px-6 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono">Sessão Simulada:</span>
            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-sm border border-indigo-100 uppercase">
              Permissão {user?.role}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Botão de Modo Foco */}
            <button
              onClick={() => setFocusMode(!focusMode)}
              className={`p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500 flex items-center gap-1.5 transition text-xs font-semibold ${
                focusMode 
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-500/20" 
                  : "border border-transparent"
              }`}
              title={focusMode ? "Sair do Modo Foco" : "Ativar Modo Foco (Ocultar Menu)"}
            >
              {focusMode ? (
                <>
                  <Minimize2 className="w-4 h-4 animate-pulse text-indigo-650 dark:text-indigo-400" />
                  <span className="hidden sm:inline">Normal</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Modo Foco</span>
                </>
              )}
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Dynamic content rendering depending on active tab */}
        <div className="p-6 md:p-8 flex-1 max-w-7xl mx-auto w-full">
          {activeTab === "dashboard" && (
            <Dashboard 
              events={events} 
              clients={clients} 
              invoices={invoices} 
              expenses={expenses} 
              logs={logs} 
              onNavigate={setActiveTab}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "crm" && (
            <ClientCRM
              clients={clients}
              events={events}
              contracts={contracts}
              invoices={invoices}
              proposals={proposals}
              onAddClient={handleAddClient}
              onEditClient={handleEditClient}
              onDeleteClient={handleDeleteClient}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "agenda" && (
            <Agenda
              events={events}
              clients={clients}
              onAddEvent={handleAddEvent}
              onEditEvent={handleEditEvent}
              onDeleteEvent={handleDeleteEvent}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "propostas" && (
            <Orcamentos
              proposals={proposals}
              clients={clients}
              onAddProposal={handleAddProposal}
              onEditProposal={handleEditProposal}
              onConvertProposal={handleConvertProposal}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "contratos" && (
            <Contratos
              contracts={contracts}
              events={events}
              clients={clients}
              onAddContract={handleAddContract}
              onEditContract={handleEditContract}
              onSendToAutentique={handleSendToAutentique}
              onSimulateWebhook={handleSimulateWebhook}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "producao" && (
            <ProducaoKanban
              events={events}
              onRecalculateTimeline={handleRecalculateTimeline}
              projects={events.map(e => {
                // Find or construct mock Kanban project cards for high-fidelity sync
                const card = proposals.find(p => p.clientId === e.clientId);
                return {
                  id: e.id,
                  eventId: e.id,
                  clientName: e.clientName,
                  eventTitle: e.title,
                  eventType: e.type,
                  date: e.date,
                  stage: (e.status === "Finalizado" ? "Entrega realizada" : 
                          e.status === "Em andamento" ? "Edição iniciada" : "Evento realizado") as any,
                  selpicsStatus: (e.type === "Casamento" ? "Em andamento" : "Finalizado") as any,
                  googleDriveLink: `https://drive.google.com/drive/folders/1_drive_${e.id}`,
                  selpicsSelectedCount: 24,
                  updatedAt: e.createdAt
                } as any;
              })}
              users={users}
              onUpdateProject={handleUpdateProjectStage}
              onSimulateSelpicsCreate={handleSimulateSelpicsCreate}
              onSimulateSelpicsComplete={handleSimulateSelpicsComplete}
              onSimulateFolderOrganize={handleSimulateFolderOrganize}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "financeiro" && (
            <Financeiro
              invoices={invoices}
              expenses={expenses}
              clients={clients}
              events={events}
              onAddInvoice={handleAddInvoice}
              onEditInvoice={handleEditInvoice}
              onAddExpense={handleAddExpense}
              onEditExpense={handleEditExpense}
              onDeleteExpense={handleDeleteExpense}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "arquivos" && (
            <CentralArquivos
              files={files}
              clients={clients}
              onAddFile={handleAddFile}
              onDeleteFile={handleDeleteFile}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "portal" && (
            <PortalCliente
              clients={clients}
              events={events}
              contracts={contracts}
              invoices={invoices}
              userRole={user?.role || "Geral"}
            />
          )}

          {activeTab === "assistente" && (
            <AsistentIA
              onGenerateAI={handleGenerateAI}
            />
          )}

          {activeTab === "configuracoes" && (
            <ConfigNotificacoes
              clients={clients}
              userRole={user?.role || "Geral"}
            />
          )}
        </div>

      </main>

    </div>
  );
}
