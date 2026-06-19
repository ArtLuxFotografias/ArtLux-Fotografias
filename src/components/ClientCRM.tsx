import React, { useState } from "react";
import { 
  Users, Search, Plus, Filter, Tag, Phone, Mail, MapPin, 
  Calendar, FileText, DollarSign, ExternalLink, CalendarDays,
  UserPlus, UserCheck, Trash2, Edit3, X
} from "lucide-react";
import { Client, Event, Contract, Invoice, Proposal } from "../types";

interface ClientCRMProps {
  clients: Client[];
  events: Event[];
  contracts: Contract[];
  invoices: Invoice[];
  proposals: Proposal[];
  onAddClient: (client: Omit<Client, "id" | "createdAt">) => void;
  onEditClient: (id: string, client: Partial<Client>) => void;
  onDeleteClient: (id: string) => void;
  userRole: string;
}

export default function ClientCRM({
  clients,
  events,
  contracts,
  invoices,
  proposals,
  onAddClient,
  onEditClient,
  onDeleteClient,
  userRole
}: ClientCRMProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("Todos");
  const [selectedClient, setSelectedClient] = useState<Client | null>(clients[0] || null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // New Client Form State
  const [newName, setNewName] = useState("");
  const [newCpfCnpj, setNewCpfCnpj] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newSocialMedia, setNewSocialMedia] = useState("");
  const [newBirthDate, setNewBirthDate] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [newIsRecurring, setNewIsRecurring] = useState(false);
  const [newTagsStr, setNewTagsStr] = useState("Casamento");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    onAddClient({
      name: newName,
      cpfCnpj: newCpfCnpj,
      phone: newPhone,
      whatsapp: newWhatsapp.replace(/\D/g, ""),
      email: newEmail,
      address: newAddress,
      socialMedia: newSocialMedia,
      birthDate: newBirthDate,
      notes: newNotes,
      isRecurring: newIsRecurring,
      tags: newTagsStr.split(",").map(t => t.trim()).filter(Boolean)
    });

    // Reset Form
    setNewName("");
    setNewCpfCnpj("");
    setNewPhone("");
    setNewWhatsapp("");
    setNewEmail("");
    setNewAddress("");
    setNewSocialMedia("");
    setNewBirthDate("");
    setNewNotes("");
    setNewIsRecurring(false);
    setNewTagsStr("Casamento");
    setIsAddOpen(false);
  };

  // Get unique tags across all clients
  const allTags = ["Todos", "Casamento", "Ensaio", "Corporativo", "Esportivo", "Gestante", "Recorrente", "Premium"];

  // Filter clients
  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.cpfCnpj.includes(searchTerm) ||
                          c.phone.includes(searchTerm);
    
    if (selectedTag === "Todos") return matchesSearch;
    return matchesSearch && c.tags.includes(selectedTag);
  });

  // Client variables for details
  const clientEvents = selectedClient ? events.filter(e => e.clientId === selectedClient.id) : [];
  const clientContracts = selectedClient ? contracts.filter(c => c.clientId === selectedClient.id) : [];
  const clientInvoices = selectedClient ? invoices.filter(inv => inv.clientId === selectedClient.id) : [];
  const clientProposals = selectedClient ? proposals.filter(p => p.clientId === selectedClient.id) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            CRM de Clientes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Gerencie contatos, histórico de ensaios, contratos vinculados, faturas e controle de conversões.
          </p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-medium transition-colors shadow-sm self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Novo Cliente
        </button>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Search & Client List */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Buscar por nome, e-mail, celular, CPF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white pl-9 pr-4 py-2 rounded-lg text-xs border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-700">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md transition-all ${
                  selectedTag === tag 
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" 
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-400"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Clients Map */}
          <div className="divide-y divide-slate-100 dark:divide-slate-700 space-y-1 max-h-[500px] overflow-y-auto pr-1">
            {filteredClients.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedClient(c)}
                className={`w-full text-left p-3 rounded-lg flex items-start justify-between gap-3 transition-colors ${
                  selectedClient?.id === c.id 
                    ? "bg-indigo-50/70 border-l-4 border-indigo-600 dark:bg-indigo-950/20" 
                    : "hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm text-slate-800 dark:text-white leading-tight">{c.name}</span>
                    {c.isRecurring && (
                      <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[9px] px-1.5 py-0.5 rounded-sm font-semibold">
                        Recorrente
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.email}</p>
                  
                  {/* Client badges */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {c.tags.map(tag => (
                      <span key={tag} className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[9px] px-1.5 py-0.2 rounded-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-xs text-slate-400 font-mono text-right shrink-0">
                  {c.phone ? c.phone.slice(-9) : ""}
                </div>
              </button>
            ))}

            {filteredClients.length === 0 && (
              <p className="text-center text-xs text-slate-400 p-8">Nenhum cliente correspondente.</p>
            )}
          </div>
        </div>

        {/* Right Column: Deep Detailed Visualizer */}
        <div className="lg:col-span-2 space-y-6">
          {selectedClient ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs space-y-6">
              
              {/* Header inside detail */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">{selectedClient.name}</h2>
                    <span className="bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs px-2 py-0.5 rounded-full font-medium">
                      ID: {selectedClient.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">Cliente cadastrado(a) em: {new Date(selectedClient.createdAt).toLocaleDateString("pt-BR")}</p>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => onEditClient(selectedClient.id, { isRecurring: !selectedClient.isRecurring })}
                    className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:text-indigo-600 dark:text-slate-400 hover:bg-slate-50 text-xs flex items-center gap-1"
                    title="Alternar Recorrente"
                  >
                    <UserCheck className="w-4 h-4" />
                    {selectedClient.isRecurring ? "Remover Recorrente" : "Tornar Recorrente"}
                  </button>
                  {userRole === "Administrador" && (
                    <button 
                      onClick={() => {
                        if (confirm("Quer mesmo apagar este cliente?")) {
                          onDeleteClient(selectedClient.id);
                          setSelectedClient(null);
                        }
                      }}
                      className="p-2 border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-lg text-xs"
                      title="Apagar cadastro"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Grid 2-cols: General info and observation notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* General Info list */}
                <div className="space-y-3 text-xs">
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Dados Principais de Contato</h3>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span>{selectedClient.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span>{selectedClient.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-400 w-16">CPF/CNPJ:</span>
                      <span>{selectedClient.cpfCnpj || "Não informado"}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                      <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <span>{selectedClient.address || "Sem endereço cadastrado"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-400 w-16">Data Nasc:</span>
                      <span>{selectedClient.birthDate ? new Date(selectedClient.birthDate).toLocaleDateString("pt-BR") : "Não informado"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Tag className="w-4 h-4 text-slate-400" />
                      <span className="font-medium text-slate-500">Redes:</span>
                      <a href={`https://${selectedClient.socialMedia}`} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline flex items-center gap-1">
                        {selectedClient.socialMedia || "Não informado"} <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Notes and Tags */}
                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl space-y-3">
                  <h3 className="font-semibold text-sm text-slate-800 dark:text-white">Observações e Briefings</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {selectedClient.notes || "Nenhuma observação cadastrada sobre este cliente."}
                  </p>

                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Etiquetas e Tags do Cliente</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedClient.tags.map(tag => (
                        <span key={tag} className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs px-2.5 py-0.5 rounded-full font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Historics Accordion: Events / Contracts / Invoices / Proposals */}
              <div className="border-t border-slate-100 dark:border-slate-700 pt-6">
                <h3 className="font-semibold text-slate-900 dark:text-white text-base mb-4">Dossiê e Histórico de Interações</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  
                  {/* Events Section */}
                  <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4 text-blue-500" />
                      Trabalhos Agendados ({clientEvents.length})
                    </h4>
                    {clientEvents.length > 0 ? (
                      <div className="space-y-2">
                        {clientEvents.map(e => (
                          <div key={e.id} className="text-xs border-b border-dashed border-slate-100 dark:border-slate-700 pb-2 last:border-0 last:pb-0 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-slate-700 dark:text-slate-300">{e.title}</p>
                              <p className="text-slate-500">{new Date(e.date + "T00:00:00").toLocaleDateString("pt-BR")} - {e.type}</p>
                            </div>
                            <span className="text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-600 px-2 py-0.5 rounded-md">{e.status}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">Nenhum evento registrado.</p>
                    )}
                  </div>

                  {/* Contracts Section */}
                  <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-purple-500" />
                      Contratos ({clientContracts.length})
                    </h4>
                    {clientContracts.length > 0 ? (
                      <div className="space-y-2">
                        {clientContracts.map(c => (
                          <div key={c.id} className="text-xs border-b border-dashed border-slate-100 dark:border-slate-700 pb-2 last:border-0 last:pb-0 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-slate-700 dark:text-slate-300 line-clamp-1">{c.title}</p>
                              <p className="text-slate-400">Criado em: {new Date(c.createdAt).toLocaleDateString("pt-BR")}</p>
                            </div>
                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                              c.status === "Assinado" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-amber-50 text-amber-700 border border-amber-100"
                            }`}>{c.status}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">Nenhum contrato ativo.</p>
                    )}
                  </div>

                  {/* Proposals History */}
                  <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-amber-500" />
                      Orçamentos ({clientProposals.length})
                    </h4>
                    {clientProposals.length > 0 ? (
                      <div className="space-y-2">
                        {clientProposals.map(p => (
                          <div key={p.id} className="text-xs border-b border-dashed border-slate-100 dark:border-slate-700 pb-2 last:border-0 last:pb-0 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-slate-700 dark:text-slate-300 line-clamp-1">{p.title}</p>
                              <p className="text-slate-400">Valor: R$ {p.value.toLocaleString("pt-BR")}</p>
                            </div>
                            <span className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded-md">{p.status}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">Nenhum orçamento pendente/enviado.</p>
                    )}
                  </div>

                  {/* Financial Invoices */}
                  <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-500" />
                      Pagamentos e Faturas ({clientInvoices.length})
                    </h4>
                    {clientInvoices.length > 0 ? (
                      <div className="space-y-2">
                        {clientInvoices.map(inv => (
                          <div key={inv.id} className="text-xs border-b border-dashed border-slate-100 dark:border-slate-700 pb-2 last:border-0 last:pb-0 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-slate-700 dark:text-slate-300">R$ {inv.amount.toLocaleString("pt-BR")}</p>
                              <p className="text-slate-400">Vencimento: {new Date(inv.dueDate + "T00:00:00").toLocaleDateString("pt-BR")}</p>
                            </div>
                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                              inv.status === "Pago" ? "bg-emerald-50 text-emerald-700" :
                              inv.status === "Parcial" ? "bg-amber-50 text-amber-700" :
                              "bg-rose-50 text-rose-700"
                            }`}>{inv.status}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">Sem registros financeiros.</p>
                    )}
                  </div>

                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-200 p-12 text-center rounded-xl">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Selecione um cliente na barra lateral para examinar seu dossiê completo.</p>
            </div>
          )}
        </div>

      </div>

      {/* Model: Add Client Form */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-700 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-500" />
                Registrar Novo Cliente
              </h2>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="grid grid-cols-2 gap-4 text-xs">
              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Nome Completo *</label>
                <input
                  required
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Amanda Castro Prado"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">CPF/CNPJ</label>
                <input
                  type="text"
                  value={newCpfCnpj}
                  onChange={(e) => setNewCpfCnpj(e.target.value)}
                  placeholder="Ex: 111.222.333-44"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">E-mail de contato *</label>
                <input
                  required
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="amanda@exemplo.com"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Telefone Fixo</label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="(11) 4002-8922"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">WhatsApp *</label>
                <input
                  required
                  type="text"
                  value={newWhatsapp}
                  onChange={(e) => setNewWhatsapp(e.target.value)}
                  placeholder="Ex: 5511999998888"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Endereço Residencial/Comercial</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="Ex: Av. Paulista, 1000 - Consolação"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Instagram ou Social Media</label>
                <input
                  type="text"
                  value={newSocialMedia}
                  onChange={(e) => setNewSocialMedia(e.target.value)}
                  placeholder="instagram.com/amanda_prad"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Data de Nascimento</label>
                <input
                  type="date"
                  value={newBirthDate}
                  onChange={(e) => setNewBirthDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Etiquetas (Separado por vírgula)</label>
                <input
                  type="text"
                  value={newTagsStr}
                  onChange={(e) => setNewTagsStr(e.target.value)}
                  placeholder="Ex: Casamento, Esportivo, Premium, Indicado"
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="col-span-2">
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Notas Adicionais do Briefing</label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  rows={3}
                  placeholder="Adicione preferências de maquiagem, poses preferidas..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                />
              </div>

              <div className="col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="chkRec"
                  checked={newIsRecurring}
                  onChange={(e) => setNewIsRecurring(e.target.checked)}
                  className="accent-indigo-600 h-4 w-4 rounded-sm"
                />
                <label htmlFor="chkRec" className="font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">Marcar como Cliente Recorrente</label>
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
                  Salvar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
