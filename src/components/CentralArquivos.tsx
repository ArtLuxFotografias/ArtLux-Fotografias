import React, { useState, useRef } from "react";
import { 
  FolderOpen, Upload, Download, FileSignature, FileText, Globe, 
  Trash2, X, Plus, Search, Filter, AlertCircle, HardDrive 
} from "lucide-react";
import { AppFile, Client } from "../types";

interface CentralArquivosProps {
  files: AppFile[];
  clients: Client[];
  onAddFile: (file: Omit<AppFile, "id" | "createdAt" | "url">) => void;
  onDeleteFile: (id: string) => void;
  userRole: string;
}

export default function CentralArquivos({
  files,
  clients,
  onAddFile,
  onDeleteFile,
  userRole
}: CentralArquivosProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("Todos");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // Form State
  const [uploadedName, setUploadedName] = useState("");
  const [fileSize, setFileSize] = useState("1.8 MB");
  const [category, setCategory] = useState<AppFile["category"]>("Contrato");
  const [clientId, setClientId] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setUploadedName(file.name);
      // Math size
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setFileSize(`${sizeMb} MB`);
      setIsUploadOpen(true);
    }
  };

  const handleManualSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setUploadedName(file.name);
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setFileSize(`${sizeMb} MB`);
      setIsUploadOpen(true);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedName) return;

    const matchedClient = clients.find(c => c.id === clientId);

    onAddFile({
      name: uploadedName,
      size: fileSize,
      category,
      clientId: clientId ? clientId : undefined,
      clientName: matchedClient ? matchedClient.name : undefined
    });

    setUploadedName("");
    setClientId("");
    setIsUploadOpen(false);
  };

  // Filter lists
  const filteredFiles = files.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (f.clientName && f.clientName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (selectedFilter === "Todos") return matchesSearch;
    return matchesSearch && f.category === selectedFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderOpen className="w-6 h-6 text-indigo-600" />
            Central de Arquivos
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Armazenamento unificado para PDFs de contratos, rascunhos de briefing operacionais e entregas finais ao cliente.
          </p>
        </div>

        <button
          onClick={() => {
            setUploadedName("");
            setIsUploadOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2.5 rounded-lg flex items-center gap-1.5 font-medium transition shadow-sm self-start"
        >
          <Upload className="w-4 h-4" /> Enviar Documento
        </button>
      </div>

      {/* Grid containing upload zone & existing lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Drag/Drop uploading Zone */}
        <div className="space-y-4">
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer border-2 border-dashed p-8 text-center rounded-xl transition flex flex-col items-center justify-center min-h-[190px] ${
              dragOver 
                ? "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20" 
                : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-605 bg-white dark:bg-slate-800"
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleManualSelect} 
              className="hidden" 
              accept=".pdf,.doc,.docx,.png,.jpg"
            />
            <HardDrive className="w-10 h-10 text-slate-400 mb-3" />
            <h4 className="font-bold text-xs text-slate-800 dark:text-white">Arraste seus documentos aqui</h4>
            <p className="text-[10px] text-slate-400 mt-1">Formatos suportados: PDF, JPG, PNG, DOC (Max: 50MB)</p>
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline mt-4 block">Procurar no computador</span>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/20 rounded-xl p-4 border border-amber-200 dark:border-amber-900/40 flex gap-2 text-xs">
            <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-amber-800 dark:text-amber-300 leading-relaxed text-[11px]">
              O armazenamento de comprovantes fiscais, briefings de convidados e certidões pode ser vinculado diretamente no perfil de cada participante.
            </p>
          </div>
        </div>

        {/* Right Columns: Existing files storage browser */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-xs space-y-4">
          
          {/* Controls searching */}
          <div className="flex flex-col md:flex-row gap-3 justify-between items-center">
            
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Filtrar arquivos por nome ou cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 text-slate-850 pl-9 pr-4 py-2 border rounded-lg text-xs"
              />
            </div>

            {/* Quick Categories Filter */}
            <div className="flex gap-1.5 flex-wrap">
              {["Todos", "Contrato", "PDF", "Briefing", "Documento", "Arquivo interno"].map(flt => (
                <button
                  key={flt}
                  onClick={() => setSelectedFilter(flt)}
                  className={`text-[10px] uppercase font-bold px-2 py-1 rounded-sm border ${
                    selectedFilter === flt
                      ? "bg-slate-950 border-slate-950 text-white dark:bg-slate-700"
                      : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800"
                  }`}
                >
                  {flt}
                </button>
              ))}
            </div>

          </div>

          {/* Files catalog list */}
          <div className="divide-y divide-slate-150 dark:divide-slate-700">
            {filteredFiles.map((f) => (
              <div key={f.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-600 shrink-0 mt-0.5">
                    {f.category === "Contrato" ? <FileSignature className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>

                  <div className="space-y-0.5 text-xs">
                    <p className="font-bold text-slate-800 dark:text-white">{f.name}</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-x-2">
                      <span className="font-mono">{f.size}</span>
                      <span>•</span>
                      <span>Cat: {f.category}</span>
                      {f.clientName && (
                        <>
                          <span>•</span>
                          <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Cliente: {f.clientName}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 border rounded-lg text-slate-500"
                    title="Baixar Arquivo"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  {userRole === "Administrador" && (
                    <button
                      onClick={() => onDeleteFile(f.id)}
                      className="p-1.5 hover:bg-rose-50 text-rose-600 border border-slate-100 hover:border-rose-100 rounded-lg"
                      title="Apagar arquivo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

              </div>
            ))}

            {filteredFiles.length === 0 && (
              <p className="text-center text-xs text-slate-400 italic py-12">Nenhum arquivo encontrado.</p>
            )}
          </div>

        </div>

      </div>

      {/* Model: Confirm uploading files form */}
      {isUploadOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-700 space-y-4 shadow-xl">
            
            <div className="flex items-center justify-between border-b pb-3 font-sans">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-indigo-500" />
                Registrar Envio de Documento
              </h2>
              <button onClick={() => setIsUploadOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
              
              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Nome do Arquivo *</label>
                <input
                  required
                  type="text"
                  value={uploadedName}
                  onChange={(e) => setUploadedName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Tamanho Estimado</label>
                  <input
                    type="text"
                    value={fileSize}
                    onChange={(e) => setFileSize(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Tipo de Documento</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border p-2 rounded-md dark:text-white"
                  >
                    <option value="Contrato">Contrato</option>
                    <option value="PDF">PDF</option>
                    <option value="Briefing">Briefing</option>
                    <option value="Documento">Documento</option>
                    <option value="Arquivo interno">Arquivo interno</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-semibold text-slate-700 dark:text-slate-200">Vincular Cliente (Opcional)</label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border p-2.5 rounded-md dark:text-white"
                >
                  <option value="">Nenhum - Uso Interno do Estúdio</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-md font-medium"
                >
                  Confirmar Upload
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
