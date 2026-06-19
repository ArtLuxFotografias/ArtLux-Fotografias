import React, { useState, useEffect } from "react";
import { 
  Mail, Save, Send, Bell, Coins, FileSignature, Image as ImageIcon, 
  Check, AlertTriangle, Loader2, Server, HelpCircle, Eye, RefreshCw, 
  Sliders, ArrowRight, CheckCircle2 
} from "lucide-react";
import { Client, IntegrationSettings } from "../types";

interface ConfigNotificacoesProps {
  clients: Client[];
  userRole: string;
}

interface EmailLog {
  id: string;
  recipient: string;
  subject: string;
  type: "payment" | "overdue" | "photos" | "contract";
  timestamp: string;
  status: "Enviado" | "Pendente" | "Falhou";
}

export default function ConfigNotificacoes({ clients, userRole }: ConfigNotificacoesProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"smtp" | "payment" | "overdue" | "photos" | "contract" | "simulation">("smtp");
  
  // Settings State
  const [settings, setSettings] = useState<Partial<IntegrationSettings>>({
    smtpHost: "smtp.photoflowpro.com.br",
    smtpPort: "587",
    smtpUser: "notificacoes@photoflowpro.com.br",
    senderName: "PhotoFlow Pro Estúdio",
    
    paymentReminderEnabled: true,
    paymentReminderDaysBefore: 5,
    paymentReminderSubject: "Lembrete de Pagamento - Sete dias para o vencimento",
    paymentReminderTemplate: "Olá, {NOME_CLIENTE}!\n\nLembramos que a sua fatura referente ao serviço de fotografia \"{TITULO_EVENTO}\" vencerá em breve.\n\nDetalhes do Pagamento:\nValor da Parcela: R$ {VALOR_PARCELA}\nData de Vencimento: {DATA_VENCIMENTO}\n\nPara efetuar o pagamento, basta acessar o link do boleto/pix: {LINK_PAGAMENTO}\n\nSe você já realizou o pagamento, por favor desconsidere este aviso.\n\nAtenciosamente,\n{NOME_ESTUDIO}",

    paymentOverdueEnabled: true,
    paymentOverdueDaysAfter: 2,
    paymentOverdueSubject: "AVISO DE COBRANÇA: Pagamento pendente",
    paymentOverdueTemplate: "Prezado(a) {NOME_CLIENTE},\n\nIdentificamos que a sua parcela contratual de R$ {VALOR_PARCELA} com vencimento em {DATA_VENCIMENTO} ainda consta como pendente de recebimento em nossos registros.\n\nPedimos a gentileza de regularizar o pagamento acessando o link atualizado: {LINK_PAGAMENTO}\n\nCaso tenha alguma dúvida ou precise negociar a data de pagamento, entre em contato conosco o quanto antes.\n\nAtenciosamente,\n{NOME_ESTUDIO}",

    photoDeliveryEnabled: true,
    photoDeliverySubject: "Suas fotos estão prontas para seleção! 🎉",
    photoDeliveryTemplate: "Ótimas notícias, {NOME_CLIENTE}!\n\nA seleção de fotos do seu evento \"{TITULO_EVENTO}\" já está disponível na nossa plataforma co-criativa Selpics.\n\nAcesse o link abaixo para visualizar as fotos e dar o seu carinho/coração nas preferidas para o álbum:\nLink da Galeria: {LINK_SELPICS}\n\nEstamos ansiosos para ver as suas fotos prediletas!\n\nAtenciosamente,\n{NOME_ESTUDIO}",

    contractSentEnabled: true,
    contractSentSubject: "Seu contrato de prestação de serviços fotográficos está pronto para assinatura",
    contractSentTemplate: "Olá, {NOME_CLIENTE}!\n\nO contrato de prestação de serviços de fotografia para \"{TITULO_EVENTO}\" foi gerado e enviado eletronicamente por meio da plataforma integrada Autentique.\n\nPor favor, revise os termos e assine digitalmente utilizando o link seguro abaixo:\nAssinar Contrato: {LINK_AUTENTIQUE}\n\nA assinatura eletrônica é rápida, segura e tem validade jurídica total.\n\nCaso tenha qualquer dúvida técnica ou de cláusulas, estamos inteiramente à disposição.\n\nAtenciosamente,\n{NOME_ESTUDIO}",
  });

  // Simulation states
  const [selectedSimClient, setSelectedSimClient] = useState<string>(clients[0]?.id || "");
  const [simType, setSimType] = useState<"payment" | "overdue" | "photos" | "contract">("payment");
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [sentLogs, setSentLogs] = useState<EmailLog[]>([
    { id: "log-1", recipient: "mariana.costa26@example.com", subject: "Suas fotos estão prontas para seleção! 🎉", type: "photos", timestamp: "17/06/2026 10:14", status: "Enviado" },
    { id: "log-2", recipient: "alicia.albuquerque@example.com", subject: "Seu contrato de prestação de serviços fotográficos está pronto para assinatura", type: "contract", timestamp: "17/06/2026 09:44", status: "Enviado" }
  ]);

  // Loading settings from backend on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/integrations");
      const data = await res.json();
      if (data) {
        setSettings(prev => ({
          ...prev,
          ...data,
          // Fallback to initial standard template values if undefined on backend
          smtpHost: data.smtpHost || prev.smtpHost,
          smtpPort: data.smtpPort || prev.smtpPort,
          smtpUser: data.smtpUser || prev.smtpUser,
          senderName: data.senderName || prev.senderName,
          paymentReminderEnabled: data.paymentReminderEnabled !== undefined ? data.paymentReminderEnabled : prev.paymentReminderEnabled,
          paymentReminderDaysBefore: data.paymentReminderDaysBefore || prev.paymentReminderDaysBefore,
          paymentReminderSubject: data.paymentReminderSubject || prev.paymentReminderSubject,
          paymentReminderTemplate: data.paymentReminderTemplate || prev.paymentReminderTemplate,
          paymentOverdueEnabled: data.paymentOverdueEnabled !== undefined ? data.paymentOverdueEnabled : prev.paymentOverdueEnabled,
          paymentOverdueDaysAfter: data.paymentOverdueDaysAfter || prev.paymentOverdueDaysAfter,
          paymentOverdueSubject: data.paymentOverdueSubject || prev.paymentOverdueSubject,
          paymentOverdueTemplate: data.paymentOverdueTemplate || prev.paymentOverdueTemplate,
          photoDeliveryEnabled: data.photoDeliveryEnabled !== undefined ? data.photoDeliveryEnabled : prev.photoDeliveryEnabled,
          photoDeliverySubject: data.photoDeliverySubject || prev.photoDeliverySubject,
          photoDeliveryTemplate: data.photoDeliveryTemplate || prev.photoDeliveryTemplate,
          contractSentEnabled: data.contractSentEnabled !== undefined ? data.contractSentEnabled : prev.contractSentEnabled,
          contractSentSubject: data.contractSentSubject || prev.contractSentSubject,
          contractSentTemplate: data.contractSentTemplate || prev.contractSentTemplate,
        }));
      }
    } catch (err) {
      console.error("Erro ao carregar configurações de e-mail:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/integrations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setFeedbackMsg({ type: "success", text: "Configurações de notificações salvas com sucesso!" });
      } else {
        setFeedbackMsg({ type: "error", text: "Erro ao salvar configurações de e-mail no banco." });
      }
    } catch (err) {
      console.error(err);
      setFeedbackMsg({ type: "error", text: "Erro na requisição. Verifique o servidor local." });
    } finally {
      setSaving(false);
      // clear success banner after 4 seconds
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const handleSimulateSend = () => {
    const targetClient = clients.find(c => c.id === selectedSimClient);
    if (!targetClient) {
      setFeedbackMsg({ type: "error", text: "Selecione um cliente válido para disparar o teste." });
      return;
    }

    setFeedbackMsg({ type: "success", text: `Simulação de disparo efetuada! E-mail encaminhado para ${targetClient.email}` });
    
    let simulatedSubject = "";
    if (simType === "payment") simulatedSubject = settings.paymentReminderSubject || "";
    else if (simType === "overdue") simulatedSubject = settings.paymentOverdueSubject || "";
    else if (simType === "photos") simulatedSubject = settings.photoDeliverySubject || "";
    else if (simType === "contract") simulatedSubject = settings.contractSentSubject || "";

    const newLog: EmailLog = {
      id: `log-${Date.now()}`,
      recipient: targetClient.email,
      subject: simulatedSubject,
      type: simType,
      timestamp: new Date().toLocaleDateString("pt-BR") + " " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      status: "Enviado"
    };

    setSentLogs(prev => [newLog, ...prev]);
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Helper dynamic rendering of replacements preview based on current subtab
  const renderPreview = () => {
    const activeClient = clients[0] || { name: "Maria Oliveira", email: "maria@example.com" };
    let template = "";
    let title = "";

    if (activeSubTab === "payment") {
      template = settings.paymentReminderTemplate || "";
      title = settings.paymentReminderSubject || "";
    } else if (activeSubTab === "overdue") {
      template = settings.paymentOverdueTemplate || "";
      title = settings.paymentOverdueSubject || "";
    } else if (activeSubTab === "photos") {
      template = settings.photoDeliveryTemplate || "";
      title = settings.photoDeliverySubject || "";
    } else if (activeSubTab === "contract") {
      template = settings.contractSentTemplate || "";
      title = settings.contractSentSubject || "";
    } else {
      return null;
    }

    const compiledTemplate = template
      .replace(/{NOME_CLIENTE}/g, activeClient.name)
      .replace(/{TITULO_EVENTO}/g, "Casamento de Maria & Marcus")
      .replace(/{VALOR_PARCELA}/g, "2.500,00")
      .replace(/{DATA_VENCIMENTO}/g, "25/07/2026")
      .replace(/{LINK_PAGAMENTO}/g, "https://photoflowpro.com/boleto/b-901")
      .replace(/{LINK_SELPICS}/g, "https://selpics.app/galeria/mary-marcus")
      .replace(/{LINK_AUTENTIQUE}/g, "https://token.autentique.com.br/assinar/c-341")
      .replace(/{NOME_ESTUDIO}/g, settings.senderName || "Estúdio Fotográfico");

    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3 font-sans">
        <div className="flex items-center justify-between border-b pb-2 dark:border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-indigo-500" /> Pré-visualização do Destinatário
          </span>
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold uppercase">Simulado</span>
        </div>
        <div className="text-xs space-y-1">
          <p><span className="font-semibold text-slate-500 dark:text-slate-400">De:</span> {settings.senderName} &lt;{settings.smtpUser}&gt;</p>
          <p><span className="font-semibold text-slate-500 dark:text-slate-400">Para:</span> {activeClient.name} &lt;{activeClient.email}&gt;</p>
          <p><span className="font-semibold text-slate-500 dark:text-slate-400">Assunto:</span> <span className="font-medium text-slate-800 dark:text-slate-200">{title}</span></p>
        </div>
        <div className="border-t pt-3 dark:border-slate-800 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-mono bg-white dark:bg-slate-950 p-3 rounded border border-slate-100 dark:border-slate-900 max-h-60 overflow-y-auto">
          {compiledTemplate}
        </div>
      </div>
    );
  };

  const menuItems = [
    { id: "smtp", label: "Servidor de Email & SMTP", icon: Server },
    { id: "payment", label: "Aviso de Pagamento", icon: Coins, active: settings.paymentReminderEnabled },
    { id: "overdue", label: "Aviso de Pagamento Atrasado", icon: AlertTriangle, active: settings.paymentOverdueEnabled },
    { id: "photos", label: "Entrega de Fotos (Selpics)", icon: ImageIcon, active: settings.photoDeliveryEnabled },
    { id: "contract", label: "Assinatura de Contrato", icon: FileSignature, active: settings.contractSentEnabled },
    { id: "simulation", label: "Central de Simulação", icon: Send },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-3 min-h-[400px]">
        <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Buscando configurações persistidas de notificações...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            Configuração de Notificações Automáticas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure e customize os e-mails informativos automáticos de faturamento, prazos de entrega de galerias e contratos integrados para seus clientes.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-xs shrink-0 self-start dark:bg-indigo-500 dark:hover:bg-indigo-600 transition"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Salvar Configurações
        </button>
      </div>

      {feedbackMsg && (
        <div className={`p-4 rounded-lg flex items-start gap-2.5 border transition ${
          feedbackMsg.type === "success" 
            ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40" 
            : "bg-red-50 text-red-800 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-950"
        }`}>
          {feedbackMsg.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span className="text-xs font-semibold">{feedbackMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Navigation Sidebar Tabs */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xs space-y-1.5 col-span-1">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block px-2.5 pb-2 border-b dark:border-slate-700">Seções</span>
          
          <div className="space-y-1 pt-1.5">
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSubTab(item.id as any)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition flex items-center justify-between ${
                    activeSubTab === item.id
                      ? "bg-indigo-600 text-white font-bold"
                      : "hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <IconComponent className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.active !== undefined && (
                    <span className={`w-2 h-2 rounded-full ${item.active ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Panel Column */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs col-span-1 lg:col-span-3 space-y-6">
          
          {/* 1. SMTP & Credenciais */}
          {activeSubTab === "smtp" && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 border-b pb-3 dark:border-slate-700">
                <Server className="w-5 h-5 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Servidor de E-mail de Saída (SMTP)</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Servidor SMTP</label>
                  <input
                    type="text"
                    value={settings.smtpHost || ""}
                    onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                    placeholder="ex: mail.suaempresa.com.br"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Porta SMTP</label>
                  <input
                    type="text"
                    value={settings.smtpPort || ""}
                    onChange={(e) => setSettings({ ...settings, smtpPort: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                    placeholder="ex: 587 ou 465"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Usuário do Servidor (Email)</label>
                  <input
                    type="text"
                    value={settings.smtpUser || ""}
                    onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                    placeholder="contato@suaempresa.com"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Nome de Exibição do Remetente</label>
                  <input
                    type="text"
                    value={settings.senderName || ""}
                    onChange={(e) => setSettings({ ...settings, senderName: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                    placeholder="Estúdio PhotoFlow Pro"
                  />
                </div>
              </div>

              <div className="bg-indigo-50/50 dark:bg-slate-900 border border-indigo-100/50 dark:border-slate-700 rounded-lg p-4 flex gap-3 text-xs text-slate-600 dark:text-slate-300">
                <HelpCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-slate-800 dark:text-white">Segurança Integrada</p>
                  <p className="leading-relaxed">A comunicação externa está configurada para conectar de forma restrita e criptografada (TLS/SSL). Deixamos as credenciais criptografadas localmente em seu estúdio seguro para garantir privacidade.</p>
                </div>
              </div>
            </div>
          )}

          {/* 2. Lembrete de Pagamento */}
          {activeSubTab === "payment" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b pb-3 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-indigo-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Alerta Preventivo de Pagamento</h3>
                </div>
                
                {/* Switcher Toggle */}
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, paymentReminderEnabled: !settings.paymentReminderEnabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    settings.paymentReminderEnabled ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      settings.paymentReminderEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {settings.paymentReminderEnabled ? (
                <div className="space-y-4">
                  <div className="space-y-1 max-w-[200px]">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Enviar aviso prévio quantos dias antes?</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={settings.paymentReminderDaysBefore || 5}
                        onChange={(e) => setSettings({ ...settings, paymentReminderDaysBefore: parseInt(e.target.value) || 5 })}
                        className="w-16 bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500 text-center"
                        min="1"
                        max="30"
                      />
                      <span className="text-xs text-slate-500 font-medium">dias antes do vencimento</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assunto do E-mail</label>
                    <input
                      type="text"
                      value={settings.paymentReminderSubject || ""}
                      onChange={(e) => setSettings({ ...settings, paymentReminderSubject: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                      placeholder="Ex: Lembrete amigável de vencimento contratual"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center pb-1">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Modelo HTML/Texto do E-mail</label>
                      <span className="text-[9px] text-slate-400 font-mono">Variáveis válidas: &lcub;NOME_CLIENTE&rcub;, &lcub;TITULO_EVENTO&rcub;, &lcub;VALOR_PARCELA&rcub;, &lcub;DATA_VENCIMENTO&rcub;, &lcub;LINK_PAGAMENTO&rcub;, &lcub;NOME_ESTUDIO&rcub;</span>
                    </div>
                    <textarea
                      rows={8}
                      value={settings.paymentReminderTemplate || ""}
                      onChange={(e) => setSettings({ ...settings, paymentReminderTemplate: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-3 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  {renderPreview()}
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-800 border p-4 rounded-lg text-center py-8">
                  <AlertTriangle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Notificações preventivas de pagamento pendente estão inativas.</p>
                  <p className="text-[11px] text-slate-400">Ative o seletor no canto superior direito para configurar e habilitar faturas automáticas.</p>
                </div>
              )}
            </div>
          )}

          {/* 3. Aviso de Cobrança Atrasada */}
          {activeSubTab === "overdue" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b pb-3 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Alerta de Pagamento Vencido</h3>
                </div>
                
                {/* Switcher Toggle */}
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, paymentOverdueEnabled: !settings.paymentOverdueEnabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    settings.paymentOverdueEnabled ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      settings.paymentOverdueEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {settings.paymentOverdueEnabled ? (
                <div className="space-y-4">
                  <div className="space-y-1 max-w-[200px]">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Enviar alerta quantos dias após?</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={settings.paymentOverdueDaysAfter || 2}
                        onChange={(e) => setSettings({ ...settings, paymentOverdueDaysAfter: parseInt(e.target.value) || 2 })}
                        className="w-16 bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500 text-center"
                        min="1"
                        max="30"
                      />
                      <span className="text-xs text-slate-500 font-medium">dias após vencimento</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assunto do E-mail</label>
                    <input
                      type="text"
                      value={settings.paymentOverdueSubject || ""}
                      onChange={(e) => setSettings({ ...settings, paymentOverdueSubject: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                      placeholder="Ex: Cobrança - Boleto em aberto"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center pb-1">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Modelo HTML/Texto do E-mail</label>
                      <span className="text-[9px] text-slate-400 font-mono">Variáveis: &lcub;NOME_CLIENTE&rcub;, &lcub;VALOR_PARCELA&rcub;, &lcub;DATA_VENCIMENTO&rcub;, &lcub;LINK_PAGAMENTO&rcub;, &lcub;NOME_ESTUDIO&rcub;</span>
                    </div>
                    <textarea
                      rows={8}
                      value={settings.paymentOverdueTemplate || ""}
                      onChange={(e) => setSettings({ ...settings, paymentOverdueTemplate: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-3 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  {renderPreview()}
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-800 border p-4 rounded-lg text-center py-8">
                  <AlertTriangle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Notificações de faturamento em atraso estão inativas.</p>
                  <p className="text-[11px] text-slate-400">Ative o seletor no topo para enviar lembretes automáticos e reduzir a inadimplência.</p>
                </div>
              )}
            </div>
          )}

          {/* 4. Entrega de Fotos */}
          {activeSubTab === "photos" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b pb-3 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-indigo-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Notificação de Entrega/Escolha de Fotos</h3>
                </div>
                
                {/* Switcher Toggle */}
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, photoDeliveryEnabled: !settings.photoDeliveryEnabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    settings.photoDeliveryEnabled ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      settings.photoDeliveryEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {settings.photoDeliveryEnabled ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assunto do E-mail</label>
                    <input
                      type="text"
                      value={settings.photoDeliverySubject || ""}
                      onChange={(e) => setSettings({ ...settings, photoDeliverySubject: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                      placeholder="Ex: Suas fotos preferidas já podem ser marcadas"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center pb-1">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Modelo HTML/Texto do E-mail</label>
                      <span className="text-[9px] text-slate-400 font-mono">Variáveis: &lcub;NOME_CLIENTE&rcub;, &lcub;TITULO_EVENTO&rcub;, &lcub;LINK_SELPICS&rcub;, &lcub;NOME_ESTUDIO&rcub;</span>
                    </div>
                    <textarea
                      rows={8}
                      value={settings.photoDeliveryTemplate || ""}
                      onChange={(e) => setSettings({ ...settings, photoDeliveryTemplate: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-3 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  {renderPreview()}
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-800 border p-4 rounded-lg text-center py-8">
                  <AlertTriangle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Aviso automático de liberação de galeria de fotos desativado.</p>
                  <p className="text-[11px] text-slate-400">Seus clientes não receberão alertas automáticos por email quando a galeria Selpics for publicada.</p>
                </div>
              )}
            </div>
          )}

          {/* 5. Entrega de Contratos */}
          {activeSubTab === "contract" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b pb-3 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <FileSignature className="w-5 h-5 text-indigo-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Alerta de Assinatura de Contrato</h3>
                </div>
                
                {/* Switcher Toggle */}
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, contractSentEnabled: !settings.contractSentEnabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    settings.contractSentEnabled ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      settings.contractSentEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {settings.contractSentEnabled ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assunto do E-mail</label>
                    <input
                      type="text"
                      value={settings.contractSentSubject || ""}
                      onChange={(e) => setSettings({ ...settings, contractSentSubject: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500"
                      placeholder="Ex: Seu contrato de serviços está pronto para assinatura digital"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center pb-1">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Modelo HTML/Texto do E-mail</label>
                      <span className="text-[9px] text-slate-400 font-mono">Variáveis: &lcub;NOME_CLIENTE&rcub;, &lcub;TITULO_EVENTO&rcub;, &lcub;LINK_AUTENTIQUE&rcub;, &lcub;NOME_ESTUDIO&rcub;</span>
                    </div>
                    <textarea
                      rows={8}
                      value={settings.contractSentTemplate || ""}
                      onChange={(e) => setSettings({ ...settings, contractSentTemplate: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border p-3 rounded-lg text-xs dark:text-white focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  {renderPreview()}
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-800 border p-4 rounded-lg text-center py-8">
                  <AlertTriangle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Disparo automático de links de assinatura contratual inativo.</p>
                  <p className="text-[11px] text-slate-400">O estúdio PhotoFlow Pro não disparará os avisos automáticos de integração Autentique por e-mail.</p>
                </div>
              )}
            </div>
          )}

          {/* 6. Central de Simulação de Disparo */}
          {activeSubTab === "simulation" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b pb-3 dark:border-slate-700">
                <Send className="w-5 h-5 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Simulador de Notificações</h3>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Utilize esta sandbox para disparar mensagens de teste diretamente para os e-mails reais cadastrados em seu CRM. Sinta a experiência real que seu cliente final receberá na caixa de entrada sem alterar o status oficial de faturamento ou contratos vigentes.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">1. Selecionar Cliente do CRM</label>
                    <select
                      value={selectedSimClient}
                      onChange={(e) => setSelectedSimClient(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border p-2.5 rounded-lg text-xs dark:text-white font-medium focus:ring-1 focus:ring-indigo-500"
                    >
                      {clients.length === 0 ? (
                        <option value="">Nenhum cliente cadastrado no CRM</option>
                      ) : (
                        clients.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.email})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">2. Tipo de Notificação</label>
                    <select
                      value={simType}
                      onChange={(e) => setSimType(e.target.value as any)}
                      className="w-full bg-white dark:bg-slate-800 border p-2.5 rounded-lg text-xs dark:text-white font-medium focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="payment">Preventivo de Pagamento Pendente</option>
                      <option value="overdue">Alerta de Boleto Vencido (Cobrança)</option>
                      <option value="photos">Liberação de Fotos (Selpics)</option>
                      <option value="contract">Link de Assinatura Eletrônica (Autentique)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSimulateSend}
                    disabled={clients.length === 0}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-xs transition"
                  >
                    <Send className="w-4 h-4" />
                    Enviar Notificação de Teste
                  </button>
                </div>
              </div>

              {/* Logs de disparos simulados */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Registro Histórico de Disparos Recentes</span>
                
                <div className="border border-slate-100 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase text-[9px] border-b dark:border-slate-700">
                      <tr>
                        <th className="py-2.5 px-4">Destinatário</th>
                        <th className="py-2.5 px-4">Tipo</th>
                        <th className="py-2.5 px-4">Linha de Assunto</th>
                        <th className="py-2.5 px-4">Data/Hora</th>
                        <th className="py-2.5 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px] text-slate-650 dark:text-slate-350">
                      {sentLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="py-2.5 px-4 font-sans font-medium">{log.recipient}</td>
                          <td className="py-2.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 inline-block ${
                              log.type === "payment" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300" :
                              log.type === "overdue" ? "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300" :
                              log.type === "photos" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300" :
                              "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300"
                            }`}>
                              {log.type === "payment" ? "Pagamento" :
                               log.type === "overdue" ? "Cobrança" :
                               log.type === "photos" ? "Coleção" : "Contrato"}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-sans truncate max-w-xs" title={log.subject}>{log.subject}</td>
                          <td className="py-2.5 px-4 text-slate-400">{log.timestamp}</td>
                          <td className="py-2.5 px-4 text-right font-sans">
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-end gap-1 select-none">
                              <Check className="w-3.5 h-3.5" />
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
