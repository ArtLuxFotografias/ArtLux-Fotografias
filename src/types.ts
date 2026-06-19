export enum UserRole {
  ADMIN = "Administrador",
  PHOTOGRAPHER = "Fotógrafo",
  EDITOR = "Editor",
  FINANCIAL = "Financeiro",
  ASSISTANT = "Assistente"
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  active: boolean;
}

export interface Client {
  id: string;
  name: string;
  cpfCnpj: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  socialMedia: string;
  birthDate: string;
  notes: string;
  isRecurring: boolean;
  tags: string[];
  createdAt: string;
}

export type EventType = "Casamento" | "Aniversário" | "Ensaio" | "Corporativo" | "Esportivo" | "Formatura" | "Outros";

export type EventStatus = "Lead" | "Orçamento enviado" | "Negociação" | "Contratado" | "Em andamento" | "Finalizado" | "Evento Realizado";

export interface Event {
  id: string;
  clientId: string;
  clientName: string; // for easier lookup
  title: string;
  type: EventType;
  date: string;
  time: string;
  location: string;
  address: string;
  price: number;
  assignedTeam: string[]; // names/IDs
  notes: string;
  status: EventStatus;
  createdAt: string;
  workflowSettings?: WorkflowSettings;
  portalTimeline?: ClientPortalTimeline;
  timelineOverrides?: TimelineOverrides;
}

export interface ChecklistItem {
  id: string;
  eventId: string;
  label: string;
  completed: boolean;
  dueDate?: string;
}

export type ProjectStage = 
  | "Evento realizado"
  | "Backup realizado"
  | "Seleção enviada"
  | "Seleção recebida"
  | "Edição iniciada"
  | "Edição concluída"
  | "Exportação"
  | "Entrega realizada";

export interface ProjectCard {
  id: string;
  eventId: string;
  clientName: string;
  eventTitle: string;
  eventType: EventType;
  date: string;
  stage: ProjectStage;
  editorId?: string;
  selpicsStatus?: "Não iniciado" | "Em andamento" | "Finalizado";
  selpicsSelectedCount?: number;
  googleDriveLink?: string;
  updatedAt: string;
}

export type ContractStatus = "Rascunho" | "Enviado" | "Assinado" | "Recusado";

export interface Contract {
  id: string;
  eventId: string;
  clientId: string;
  clientName: string;
  eventTitle: string;
  title: string;
  content: string; // Contract terms template/text
  status: ContractStatus;
  autentiqueId?: string;
  documentUrl?: string; // Autentique direct pdf link or internal link
  signedAt?: string;
  createdAt: string;
}

export interface Proposal {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  type: EventType;
  value: number;
  details: string; // custom markdown or rich text
  status: "Pendente" | "Aprovado" | "Recusado" | "Convertido";
  createdAt: string;
}

export interface Invoice {
  id: string;
  clientId: string;
  clientName: string;
  eventId?: string;
  eventTitle?: string;
  amount: number;
  amountReceived: number;
  paymentMethod: string;
  installmentsCount: number;
  dueDate: string;
  status: "Pago" | "Parcial" | "Em aberto" | "Atrasado";
  createdAt: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: "Equipamentos" | "Combustível" | "Alimentação" | "Marketing" | "Impostos" | "Softwares" | "Freelancer" | "Manutenção" | "Outros";
  status: "Pago" | "A pagar";
  dueDate: string;
  paymentDate?: string;
  notes?: string;
  createdAt: string;
}

export interface IntegrationSettings {
  autentiqueToken: string;
  selpicsApiKey: string;
  googleDriveFolderId: string;
  whatsappEnabled: boolean;
  gmailEnabled: boolean;
  
  // SMTP credentials / sender
  smtpHost?: string;
  smtpPort?: string;
  smtpUser?: string;
  senderName?: string;

  // Payment Reminder Notification
  paymentReminderEnabled?: boolean;
  paymentReminderDaysBefore?: number;
  paymentReminderSubject?: string;
  paymentReminderTemplate?: string;

  // Overdue Payment Notification
  paymentOverdueEnabled?: boolean;
  paymentOverdueDaysAfter?: number;
  paymentOverdueSubject?: string;
  paymentOverdueTemplate?: string;

  // Photo Selection Delivery Notification
  photoDeliveryEnabled?: boolean;
  photoDeliverySubject?: string;
  photoDeliveryTemplate?: string;

  // Contract Created / Sent Notification
  contractSentEnabled?: boolean;
  contractSentSubject?: string;
  contractSentTemplate?: string;
}

export interface AppFile {
  id: string;
  name: string;
  size: string;
  category: "Contrato" | "PDF" | "Briefing" | "Documento" | "Arquivo interno";
  clientId?: string;
  clientName?: string;
  url: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface TimelineEvent {
  id: string;
  clientId: string;
  eventId: string;
  type: string;
  description: string;
  createdAt: string;
}

export interface WorkflowSettings {
  nome?: string;
  prazoSelecaoDias: number;
  prazoEdicaoDias: number;
  prazoEntregaDias: number;
  permitePersonalizacaoPrazo?: boolean;
}

export interface TimelineStep {
  id: string;
  title: string;
  status: "completed" | "pending" | "in_progress";
  completedAt?: string;
  estimatedDate?: string;
}

export interface TimelineOverrides {
  selectionDateOverride?: string;
  editingDateOverride?: string;
  deliveryDateOverride?: string;
  notes?: string;
}

export interface TimelineHistory {
  id: string;
  eventId: string;
  oldDate: string;
  newDate: string;
  step: string;
  reason?: string;
  changedAt: string;
  changedBy: string;
}

export interface ClientPortalTimeline {
  eventDate: string;
  selectionSentDate?: string;
  selectionCompletedDate?: string;

  estimatedSelectionDate?: string;
  estimatedEditingDate?: string;
  estimatedDeliveryDate?: string;

  progress: number;

  steps: TimelineStep[];
}

export const PLAN_TEMPLATES = {
  bronze: {
    nome: "Plano Bronze",
    prazoSelecaoDias: 5,
    prazoEdicaoDias: 30,
    prazoEntregaDias: 5,
    permitePersonalizacaoPrazo: false
  },
  prata: {
    nome: "Plano Prata",
    prazoSelecaoDias: 4,
    prazoEdicaoDias: 20,
    prazoEntregaDias: 3,
    permitePersonalizacaoPrazo: false
  },
  ouro: {
    nome: "Plano Ouro",
    prazoSelecaoDias: 3,
    prazoEdicaoDias: 15,
    prazoEntregaDias: 2,
    permitePersonalizacaoPrazo: true
  }
};

export const COMPANY_SETTINGS = {
  cidade: "Toledo",
  portalNfse: "https://toledo.atende.net/", // Toledo municipal services portal for NFS-e
  empresa: "ArtLux Fotografias"
};


