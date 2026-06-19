import { WorkflowSettings, ClientPortalTimeline, TimelineStep, Event } from "./types";

/**
 * Helper to add days to a YYYY-MM-DD or DD/MM/YYYY date and return as YYYY-MM-DD
 */
export function addDays(dateStr: string, days: number): string {
  if (!dateStr) return "";
  
  let date: Date;
  
  // Detect DD/MM/YYYY format
  if (dateStr.includes("/")) {
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      date = new Date(year, month, day);
    } else {
      date = new Date();
    }
  } else {
    date = new Date(dateStr);
  }

  if (isNaN(date.getTime())) {
    date = new Date();
  }

  date.setDate(date.getDate() + days);
  
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formats a YYYY-MM-DD date to DD/MM/YYYY
 */
export function formatDateBR(dateStr: string): string {
  if (!dateStr) return "";
  // Check if already in DD/MM/YYYY
  if (dateStr.includes("/") && dateStr.split("/").length === 3) {
    return dateStr;
  }
  
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  return dateStr;
}

/**
 * Generates an initial or complete timeline state based on event date and workflow settings
 */
export function generateTimeline(
  eventDate: string,
  settings: WorkflowSettings,
  currentTimeline?: Partial<ClientPortalTimeline>
): ClientPortalTimeline {
  const evDateRaw = eventDate || new Date().toISOString().split("T")[0];
  
  // Dates calculation based on status/history flow
  const selectionSentDate = currentTimeline?.selectionSentDate || "";
  const selectionCompletedDate = currentTimeline?.selectionCompletedDate || "";

  // 1. Estimated Selection Limit
  // If selection already sent, deadline is selectionSentDate + prazoSelecaoDias.
  // Otherwise, it's eventDate + 3 days (buffer) + prazoSelecaoDias
  const estSelectionDate = selectionSentDate 
    ? addDays(selectionSentDate, settings.prazoSelecaoDias)
    : addDays(evDateRaw, 3 + settings.prazoSelecaoDias);

  // 2. Estimated Editing Completion Limit
  // If selection already completed, deadline is selectionCompletedDate + prazoEdicaoDias.
  // Otherwise, it's estSelectionDate + prazoEdicaoDias
  const estEditingDate = selectionCompletedDate
    ? addDays(selectionCompletedDate, settings.prazoEdicaoDias)
    : addDays(estSelectionDate, settings.prazoEdicaoDias);

  // 3. Estimated Final Delivery Limit
  const estDeliveryDate = addDays(estEditingDate, settings.prazoEntregaDias);

  // Build list of logical steps
  const steps: TimelineStep[] = [];

  // Step 1: Realização do Evento (Always Completed if we are in post-production)
  steps.push({
    id: "step_event",
    title: "Sessão Fotográfica / Evento",
    status: "completed",
    completedAt: formatDateBR(evDateRaw)
  });

  // Step 2: Envio das Fotos para Seleção (Selpics)
  const step2Completed = !!selectionSentDate;
  steps.push({
    id: "step_selection_sent",
    title: "Liberação da Curadoria de Fotos",
    status: step2Completed ? "completed" : "in_progress",
    completedAt: step2Completed ? formatDateBR(selectionSentDate) : undefined,
    estimatedDate: formatDateBR(addDays(evDateRaw, 3))
  });

  // Step 3: Escolha / Seleção das Fotos pelo Cliente
  const step3Completed = !!selectionCompletedDate;
  let step3Status: "completed" | "in_progress" | "pending" = "pending";
  if (step3Completed) {
    step3Status = "completed";
  } else if (step2Completed) {
    step3Status = "in_progress";
  }
  
  steps.push({
    id: "step_selection_done",
    title: "Seleção do Álbum Concluída",
    status: step3Status,
    completedAt: step3Completed ? formatDateBR(selectionCompletedDate) : undefined,
    estimatedDate: formatDateBR(estSelectionDate)
  });

  // Step 4: Edição, Tratamento & Diagramação
  // Let's check status of editing
  const editingCompleted = currentTimeline?.steps?.find(s => s.id === "step_editing")?.status === "completed";
  let step4Status: "completed" | "in_progress" | "pending" = "pending";
  if (editingCompleted) {
    step4Status = "completed";
  } else if (step3Completed) {
    step4Status = "in_progress";
  }

  steps.push({
    id: "step_editing",
    title: "Tratamento de Imagem & Design",
    status: step4Status,
    completedAt: currentTimeline?.steps?.find(s => s.id === "step_editing")?.completedAt,
    estimatedDate: formatDateBR(estEditingDate)
  });

  // Step 5: Entrega da Galeria em Alta Resolução
  const deliveryCompleted = currentTimeline?.steps?.find(s => s.id === "step_delivery")?.status === "completed";
  let step5Status: "completed" | "in_progress" | "pending" = "pending";
  if (deliveryCompleted) {
    step5Status = "completed";
  } else if (editingCompleted) {
    step5Status = "in_progress";
  }

  steps.push({
    id: "step_delivery",
    title: "Galeria Final Homologada",
    status: step5Status,
    completedAt: currentTimeline?.steps?.find(s => s.id === "step_delivery")?.completedAt,
    estimatedDate: formatDateBR(estDeliveryDate)
  });

  // Calculate generic progress percentage
  const completedCount = steps.filter(s => s.status === "completed").length;
  const progress = Math.round((completedCount / steps.length) * 100);

  return {
    eventDate: formatDateBR(evDateRaw),
    selectionSentDate: selectionSentDate ? formatDateBR(selectionSentDate) : undefined,
    selectionCompletedDate: selectionCompletedDate ? formatDateBR(selectionCompletedDate) : undefined,
    
    estimatedSelectionDate: formatDateBR(estSelectionDate),
    estimatedEditingDate: formatDateBR(estEditingDate),
    estimatedDeliveryDate: formatDateBR(estDeliveryDate),
    
    progress,
    steps
  };
}

export function createInitialTimeline(
  eventDate: string,
  workflowSettings: {
    prazoSelecaoDias: number;
    prazoEdicaoDias: number;
    prazoEntregaDias: number;
  }
): ClientPortalTimeline {
  const event = new Date(eventDate);
  const estimatedSelectionDate = new Date(event);

  estimatedSelectionDate.setDate(
    estimatedSelectionDate.getDate() +
    workflowSettings.prazoSelecaoDias
  );

  return {
    eventDate,
    estimatedSelectionDate: estimatedSelectionDate.toISOString(),
    progress: 0,
    steps: [
      {
        id: "contract",
        title: "Contrato Assinado",
        status: "completed"
      },
      {
        id: "event",
        title: "Evento Realizado",
        status: "pending"
      },
      {
        id: "selection",
        title: "Seleção Enviada",
        status: "pending"
      },
      {
        id: "selectionCompleted",
        title: "Fotos Selecionadas",
        status: "pending"
      },
      {
        id: "editing",
        title: "Edição",
        status: "pending"
      },
      {
        id: "delivery",
        title: "Entrega Final",
        status: "pending"
      }
    ]
  };
}

export function markSelectionSent(
  event: Event
) {
  if (!event.portalTimeline) return;

  const today = new Date();

  event.portalTimeline.selectionSentDate =
    today.toISOString();

  const step =
    event.portalTimeline.steps.find(
      s => s.id === "selection"
    );

  if (step) {
    step.status = "completed";
    step.completedAt =
      today.toISOString();
  }
}

export function markSelectionCompleted(
  event: Event
) {
  if (!event.portalTimeline || !event.workflowSettings) return;

  const today = new Date();

  event.portalTimeline.selectionCompletedDate =
    today.toISOString();

  const editingDeadline =
    new Date(today);

  editingDeadline.setDate(
    editingDeadline.getDate() +
    event.workflowSettings.prazoEdicaoDias
  );

  event.portalTimeline.estimatedEditingDate =
    editingDeadline.toISOString();

  const deliveryDeadline =
    new Date(editingDeadline);

  deliveryDeadline.setDate(
    deliveryDeadline.getDate() +
    event.workflowSettings.prazoEntregaDias
  );

  event.portalTimeline.estimatedDeliveryDate =
    deliveryDeadline.toISOString();
}

export function calculateProgress(
  timeline: ClientPortalTimeline
){

  const completed =
    timeline.steps.filter(
      step =>
        step.status === "completed"
    ).length;

  return Math.round(
    (completed /
      timeline.steps.length) * 100
  );
}

export function getEffectiveDates(event: Event) {
  return {
    selectionDate:
      event.timelineOverrides?.selectionDateOverride ||
      event.portalTimeline?.estimatedSelectionDate,
    editingDate:
      event.timelineOverrides?.editingDateOverride ||
      event.portalTimeline?.estimatedEditingDate,
    deliveryDate:
      event.timelineOverrides?.deliveryDateOverride ||
      event.portalTimeline?.estimatedDeliveryDate
  };
}


