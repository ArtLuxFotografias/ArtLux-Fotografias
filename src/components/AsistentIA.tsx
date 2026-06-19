import React, { useState } from "react";
import { 
  Sparkles, Send, FileSignature, Coins, MessageSquare, Instagram, 
  HelpCircle, RefreshCw, Layers, Copy, Check, ArrowRight, UserPlus 
} from "lucide-react";

interface AsistentIAProps {
  onGenerateAI: (task: string, context: string) => Promise<{ result: string }>;
}

export default function AsistentIA({ onGenerateAI }: AsistentIAProps) {
  const [prompt, setPrompt] = useState("");
  const [contextInput, setContextInput] = useState("");
  const [selectedTask, setSelectedTask] = useState<string>("caption");
  
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const taskSettings: Record<string, { label: string; placeholder: string; promptTemplate: string; icon: any }> = {
    contract: {
      label: "Contrato de Fotografia",
      placeholder: "Ex: Casamento Premium, autorização de imagem, multas por atraso...",
      promptTemplate: "Gere uma cláusula de contrato robusta e formal de prestação de serviços de fotografia focando no seguinte item: ",
      icon: FileSignature
    },
    proposal: {
      label: "Orcamento/Proposta Comercial",
      placeholder: "Ex: Ensaio de Gestante em estúdio com figurino...",
      promptTemplate: "Escreva uma proposta de vendas elegante, persuasiva e estruturada em tópicos de benefícios para divulgar o seguinte pacote: ",
      icon: Coins
    },
    caption: {
      label: "Legenda de Foto (Instagram)",
      placeholder: "Ex: Casamento rústico no campo com pôr do sol dourado...",
      promptTemplate: "Escreva uma legenda poética, inspiradora e cativante para postar no Instagram da minha empresa de fotografia profissional sobre este trabalho: ",
      icon: Instagram
    },
    whatsapp: {
      label: "Mensagem WhatsApp Pós-Venda",
      placeholder: "Ex: Envio do link da galeria Selpics pronto para aprovação...",
      promptTemplate: "Escreva uma mensagem de WhatsApp simpática, profissional, acolhedora e direta para enviar ao cliente explicando: ",
      icon: MessageSquare
    },
    pricing: {
      label: "Sugerir Precificação de Pacotes",
      placeholder: "Ex: Quanto cobrar num casamento de 6h com álbum incluso na Capital...",
      promptTemplate: "Me dê uma sugestão detalhada de precificação mercadológica realista no Brasil para um serviço de fotografia de: ",
      icon: Sparkles
    }
  };

  const handleTaskSelect = (taskKey: string) => {
    setSelectedTask(taskKey);
    setContextInput("");
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contextInput) return;

    setLoading(true);
    setAiResponse("");

    const finalTaskTemplate = taskSettings[selectedTask].promptTemplate;
    const finalPrompt = finalTaskTemplate + contextInput;

    try {
      const res = await onGenerateAI(selectedTask, finalPrompt);
      setAiResponse(res.result);
    } catch (err) {
      console.error(err);
      setAiResponse("Houve um erro técnico ao invocar o Gemini API. Verifique suas credenciais de ambiente ou tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(aiResponse);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-600" />
          Assistente de Negócios IA (Gemini)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Gere cláusulas para contratos, esboce mensagens de fechamento pós-vendas, copie legendas persuasivas de mídias sociais ou precifique pacotes com ajuda da inteligência artificial do Google Gemini.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column Controls */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Escolha uma Atividade Assistida</span>
          
          <div className="space-y-1.5">
            {Object.keys(taskSettings).map((taskKey) => {
              const task = taskSettings[taskKey];
              const IconComp = task.icon;

              return (
                <button
                  key={taskKey}
                  onClick={() => handleTaskSelect(taskKey)}
                  className={`w-full text-left p-2.5 rounded-lg border transition text-xs flex items-center justify-between gap-2 font-medium ${
                    selectedTask === taskKey
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "border-slate-100 hover:bg-slate-50 text-slate-700 dark:border-slate-700 dark:hover:bg-slate-700 dark:text-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <IconComp className="w-4 h-4 shrink-0" />
                    {task.label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          {/* Form context generator */}
          <form onSubmit={handleGenerate} className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs">
            <div>
              <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Contexto Desejado / Briefing complementar</label>
              <textarea
                required
                rows={4}
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder={taskSettings[selectedTask].placeholder}
                className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md text-slate-800 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !contextInput}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {loading ? "Processando no Gemini..." : "Gerar com IA"}
            </button>
          </form>
        </div>

        {/* Right Output screen */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-xs flex flex-col justify-between min-h-[420px]">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <h3 className="font-bold text-slate-950 dark:text-white text-sm">Prancheta da Resposta Inteligente</h3>
                </div>

                {aiResponse && (
                  <button
                    onClick={handleCopy}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 border rounded-lg text-slate-500 flex items-center gap-1 text-[11px] font-semibold"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copiado!" : "Copiar Texto"}
                  </button>
                )}
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                  <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                  <p className="text-xs text-slate-400 font-medium">Os servidores da Google estão computando e tratando seu copywriting...</p>
                </div>
              ) : aiResponse ? (
                <div className="prose prose-sm dark:prose-invert max-w-none text-xs md:text-sm text-slate-800 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
                  {aiResponse}
                </div>
              ) : (
                <div className="text-center py-20 text-slate-400">
                  <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm">Selecione uma modalidade, digite as metas e clique em "Gerar com IA" para ativar seu assistente comercial focado no mercado nacional.</p>
                </div>
              )}
            </div>

            {aiResponse && (
              <div className="mt-6 bg-slate-50 dark:bg-indigo-950/20 p-3 rounded-lg border border-slate-100 dark:border-indigo-900/40 text-[11px] text-slate-500 dark:text-indigo-400">
                <strong>Dica de uso:</strong> Você pode transferir este texto gerado diretamente para a central de contratos ou enviar via Whatsapp clicando em Copiar.
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
