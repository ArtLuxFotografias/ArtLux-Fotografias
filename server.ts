import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  UserRole, User, Client, Event, ChecklistItem, ProjectCard, Contract, Proposal, Invoice, Expense, IntegrationSettings, AppFile, TeamMember, ActivityLog, PLAN_TEMPLATES
} from "./src/types.js";
import { createInitialTimeline, generateTimeline } from "./src/timelineService.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to persistent JSON database file
const dbPath = path.join(process.cwd(), "db-store.json");

// Define basic initial data for seeding
const defaultIntegrations: IntegrationSettings = {
  autentiqueToken: "aut_tok_849184591283abc90123ef",
  selpicsApiKey: "sel_key_77182912_pix",
  googleDriveFolderId: "1-abc_DriveRoot_PhotoFlow2026",
  whatsappEnabled: true,
  gmailEnabled: true
};

const defaultUsers: User[] = [
  { id: "u-1", name: "Artur Konzen", email: "artluxbykonzen@gmail.com", role: UserRole.ADMIN, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces", active: true },
  { id: "u-2", name: "Bruna Souza", email: "bruna.photographer@example.com", role: UserRole.PHOTOGRAPHER, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces", active: true },
  { id: "u-3", name: "Daniel Rocha", email: "daniel.editor@example.com", role: UserRole.EDITOR, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces", active: true },
  { id: "u-4", name: "Carla Mendes", email: "carla.financeiro@example.com", role: UserRole.FINANCIAL, avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=faces", active: true },
];

const defaultClients: Client[] = [
  {
    id: "c-1",
    name: "Mariana & Eduardo Costa",
    cpfCnpj: "482.910.380-12",
    phone: "(11) 98122-3849",
    whatsapp: "5511981223849",
    email: "mariana.costa26@example.com",
    address: "Rua das Flores, 450 - Jardins, São Paulo - SP",
    socialMedia: "instagram.com/mari_edu_wedding",
    birthDate: "1994-05-12",
    notes: "Noivos extremamente detalhistas. Preferem tons quentes e filmagem espontânea.",
    isRecurring: false,
    tags: ["Casamento", "Premium", "Indicado"],
    createdAt: "2026-01-10T10:00:00.000Z"
  },
  {
    id: "c-2",
    name: "Alícia Albuquerque",
    cpfCnpj: "109.489.123-00",
    phone: "(21) 97722-1920",
    whatsapp: "5521977221920",
    email: "alicia.albu@example.com",
    address: "Av. Atlântica, 1200, Ap 502 - Copacabana, Rio de Janeiro - RJ",
    socialMedia: "instagram.com/aliciaalbu",
    birthDate: "1991-11-20",
    notes: "Fez ensaio pessoal e de gestante. Adora fotos espontâneas ao ar livre.",
    isRecurring: true,
    tags: ["Ensaio", "Gestante", "Recorrente"],
    createdAt: "2026-02-15T14:30:00.000Z"
  },
  {
    id: "c-3",
    name: "InovaTech Soluções de TI",
    cpfCnpj: "12.345.678/0001-90",
    phone: "(11) 3290-4820",
    whatsapp: "551132904820",
    email: "contato@inovatech.com.br",
    address: "Av. Brigadeiro Faria Lima, 3500 - Itaim Bibi, São Paulo - SP",
    socialMedia: "linkedin.com/company/inovatech-ti",
    birthDate: "2018-08-01",
    notes: "Contato corporativo através de Amanda (RH). Foto institucional e cobertura de convenção anual.",
    isRecurring: true,
    tags: ["Corporativo", "Empresarial"],
    createdAt: "2026-03-01T09:00:00.000Z"
  }
];

const defaultEvents: Event[] = [
  {
    id: "e-1",
    clientId: "c-1",
    clientName: "Mariana & Eduardo Costa",
    title: "Casamento Mariana & Eduardo",
    type: "Casamento",
    date: "2026-07-18",
    time: "16:00",
    location: "Espaço GaliHouse",
    address: "Estrada dos Coqueiros, 2000 - Itapecerica da Serra - SP",
    price: 8500,
    assignedTeam: ["Bruna Souza", "Artur Konzen"],
    notes: "Cerimônia ao ar livre, pôr do sol. Requer 2 câmeras extras e drone.",
    status: "Contratado",
    createdAt: "2026-01-12T11:00:00.000Z"
  },
  {
    id: "e-2",
    clientId: "c-2",
    clientName: "Alícia Albuquerque",
    title: "Ensaio Gestante Ar Livre - Alícia",
    type: "Ensaio",
    date: "2026-06-25",
    time: "15:00",
    location: "Parque do Ibirapuera",
    address: "Av. Pedro Álvares Cabral - Vila Mariana, São Paulo - SP",
    price: 1500,
    assignedTeam: ["Bruna Souza"],
    notes: "Fotos próximas ao lago e sob as árvores do bambuzal.",
    status: "Finalizado",
    createdAt: "2026-02-18T15:00:00.000Z"
  },
  {
    id: "e-3",
    clientId: "c-3",
    clientName: "InovaTech Soluções de TI",
    title: "Convenção Anual InovaTech 2026",
    type: "Corporativo",
    date: "2026-08-10",
    time: "09:00",
    location: "Centro de Convenções Rebouças",
    address: "Av. Rebouças, 600 - Pinheiros, São Paulo - SP",
    price: 12000,
    assignedTeam: ["Artur Konzen", "Daniel Rocha"],
    notes: "Cobertura completa de painéis, credenciamento, coquetel e fotos de estúdio (headshots) de palestrantes.",
    status: "Negociação",
    createdAt: "2026-03-02T10:00:00.000Z"
  }
];

const checklistTemplates = {
  Casamento: [
    "Contrato assinado",
    "Entrada recebida",
    "Reunião final",
    "Equipamentos revisados",
    "Backup realizado",
    "Seleção enviada",
    "Edição concluída",
    "Entrega realizada"
  ],

  Ensaio: [
    "Contrato assinado",
    "Entrada recebida",
    "Evento confirmado",
    "Equipamentos revisados",
    "Backup realizado",
    "Seleção enviada",
    "Entrega realizada"
  ],

  Corporativo: [
    "Contrato assinado",
    "Briefing aprovado",
    "Equipe definida",
    "Evento realizado",
    "Backup realizado",
    "Entrega realizada"
  ]
};

function createChecklistForEvent(event: Event): ChecklistItem[] {
  const type = (event.type === "Casamento" || event.type === "Ensaio" || event.type === "Corporativo") ? event.type : "Casamento";
  const templates = checklistTemplates[type] || checklistTemplates.Casamento;
  return templates.map((label, idx) => ({
    id: `ch-${event.id}-${idx + 1}-${Math.floor(Math.random() * 10000)}`,
    eventId: event.id,
    label,
    completed: false
  }));
}

const initialChecklistItems: ChecklistItem[] = [];
defaultEvents.forEach((evt) => {
  const items = createChecklistForEvent(evt);
  items.forEach((item, idx) => {
    if (evt.id === "e-1" && idx < 2) item.completed = true;
    if (evt.id === "e-2") item.completed = true;
  });
  initialChecklistItems.push(...items);
});

const defaultProjectCards: ProjectCard[] = [
  {
    id: "p-1",
    eventId: "e-1",
    clientName: "Mariana & Eduardo Costa",
    eventTitle: "Casamento Mariana & Eduardo",
    eventType: "Casamento",
    date: "2026-07-18",
    stage: "Backup realizado",
    editorId: "u-3",
    selpicsStatus: "Não iniciado",
    selpicsSelectedCount: 0,
    googleDriveLink: "https://drive.google.com/drive/folders/1_e-1_mariana_eduard_wedding_2026",
    updatedAt: "2026-06-15T18:00:00.000Z"
  },
  {
    id: "p-2",
    eventId: "e-2",
    clientName: "Alícia Albuquerque",
    eventTitle: "Ensaio Gestante Ar Livre - Alícia",
    eventType: "Ensaio",
    date: "2026-06-25",
    stage: "Entrega realizada",
    editorId: "u-3",
    selpicsStatus: "Finalizado",
    selpicsSelectedCount: 45,
    googleDriveLink: "https://drive.google.com/drive/folders/1_e-2_alicia_albuquerque_ensaio",
    updatedAt: "2026-06-16T12:00:00.000Z"
  }
];

const defaultContracts: Contract[] = [
  {
    id: "con-1",
    eventId: "e-1",
    clientId: "c-1",
    clientName: "Mariana & Eduardo Costa",
    eventTitle: "Casamento Mariana & Eduardo",
    title: "Contrato de Prestação de Serviços Fotográficos - Wedding Premium",
    content: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS

CONTRATANTE: Mariana & Eduardo Costa
CONTRATADO: PhotoFlow Pro / Artur Konzen

CLÁUSULA 1: DO OBJETO
Este contrato tem como objeto a prestação de serviços de cobertura fotográfica profissional para o evento "Casamento Mariana & Eduardo", a realizar-se no dia 18/07/2026 às 16:00, no Espaço GaliHouse.

CLÁUSULA 2: DAS OBRIGAÇÕES DO FOTÓGRAFO
1. Entregar um acervo de no mínimo 600 fotos editadas e em alta resolução.
2. Cumprir com o horário pactuado, enviando uma equipe composta por 2 profissionais.

CLÁUSULA 3: DOS VALORES E PAGAMENTO
O valor total deste contrato é de R$ 8.500,00 (oito mil e quinhentos reais), a ser quitado em parcelas especificadas em fatura anexa.

CLÁUSULA 4: DOS DIREITOS AUTORAIS e USO DE IMAGEM
Fica autorizado o uso de imagens em portfólio digital para divulgação, exceto se por manifestação contrária expressa dos noivos.

São Paulo, 12 de Janeiro de 2026.
________________________________________
Contratado: Artur Konzen
________________________________________
Contratante: Mariana & Eduardo Costa`,
    status: "Assinado",
    autentiqueId: "doc-918239x-aut",
    documentUrl: "/api/contracts/pdf/con-1",
    signedAt: "2026-01-14T15:22:00.000Z",
    createdAt: "2026-01-12T11:15:00.000Z"
  }
];

const defaultProposals: Proposal[] = [
  {
    id: "prop-1",
    clientId: "c-3",
    clientName: "InovaTech Soluções de TI",
    title: "Proposta Cobertura Convenção InovaTech 2026",
    type: "Corporativo",
    value: 12000,
    details: "### Cobertura Profissional de Evento Corporativo\n\n- Cobertura de 2 dias de convenção\n- Mini-estúdio móvel para retratos institucionais de 25 executivos\n- Fotos de palestras, stands e coquetel de confraternização\n- Entrega de galeria digital em até 7 dias úteis\n- Todos os direitos de uso comercial liberados.",
    status: "Pendente",
    createdAt: "2026-06-10T14:00:00.000Z"
  }
];

const defaultInvoices: Invoice[] = [
  {
    id: "inv-1",
    clientId: "c-1",
    clientName: "Mariana & Eduardo Costa",
    eventId: "e-1",
    eventTitle: "Casamento Mariana & Eduardo",
    amount: 8500,
    amountReceived: 5000,
    paymentMethod: "Pix / Parcelado",
    installmentsCount: 3,
    dueDate: "2026-07-10",
    status: "Parcial",
    createdAt: "2026-01-14T10:00:00.000Z"
  },
  {
    id: "inv-2",
    clientId: "c-2",
    clientName: "Alícia Albuquerque",
    eventId: "e-2",
    eventTitle: "Ensaio Gestante Ar Livre - Alícia",
    amount: 1500,
    amountReceived: 1500,
    paymentMethod: "Pix",
    installmentsCount: 1,
    dueDate: "2026-06-20",
    status: "Pago",
    createdAt: "2026-02-18T15:30:00.000Z"
  },
  {
    id: "inv-3",
    clientId: "c-3",
    clientName: "InovaTech Soluções de TI",
    eventId: "e-3",
    eventTitle: "Convenção Anual InovaTech 2026",
    amount: 12000,
    amountReceived: 0,
    paymentMethod: "Boleto",
    installmentsCount: 2,
    dueDate: "2026-08-01",
    status: "Em aberto",
    createdAt: "2026-03-02T10:30:00.000Z"
  }
];

const defaultExpenses: Expense[] = [
  {
    id: "exp-1",
    description: "Anuidade Lightroom & Photoshop CC",
    amount: 85,
    category: "Softwares",
    status: "Pago",
    dueDate: "2026-06-10",
    paymentDate: "2026-06-10",
    notes: "Assinatura mensal Adobe Creative Cloud",
    createdAt: "2026-06-01T08:00:00.000Z"
  },
  {
    id: "exp-2",
    description: "Combustível Viagem de Alícia",
    amount: 120,
    category: "Combustível",
    status: "Pago",
    dueDate: "2026-06-25",
    paymentDate: "2026-06-25",
    notes: "Deslocamento até Parque do Ibirapuera",
    createdAt: "2026-06-25T17:00:00.000Z"
  },
  {
    id: "exp-3",
    description: "Contratação Fotógrafo Auxiliar (Freelancer) - Evento Mariana",
    amount: 800,
    category: "Freelancer",
    status: "A pagar",
    dueDate: "2026-07-18",
    notes: "Fotógrafo secundário (2º câmera) para cerimônia de casamento",
    createdAt: "2026-06-15T11:00:00.000Z"
  },
  {
    id: "exp-4",
    description: "Manutenção Preventiva Lente 24-70mm f2.8",
    amount: 450,
    category: "Manutenção",
    status: "Pago",
    dueDate: "2026-05-15",
    paymentDate: "2026-05-14",
    notes: "Limpeza de fungos e calibração de foco",
    createdAt: "2026-05-10T09:00:00.000Z"
  }
];

const defaultFiles: AppFile[] = [
  { id: "f-1", name: "Contrato_Mariana_Eduardo_Assinado.pdf", size: "1.2 MB", category: "Contrato", clientId: "c-1", clientName: "Mariana & Eduardo Costa", url: "#", createdAt: "2026-01-14T15:22:00.000Z" },
  { id: "f-2", name: "Briefing_Cenario_Gestante_Alicia.pdf", size: "450 KB", category: "Briefing", clientId: "c-2", clientName: "Alícia Albuquerque", url: "#", createdAt: "2026-02-18T16:00:00.000Z" },
  { id: "f-3", name: "Cronograma_Casamento_Flores.pdf", size: "850 KB", category: "Documento", clientId: "c-1", clientName: "Mariana & Eduardo Costa", url: "#", createdAt: "2026-06-10T11:00:00.000Z" },
  { id: "f-4", name: "Manual_De_Edicao_Editoria_Interno.pdf", size: "3.4 MB", category: "Arquivo interno", url: "#", createdAt: "2026-04-01T09:00:00.000Z" }
];

const defaultLogs: ActivityLog[] = [
  { id: "l-1", userId: "u-1", userName: "Artur Konzen", action: "Criou Cliente", details: "Adicionou Mariana & Eduardo Costa", timestamp: "2026-06-17T08:30:00-07:00" },
  { id: "l-2", userId: "u-1", userName: "Artur Konzen", action: "Criou Proposta", details: "InovaTech Soluções de TI - R$ 12.000,00", timestamp: "2026-06-17T09:12:00-07:00" },
  { id: "l-3", userId: "u-1", userName: "Artur Konzen", action: "Assinatura Sincronizada", details: "Contrato Mariana & Eduardo Costa atualizado para ASSINADO", timestamp: "2026-06-17T09:20:00-07:00" }
];

// Memory Data Structure
let DB = {
  integrations: defaultIntegrations,
  users: defaultUsers,
  clients: defaultClients,
  events: defaultEvents,
  checklistItems: initialChecklistItems,
  projectCards: defaultProjectCards,
  contracts: defaultContracts,
  proposals: defaultProposals,
  invoices: defaultInvoices,
  expenses: defaultExpenses,
  files: defaultFiles,
  logs: defaultLogs,
  timelineHistory: [] as any[]
};

// Check if db storage exists
function loadDB() {
  try {
    if (fs.existsSync(dbPath)) {
      const parsed = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
      DB = { ...DB, ...parsed };
      console.log("Banco de dados carregado com sucesso do disco.");
    } else {
      saveToDisk();
      console.log("Banco de dados inicial gravado.");
    }

    // Ensure timelineHistory is initialized
    if (!DB.timelineHistory) {
      DB.timelineHistory = [];
    }

    // Ensure all existing events have a computed portalTimeline and default workflowSettings
    DB.events.forEach(evt => {
      if (!evt.workflowSettings) {
        evt.workflowSettings = PLAN_TEMPLATES.prata;
      }
      if (!evt.portalTimeline) {
        // Initialize with default template dates based on event date
        evt.portalTimeline = createInitialTimeline(evt.date, evt.workflowSettings);
      }
    });

  } catch (error) {
    console.error("Erro ao carregar banco de dados", error);
  }
}

function saveToDisk() {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(DB, null, 2), "utf-8");
  } catch (error) {
    console.error("Erro ao salvar banco de dados", error);
  }
}

loadDB();

// HELPER: add log
function logAction(userId: string, userName: string, action: string, details: string) {
  const newLog: ActivityLog = {
    id: "l-" + Date.now(),
    userId,
    userName,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  DB.logs.unshift(newLog);
  if (DB.logs.length > 100) DB.logs.pop(); // limit log list size
  saveToDisk();
}

// REST API DEFINITIONS

// Logged User State simulation (for RBAC testing)
let currentUserSession: { user: User } = {
  user: DB.users[0] // Default Admin
};

app.get("/api/auth/me", (req, res) => {
  res.json(currentUserSession);
});

app.post("/api/auth/switch-role", (req, res) => {
  const { userId } = req.body;
  const found = DB.users.find(u => u.id === userId);
  if (found) {
    currentUserSession.user = found;
    logAction(found.id, found.name, "Troca de Papel", `Mudou papel para ${found.role}`);
    res.json({ success: true, user: found });
  } else {
    res.status(404).json({ error: "Usuário não encontrado" });
  }
});

app.get("/api/users", (req, res) => {
  res.json(DB.users);
});

// Clients API
app.get("/api/clients", (req, res) => {
  res.json(DB.clients);
});

app.post("/api/clients", (req, res) => {
  const newClient: Client = {
    id: "c-" + Date.now(),
    createdAt: new Date().toISOString(),
    ...req.body
  };
  DB.clients.push(newClient);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Criou Cliente", newClient.name);
  res.status(201).json(newClient);
});

app.put("/api/clients/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.clients.findIndex(c => c.id === id);
  if (index !== -1) {
    DB.clients[index] = { ...DB.clients[index], ...req.body };
    saveToDisk();
    logAction(currentUserSession.user.id, currentUserSession.user.name, "Editou Cliente", DB.clients[index].name);
    res.json(DB.clients[index]);
  } else {
    res.status(404).json({ error: "Cliente não encontrado" });
  }
});

app.delete("/api/clients/:id", (req, res) => {
  const id = req.params.id;
  DB.clients = DB.clients.filter(c => c.id !== id);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Deletou Cliente", id);
  res.json({ success: true });
});

// Events API
app.get("/api/events", (req, res) => {
  const today = new Date();
  let updated = false;
  DB.events.forEach(event => {
    const eventDate = new Date(event.date);
    if (eventDate < today && event.status === "Contratado") {
      event.status = "Evento Realizado";
      updated = true;
    }
  });
  if (updated) {
    saveToDisk();
  }
  res.json(DB.events);
});

app.post("/api/events", (req, res) => {
  const eventId = "e-" + Date.now();
  const client = DB.clients.find(c => c.id === req.body.clientId);
  
  const planKey = (req.body.plan || "prata") as "bronze" | "prata" | "ouro";
  const workflowSettings = PLAN_TEMPLATES[planKey] || PLAN_TEMPLATES.prata;
  const portalTimeline = createInitialTimeline(req.body.date, workflowSettings);

  const newEvent: Event = {
    id: eventId,
    clientName: client ? client.name : "Desconhecido",
    createdAt: new Date().toISOString(),
    ...req.body,
    workflowSettings,
    portalTimeline
  };
  
  DB.events.push(newEvent);
  
  // Create Checklist items for this new event automatically using createChecklistForEvent helper
  const checklistsForThis = createChecklistForEvent(newEvent);
  DB.checklistItems.push(...checklistsForThis);

  // If status is "Contratado" or progressed, add Project Card to Production Kanban
  const newCard: ProjectCard = {
    id: "p-" + Date.now(),
    eventId: eventId,
    clientName: client ? client.name : "Desconhecido",
    eventTitle: newEvent.title,
    eventType: newEvent.type,
    date: newEvent.date,
    stage: "Evento realizado",
    selpicsStatus: "Não iniciado",
    selpicsSelectedCount: 0,
    googleDriveLink: `https://drive.google.com/drive/folders/dir-${eventId}`,
    updatedAt: new Date().toISOString()
  };
  DB.projectCards.push(newCard);

  // Create an automatic invoice
  const newInvoice: Invoice = {
    id: "inv-" + Date.now(),
    clientId: newEvent.clientId,
    clientName: newEvent.clientName,
    eventId,
    eventTitle: newEvent.title,
    amount: newEvent.price,
    amountReceived: 0,
    paymentMethod: "A combinar",
    installmentsCount: 1,
    dueDate: newEvent.date,
    status: "Em aberto",
    createdAt: new Date().toISOString()
  };
  DB.invoices.push(newInvoice);

  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Criou Evento", newEvent.title);
  res.status(201).json(newEvent);
});

app.put("/api/events/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.events.findIndex(e => e.id === id);
  if (index !== -1) {
    const old = DB.events[index];
    DB.events[index] = { ...old, ...req.body };
    saveToDisk();
    logAction(currentUserSession.user.id, currentUserSession.user.name, "Editou Evento", DB.events[index].title);
    res.json(DB.events[index]);
  } else {
    res.status(404).json({ error: "Evento não encontrado" });
  }
});

app.get("/api/events/:id/timeline-history", (req, res) => {
  const eventId = req.params.id;
  const history = DB.timelineHistory?.filter((h: any) => h.eventId === eventId) || [];
  res.json(history);
});

app.post("/api/events/:id/recalculate", (req, res) => {
  const id = req.params.id;
  const eventIndex = DB.events.findIndex(e => e.id === id);
  if (eventIndex === -1) {
    return res.status(404).json({ error: "Evento não encontrado" });
  }

  const event = DB.events[eventIndex];
  const oldTimeline = event.portalTimeline;
  const reason = req.body.reason || "Automatic recalculation";
  const changedBy = currentUserSession.user.name || "Sistema";

  const prevSel = oldTimeline?.estimatedSelectionDate || "Não definido";
  const prevEdit = oldTimeline?.estimatedEditingDate || "Não definido";
  const prevDel = oldTimeline?.estimatedDeliveryDate || "Não definido";

  // Apply workflow settings if changed in request
  if (req.body.workflowSettings) {
    event.workflowSettings = req.body.workflowSettings;
  }
  // Apply timeline overrides if changed in request
  if (req.body.timelineOverrides !== undefined) {
    event.timelineOverrides = req.body.timelineOverrides;
  }

  // Recalculate original/standard dates using the service
  const generated = generateTimeline(
    event.date,
    event.workflowSettings || PLAN_TEMPLATES.prata,
    event.portalTimeline
  );

  // Set the portal timeline to the generated one
  event.portalTimeline = generated;

  if (!DB.timelineHistory) {
    DB.timelineHistory = [];
  }

  const changes: any[] = [];

  const newSel = generated.estimatedSelectionDate || "Não definido";
  const newEdit = generated.estimatedEditingDate || "Não definido";
  const newDel = generated.estimatedDeliveryDate || "Não definido";

  if (prevSel !== newSel && prevSel !== "Não definido") {
    changes.push({
      id: "th-" + Date.now() + "-sel-" + Math.floor(Math.random() * 1000),
      eventId: id,
      oldDate: prevSel,
      newDate: newSel,
      step: "Prazo de Seleção",
      reason,
      changedAt: new Date().toISOString(),
      changedBy
    });
  }

  if (prevEdit !== newEdit && prevEdit !== "Não definido") {
    changes.push({
      id: "th-" + Date.now() + "-edit-" + Math.floor(Math.random() * 1000),
      eventId: id,
      oldDate: prevEdit,
      newDate: newEdit,
      step: "Prazo de Edição",
      reason,
      changedAt: new Date().toISOString(),
      changedBy
    });
  }

  if (prevDel !== newDel && prevDel !== "Não definido") {
    changes.push({
      id: "th-" + Date.now() + "-del-" + Math.floor(Math.random() * 1000),
      eventId: id,
      oldDate: prevDel,
      newDate: newDel,
      step: "Prazo de Entrega Final",
      reason,
      changedAt: new Date().toISOString(),
      changedBy
    });
  }

  // Check manual overrides changes
  if (req.body.timelineOverrides) {
    const ov = req.body.timelineOverrides;
    const oldOv = event.timelineOverrides || {};
    if (ov.selectionDateOverride !== oldOv.selectionDateOverride) {
      changes.push({
        id: "th-" + Date.now() + "-ov-sel-" + Math.floor(Math.random() * 1000),
        eventId: id,
        oldDate: oldOv.selectionDateOverride || "Nenhum",
        newDate: ov.selectionDateOverride || "Removido",
        step: "Ajuste manual: data de seleção",
        reason,
        changedAt: new Date().toISOString(),
        changedBy
      });
    }
    if (ov.editingDateOverride !== oldOv.editingDateOverride) {
      changes.push({
        id: "th-" + Date.now() + "-ov-edit-" + Math.floor(Math.random() * 1000),
        eventId: id,
        oldDate: oldOv.editingDateOverride || "Nenhum",
        newDate: ov.editingDateOverride || "Removido",
        step: "Ajuste manual: data de edição",
        reason,
        changedAt: new Date().toISOString(),
        changedBy
      });
    }
    if (ov.deliveryDateOverride !== oldOv.deliveryDateOverride) {
      changes.push({
        id: "th-" + Date.now() + "-ov-del-" + Math.floor(Math.random() * 1000),
        eventId: id,
        oldDate: oldOv.deliveryDateOverride || "Nenhum",
        newDate: ov.deliveryDateOverride || "Removido",
        step: "Ajuste manual: data de entrega",
        reason,
        changedAt: new Date().toISOString(),
        changedBy
      });
    }
  }

  if (changes.length > 0) {
    DB.timelineHistory.push(...changes);
  }

  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Recalculou Cronograma", event.title);
  res.json({ event, changes });
});

app.delete("/api/events/:id", (req, res) => {
  const id = req.params.id;
  DB.events = DB.events.filter(e => e.id !== id);
  DB.checklistItems = DB.checklistItems.filter(ch => ch.eventId !== id);
  DB.projectCards = DB.projectCards.filter(p => p.eventId !== id);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Deletou Evento", id);
  res.json({ success: true });
});

// Checklist Items API
app.get("/api/checklists/:eventId", (req, res) => {
  const eventId = req.params.eventId;
  const items = DB.checklistItems.filter(ch => ch.eventId === eventId);
  res.json(items);
});

app.put("/api/checklists/item/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.checklistItems.findIndex(ch => ch.id === id);
  if (index !== -1) {
    DB.checklistItems[index].completed = req.body.completed;
    saveToDisk();
    res.json(DB.checklistItems[index]);
  } else {
    res.status(404).json({ error: "Item de checklist não encontrado" });
  }
});

app.post("/api/checklists/:eventId", (req, res) => {
  const eventId = req.params.eventId;
  const newItem: ChecklistItem = {
    id: "ch-" + Date.now(),
    eventId,
    label: req.body.label,
    completed: false
  };
  DB.checklistItems.push(newItem);
  saveToDisk();
  res.status(201).json(newItem);
});

// Production Project Cards API (Kanban)
app.get("/api/projects", (req, res) => {
  res.json(DB.projectCards);
});

app.put("/api/projects/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.projectCards.findIndex(p => p.id === id);
  if (index !== -1) {
    const old = DB.projectCards[index];
    DB.projectCards[index] = { 
      ...old, 
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    saveToDisk();
    logAction(currentUserSession.user.id, currentUserSession.user.name, "Estágio Kanban Alterado", `${old.eventTitle} -> ${req.body.stage || old.stage}`);
    res.json(DB.projectCards[index]);
  } else {
    res.status(440).json({ error: "Projeto não encontrado" });
  }
});

// Contracts API
app.get("/api/contracts", (req, res) => {
  res.json(DB.contracts);
});

app.post("/api/contracts", (req, res) => {
  const event = DB.events.find(e => e.id === req.body.eventId);
  const newContract: Contract = {
    id: "con-" + Date.now(),
    clientName: event ? event.clientName : "Desconhecido",
    eventTitle: event ? event.title : "Sem evento",
    createdAt: new Date().toISOString(),
    ...req.body
  };
  DB.contracts.push(newContract);

  // Auto-generate as a PDF in file central too
  const fileId = "f-" + Date.now();
  const fileItem: AppFile = {
    id: fileId,
    name: `${newContract.title.replace(/\s+/g, "_")}.pdf`,
    size: "128 KB",
    category: "Contrato",
    clientId: newContract.clientId,
    clientName: newContract.clientName,
    url: `/api/contracts/pdf/${newContract.id}`,
    createdAt: new Date().toISOString()
  };
  DB.files.push(fileItem);

  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Criou Contrato", newContract.title);
  res.status(201).json(newContract);
});

app.put("/api/contracts/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.contracts.findIndex(c => c.id === id);
  if (index !== -1) {
    const old = DB.contracts[index];
    DB.contracts[index] = { ...old, ...req.body };
    saveToDisk();
    res.json(DB.contracts[index]);
  } else {
    res.status(404).json({ error: "Contrato não encontrado" });
  }
});

// Simulated printable pdf download route
app.get("/api/contracts/pdf/:id", (req, res) => {
  const contract = DB.contracts.find(c => c.id === req.params.id);
  if (!contract) {
    return res.status(404).send("Contrato não encontrado");
  }
  
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.send(`--- PHOTOFLOW PRO PDF VIRTUAL COMPROVATIVO ---
ID DO DOCUMENTO: ${contract.id}
CONTRATO: ${contract.title}
CLIENTE: ${contract.clientName}
EVENTO: ${contract.eventTitle}
DATA DE EMISSÃO: ${contract.createdAt}
STATUS: ${contract.status}
AUTENTIQUE ASSINATURA ID: ${contract.autentiqueId || "Ainda não enviado para assinatura física"}

========================================================================

${contract.content}

========================================================================
ESTE DOCUMENTO É GERADO DIGITALMENTE PELA PLATAFORMA PHOTOFLOW PRO.`);
});

// Proposals API
app.get("/api/proposals", (req, res) => {
  res.json(DB.proposals);
});

app.post("/api/proposals", (req, res) => {
  const newProposal: Proposal = {
    id: "prop-" + Date.now(),
    createdAt: new Date().toISOString(),
    status: "Pendente",
    ...req.body
  };
  DB.proposals.push(newProposal);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Criou Orçamento", newProposal.title);
  res.status(201).json(newProposal);
});

app.put("/api/proposals/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.proposals.findIndex(p => p.id === id);
  if (index !== -1) {
    DB.proposals[index] = { ...DB.proposals[index], ...req.body };
    saveToDisk();
    res.json(DB.proposals[index]);
  } else {
    res.status(404).json({ error: "Orçamento não encontrado" });
  }
});

// Conversion "Converter Orçamento em Contrato e Criar Evento"
app.post("/api/proposals/:id/convert", (req, res) => {
  const id = req.params.id;
  const propIndex = DB.proposals.findIndex(p => p.id === id);
  if (propIndex === -1) {
    return res.status(404).json({ error: "Orçamento não encontrado" });
  }

  const proposal = DB.proposals[propIndex];
  proposal.status = "Convertido";

  // 1. Create a Wedding, Shoot or Event in Calendar
  const eventId = "e-" + Date.now();
  const newEvent: Event = {
    id: eventId,
    clientId: proposal.clientId,
    clientName: proposal.clientName,
    title: `Evento: ${proposal.title}`,
    type: proposal.type,
    date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now default
    time: "14:00",
    location: "A definir",
    address: "",
    price: proposal.value,
    assignedTeam: [currentUserSession.user.name],
    notes: `Convertido automaticamente a partir do Orçamento #${proposal.id}.\nDetalhes do orçamento:\n${proposal.details}`,
    status: "Contratado",
    createdAt: new Date().toISOString()
  };
  DB.events.push(newEvent);

  // 2. Create Checklist items
  const checklistsForThis = createChecklistForEvent(newEvent);
  DB.checklistItems.push(...checklistsForThis);

  // 3. Create Project Kanban card
  const newCard: ProjectCard = {
    id: "p-" + Date.now(),
    eventId: eventId,
    clientName: proposal.clientName,
    eventTitle: newEvent.title,
    eventType: newEvent.type,
    date: newEvent.date,
    stage: "Evento realizado",
    selpicsStatus: "Não iniciado",
    selpicsSelectedCount: 0,
    googleDriveLink: `https://drive.google.com/drive/folders/dir-${eventId}`,
    updatedAt: new Date().toISOString()
  };
  DB.projectCards.push(newCard);

  // 4. Create Contract rascunho
  const newContract: Contract = {
    id: "con-" + Date.now(),
    eventId: eventId,
    clientId: proposal.clientId,
    clientName: proposal.clientName,
    eventTitle: newEvent.title,
    title: `Contrato: ${proposal.title}`,
    content: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS\n\nCONTRATANTE: ${proposal.clientName}\nCONTRATADO: PhotoFlow Pro\n\nCLÁUSULA REAL:\nValor contratado de R$ ${proposal.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} para prestação do serviço do tipo ${proposal.type}.\n\nDetalhes do plano original:\n${proposal.details}`,
    status: "Rascunho",
    createdAt: new Date().toISOString()
  };
  DB.contracts.push(newContract);

  // 5. Create Financial Invoice
  const newInvoice: Invoice = {
    id: "inv-" + Date.now(),
    clientId: proposal.clientId,
    clientName: proposal.clientName,
    eventId,
    eventTitle: newEvent.title,
    amount: proposal.value,
    amountReceived: 0,
    paymentMethod: "Pix",
    installmentsCount: 1,
    dueDate: newEvent.date,
    status: "Em aberto",
    createdAt: new Date().toISOString()
  };
  DB.invoices.push(newInvoice);

  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Convertor Orçamento", `Convertido orçamento #${proposal.id} de R$ ${proposal.value}`);
  
  res.json({ success: true, eventId, contractId: newContract.id, invoiceId: newInvoice.id });
});

// Invoices API (Receitas)
app.get("/api/invoices", (req, res) => {
  res.json(DB.invoices);
});

app.post("/api/invoices", (req, res) => {
  const newInvoice: Invoice = {
    id: "inv-" + Date.now(),
    createdAt: new Date().toISOString(),
    amountReceived: 0,
    ...req.body
  };
  DB.invoices.push(newInvoice);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Adicionou Receita", `${newInvoice.clientName} - R$ ${newInvoice.amount}`);
  res.status(201).json(newInvoice);
});

app.put("/api/invoices/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.invoices.findIndex(inv => inv.id === id);
  if (index !== -1) {
    DB.invoices[index] = { ...DB.invoices[index], ...req.body };
    saveToDisk();
    res.json(DB.invoices[index]);
  } else {
    res.status(404).json({ error: "Receita não encontrada" });
  }
});

// Expenses API (Despesas)
app.get("/api/expenses", (req, res) => {
  res.json(DB.expenses);
});

app.post("/api/expenses", (req, res) => {
  const newExpense: Expense = {
    id: "exp-" + Date.now(),
    createdAt: new Date().toISOString(),
    ...req.body
  };
  DB.expenses.push(newExpense);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Lançou Despesa", `${newExpense.description} - R$ ${newExpense.amount}`);
  res.status(201).json(newExpense);
});

app.put("/api/expenses/:id", (req, res) => {
  const id = req.params.id;
  const index = DB.expenses.findIndex(exp => exp.id === id);
  if (index !== -1) {
    DB.expenses[index] = { ...DB.expenses[index], ...req.body };
    saveToDisk();
    res.json(DB.expenses[index]);
  } else {
    res.status(440).json({ error: "Despesa não encontrada" });
  }
});

app.delete("/api/expenses/:id", (req, res) => {
  const id = req.params.id;
  DB.expenses = DB.expenses.filter(e => e.id !== id);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Deletou Despesa", id);
  res.json({ success: true });
});

// files API (Central de Arquivos)
app.get("/api/files", (req, res) => {
  res.json(DB.files);
});

app.post("/api/files", (req, res) => {
  const newFile: AppFile = {
    id: "f-" + Date.now(),
    createdAt: new Date().toISOString(),
    url: "#",
    ...req.body
  };
  DB.files.push(newFile);
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Subiu arquivo", newFile.name);
  res.status(201).json(newFile);
});

app.delete("/api/files/:id", (req, res) => {
  const id = req.params.id;
  DB.files = DB.files.filter(f => f.id !== id);
  saveToDisk();
  res.json({ success: true });
});

// Integrations Settings API
app.get("/api/integrations", (req, res) => {
  res.json(DB.integrations);
});

app.put("/api/integrations", (req, res) => {
  DB.integrations = { ...DB.integrations, ...req.body };
  saveToDisk();
  logAction(currentUserSession.user.id, currentUserSession.user.name, "Atualizou Integrações", "Configurações de chaves de API salvas");
  res.json(DB.integrations);
});

// Action simulation logs API
app.get("/api/logs", (req, res) => {
  res.json(DB.logs);
});

// ---------------------------------------------------------------------
// WEBHOOK & THIRD PARTY SIMULATORS (Autentique, Selpics, Google Drive)
// ---------------------------------------------------------------------

// Autentique - Enviar para Assinatura (Simulado)
app.post("/api/integrations/autentique/send/:contractId", (req, res) => {
  const contractId = req.params.contractId;
  const index = DB.contracts.findIndex(c => c.id === contractId);
  if (index === -1) {
    return res.status(404).json({ error: "Contrato não encontrado" });
  }

  const contract = DB.contracts[index];
  contract.status = "Enviado";
  contract.autentiqueId = "aut-doc-" + Math.floor(Math.random() * 888888 + 111111);
  saveToDisk();

  logAction(currentUserSession.user.id, currentUserSession.user.name, "Enviou Autentique", `Contrato "${contract.title}" enviado para assinatura digital via Autentique`);

  // Simulate a webhook trigger 5 seconds later or immediate manual triggers
  res.json({ 
    success: true, 
    message: "Enviado com sucesso para o Autentique! Assinaturas pendentes.",
    autentiqueId: contract.autentiqueId,
    status: "Enviado"
  });
});

// Autentique - Simular webhook de Assinatura Completa do cliente!
app.post(["/api/integrations/autentique/webhook-simulate/:contractId", "/api/integrations/autentique/webhook/:contractId"], (req, res) => {
  const contractId = req.params.contractId;
  const index = DB.contracts.findIndex(c => c.id === contractId);
  if (index === -1) {
    return res.status(404).json({ error: "Contrato não encontrado" });
  }

  const contract = DB.contracts[index];
  contract.status = "Assinado";
  contract.signedAt = new Date().toISOString();

  // If contract becomes "Assinado", mark the event status as "Contratado"
  if (contract.status === "Assinado") {
    const event = DB.events.find(e => e.id === contract.eventId);
    if (event) {
      event.status = "Contratado";
    }
  }

  saveToDisk();

  // Also complete the corresponding event checklist "Contrato assinado"
  const checklists = DB.checklistItems.filter(ch => ch.eventId === contract.eventId && ch.label.toLowerCase().includes("contrato"));
  checklists.forEach(ch => { ch.completed = true; });

  logAction("system", "Autentique Webhook", "Webhook Recebido", `Contrato "${contract.title}" foi ASSINADO DIGITALMENTE pelo cliente!`);
  
  res.json({ success: true, status: "Assinado", signedAt: contract.signedAt });
});

// Selpics - Criar Galeria de Seleção de fotos (Simulado)
app.post("/api/integrations/selpics/create/:projectId", (req, res) => {
  const projectId = req.params.projectId;
  const index = DB.projectCards.findIndex(p => p.id === projectId);
  if (index === -1) {
    return res.status(404).json({ error: "Projeto não encontrado" });
  }

  const proj = DB.projectCards[index];
  proj.selpicsStatus = "Em andamento";
  proj.selpicsSelectedCount = 0;
  saveToDisk();

  logAction(currentUserSession.user.id, currentUserSession.user.name, "Galeria Selpics", `Criou galeria de seleção Selpics para ${proj.clientName}`);

  res.json({ success: true, selpicsStatus: "Em andamento", selpicsSelectedCount: 0 });
});

// Selpics - Simular conclusão de seleção de fotos pelo cliente
app.post("/api/integrations/selpics/simulate-complete/:projectId", (req, res) => {
  const projectId = req.params.projectId;
  const index = DB.projectCards.findIndex(p => p.id === projectId);
  if (index === -1) {
    return res.status(404).json({ error: "Projeto não encontrado" });
  }

  const proj = DB.projectCards[index];
  proj.selpicsStatus = "Finalizado";
  proj.selpicsSelectedCount = Math.floor(Math.random() * 40 + 20); // Simulates 20 to 60 selected photos
  proj.stage = "Seleção recebida"; // Kanban progresses
  saveToDisk();

  // Update event checklist: "Seleção enviada/recebida"
  const checklists = DB.checklistItems.filter(ch => ch.eventId === proj.eventId && ch.label.toLowerCase().includes("seleção"));
  checklists.forEach(ch => { ch.completed = true; });

  logAction("system", "Selpics API", "Seleção Concluída", `O cliente da galeria "${proj.eventTitle}" finalizou a seleção de ${proj.selpicsSelectedCount} fotos!`);

  res.json({ success: true, selpicsStatus: "Finalizado", selpicsSelectedCount: proj.selpicsSelectedCount, stage: "Seleção recebida" });
});

// Google Drive - Auto Organização de pastas (Simulado)
app.post("/api/integrations/gdrive/organize/:eventId", (req, res) => {
  const eventId = req.params.eventId;
  const event = DB.events.find(e => e.id === eventId);
  if (!event) {
    return res.status(404).json({ error: "Evento não encontrado" });
  }

  // Get date information
  const dateObj = new Date(event.date + "T00:00:00");
  const year = dateObj.getFullYear();
  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];
  const monthName = months[dateObj.getMonth()];

  const drivePath = `MOCK_DRIVE_ROOT/${year}/${monthName}/${event.clientName.replace(/\s+/g, "_")}/${event.title.replace(/\s+/g, "_")}`;
  
  // Update Project card Link
  const projIndex = DB.projectCards.findIndex(p => p.eventId === eventId);
  if (projIndex !== -1) {
    DB.projectCards[projIndex].googleDriveLink = `https://drive.google.com/drive/folders/mock-folder-${eventId}`;
    DB.projectCards[projIndex].stage = "Edição iniciada";
  }

  // Add mock file briefing or files
  const textFile: AppFile = {
    id: "f-" + Date.now(),
    name: `Briefing_${event.clientName.replace(/\s+/g, "_")}.pdf`,
    size: "180 KB",
    category: "Briefing",
    clientId: event.clientId,
    clientName: event.clientName,
    url: "#",
    createdAt: new Date().toISOString()
  };
  DB.files.push(textFile);
  saveToDisk();

  logAction("system", "Google Drive API", "Estrutura Criada", `Criada pasta no Google Drive: ${drivePath}`);

  res.json({ 
    success: true, 
    path: drivePath, 
    googleDriveLink: `https://drive.google.com/drive/folders/mock-folder-${eventId}`
  });
});

// ---------------------------------------------------------------------
// ASSISTENTE DE INTELIGÊNCIA ARTIFICIAL (GEMINI API)
// ---------------------------------------------------------------------

// Lazy initialised Gemini clients
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("A chave GEMINI_API_KEY do ambiente é necessária. Por favor configure nas Secrets do AI Studio.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return geminiClient;
}

app.post("/api/ai/generate", async (req, res) => {
  try {
    const { task, context } = req.body;
    let systemPrompt = "Você é um assistente profissional inteligente especialista em fotografia, atuando no mercado brasileiro. Entregue respostas completas em formato Markdown elegante, focado em negócios de fotografia profissional.";
    let prompt = "";

    switch (task) {
      case "generate-contract":
        prompt = `Gere um contrato jurídico completo de prestação de serviços fotográficos em português do Brasil.\nDados do cliente:\nNome: ${context.clientName || 'Cliente'}\nTipo de Evento: ${context.eventType || 'Ensaio/Casamento'}\nValor: R$ ${context.price || 'A combinar'}.\n\nFormate o contrato com cláusulas formais padrão (objeto, obrigações, valores, cancelamento, uso de imagem e foro do Brasil) de forma que pareça profissional pronto para assinar.`;
        break;
      case "generate-proposal":
        prompt = `Escreva uma proposta comercial altamente persuasiva e rica para o cliente ${context.clientName || 'Cliente'} sobre um serviço de "${context.eventType || 'Ensaio Fotográfico Personalizado'}".\nO contrato custa R$ ${context.price || '3.500,00'}.\nInclua seções como introdução emocionante sobre eternizar momentos, o que está incluso (horas de ensaio, equipamentos, entrega digital), bônus especiais de fechamento e instruções de investimento.`;
        break;
      case "instagram-caption":
        prompt = `Escreva 3 opções de legendas envolventes e modernas para o Instagram de um fotógrafo promovendo fotos do tipo "${context.eventType || 'Casamentos ou Ensaios'}". Adicione hashtags de fotografia muito usadas no Brasil (como #fotografia, #ensaiocasal, #fotografobr, etc.) e um convite para ação para clicar no link da Bio.`;
        break;
      case "client-message":
        prompt = `Escreva uma mensagem profissional extremamente educada para enviar via WhatsApp para o cliente ${context.clientName || 'Cliente'}.\nO objetivo é: ${context.objective || 'Notificar que a galeria de seleção de fotos no Selpics está pronta para escolha'}.\nMantenha um tom amigável, acolhedor e com emojis profissionais, incentivando-o na jornada.`;
        break;
      case "suggest-pricing":
        prompt = `Como consultor financeiro de negócios de fotografia profissionais, recomende preços ideais para um serviço de "${context.eventType || 'Casamento Premium'}" baseado no mercado atual brasileiro.\nHistórico do fotógrafo do estúdio: o ticket médio atual dele é de R$ ${context.averageTicket || '4.000,00'}.\nSugira preços para pacotes Básico (entrada de mercado), Intermediário (ideal para maior lucro) e Premium (alto valor) com justificativas práticas.`;
        break;
      case "auto-checklist":
        prompt = `Gere um checklist operacional detalhado de tarefas cronológicas recomendado para um evento do tipo "${context.eventType || 'Casamento'}" desde a captação até a pós-produção final.\nEntregue em formato de tópicos claros.`;
        break;
      default:
        prompt = `Responda a esta pergunta sobre negócios ou produção fotográfica:\n${task}`;
    }

    const ai = getGeminiClient();
    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    res.json({ text: result.text });
  } catch (err: any) {
    console.error("Erro no Gemini API:", err);
    res.status(500).json({ 
      error: "Erro ao gerar resposta com IA.", 
      details: err.message || "Verifique se a chave de API Gemini está configurada corretamente."
    });
  }
});

// Configure Vite middleware in development or static directory in production
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PhotoFlow Pro Backend] Running on http://localhost:${PORT}`);
  });
}

start();
