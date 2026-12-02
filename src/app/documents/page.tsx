"use client";

import React, { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { supabase } from "@/lib/supabase";
import {
  FileText,
  Trash2,
  Download,
  ExternalLink,
  FolderOpen,
  User,
  UploadCloud,
  Search,
  Languages,
  FileCheck2,
  X,
} from "lucide-react";

interface DocumentItem {
  id: string;
  title: string;
  doc_type: string | null;
  owner: string | null;
  doc_url: string | null;
  file_name: string | null;
  file_path: string | null;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
}

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export default function DocumentsPage() {
  const [kk, setKk] = useState(true);

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("");
  const [owner, setOwner] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("ALL");

  async function fetchDocuments() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setDocuments(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file && !title.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      setTitle(cleanName);
    }
  }

  async function handleAddDocument(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    if (!selectedFile) {
      setErrorMsg(
        kk
          ? "Құжат файлын таңдаңыз (PDF, DOCX, XLSX, сурет және т.б.)."
          : "Выберите файл документа (PDF, DOCX, XLSX, изображение и др.)."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const safeName = sanitizeFileName(selectedFile.name);
    const storagePath = `kafedra/${Date.now()}_${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(storagePath, selectedFile, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      setErrorMsg(
        `${kk ? "Файлды жүктеу қатесі" : "Ошибка загрузки файла"}: ${
          uploadError.message
        }`
      );
      setSubmitting(false);
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from("documents")
      .getPublicUrl(storagePath);

    const filePublicUrl = publicUrlData?.publicUrl ?? null;

    const { data, error } = await supabase
      .from("documents")
      .insert([
        {
          title: title.trim(),
          doc_type: docType.trim() || null,
          owner: owner.trim() || null,
          doc_url: filePublicUrl,
          file_name: selectedFile.name,
          file_path: storagePath,
          file_size: selectedFile.size,
          mime_type: selectedFile.type || null,
        },
      ])
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      setDocuments((prev) => [data, ...prev]);
      setTitle("");
      setDocType("");
      setOwner("");
      setSelectedFile(null);
      setSuccessMsg(
        kk
          ? "Құжат файлы сәтті жүктелді және сақталды!"
          : "Файл документа успешно загружен и сохранен!"
      );
    }

    setSubmitting(false);
  }

  async function handleDeleteDocument(item: DocumentItem) {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (item.file_path) {
      await supabase.storage.from("documents").remove([item.file_path]);
    }

    const { error } = await supabase.from("documents").delete().eq("id", item.id);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setDocuments((prev) => prev.filter((doc) => doc.id !== item.id));
      setSuccessMsg(
        kk ? "Құжат өшірілді." : "Документ удален."
      );
    }
  }

  const docTypes = useMemo(() => {
    const set = new Set<string>();
    for (const d of documents) {
      if (d.doc_type && d.doc_type.trim()) {
        set.add(d.doc_type.trim());
      }
    }
    return Array.from(set);
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesType =
        selectedTypeFilter === "ALL" ||
        (doc.doc_type ?? "").trim() === selectedTypeFilter;
      if (!matchesType) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        (doc.file_name ?? "").toLowerCase().includes(q) ||
        (doc.doc_type ?? "").toLowerCase().includes(q) ||
        (doc.owner ?? "").toLowerCase().includes(q)
      );
    });
  }, [documents, searchQuery, selectedTypeFilter]);

  return (
    <AppShell
      title={kk ? "Құжаттар" : "Документы"}
      subtitle={
        kk
          ? "Кафедра құжаттарын файл түрінде жүктеу, сақтау және жүктеп алу"
          : "Загрузка, хранение и скачивание документов кафедры в виде файлов"
      }
    >
      <div className="space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setKk((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3DEEC] bg-white px-3 py-1.5 text-xs font-semibold text-[#593585] shadow-sm transition hover:bg-[#F6F4FA]"
          >
            <Languages size={14} />
            {kk ? "ҚАЗ → РУС" : "РУС → ҚАЗ"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Жаңа құжат файлын жүктеу формасы */}
          <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-4">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EAF8] text-[#593585]">
                <FileText size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#252033]">
                  {kk ? "Файл ретінде жүктеу" : "Загрузить файл"}
                </h3>
                <p className="text-[11px] text-gray-500">
                  {kk
                    ? "PDF, Word, Excel, сурет және т.б."
                    : "PDF, Word, Excel, изображения и др."}
                </p>
              </div>
            </div>

            <form onSubmit={handleAddDocument} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  {kk ? "Құжат файлы *" : "Файл документа *"}
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8CFE8] bg-[#FAF8FD] px-4 py-5 text-center transition hover:border-[#593585] hover:bg-[#F4EFFB]">
                  <UploadCloud size={24} className="mb-1.5 text-[#593585]" />
                  <span className="text-xs font-semibold text-[#252033]">
                    {selectedFile
                      ? selectedFile.name
                      : kk
                      ? "Компьютерден файл таңдаңыз"
                      : "Выберите файл с компьютера"}
                  </span>
                  <span className="mt-1 text-[11px] text-gray-500">
                    {selectedFile
                      ? formatFileSize(selectedFile.size)
                      : kk
                      ? "Басу арқылы файлды таңдау"
                      : "Нажмите для выбора файла"}
                  </span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {selectedFile && (
                  <div className="mt-1.5 flex items-center justify-between rounded-xl bg-[#F3EFF9] px-3 py-1.5 text-xs text-[#252033]">
                    <span className="inline-flex items-center gap-1.5 truncate font-medium">
                      <FileCheck2 size={14} className="shrink-0 text-[#593585]" />
                      <span className="truncate">{selectedFile.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="ml-2 text-gray-500 hover:text-red-600"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  {kk ? "Құжат атауы *" : "Название документа *"}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    kk
                      ? "Мысалы: Кафедра отырысының №3 хаттамасы"
                      : "Например: Протокол заседания №3"
                  }
                  className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  {kk ? "Құжат түрі" : "Тип документа"}
                </label>
                <input
                  type="text"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  placeholder={
                    kk
                      ? "Мысалы: Хаттама, Есеп, Бұйрық, Кесте"
                      : "Например: Протокол, Отчет, Приказ"
                  }
                  className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  {kk ? "Жауапты / Қосушы" : "Ответственный"}
                </label>
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder={
                    kk
                      ? "Мысалы: Хатшы / Оқытушы Т.А.Ә."
                      : "Например: Секретарь / Ф.И.О."
                  }
                  className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
                />
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-600">
                  {errorMsg}
                </p>
              )}

              {successMsg && (
                <p className="rounded-xl bg-emerald-50 p-2.5 text-xs text-emerald-700">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#593585] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#47296B] disabled:opacity-60"
              >
                {submitting
                  ? kk
                    ? "Файл жүктелуде..."
                    : "Загрузка файла..."
                  : kk
                  ? "Құжатты сақтау"
                  : "Сохранить документ"}
              </button>
            </form>
          </div>

          {/* Жүктелген құжаттар тізімі */}
          <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-8">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h3 className="text-base font-bold text-[#252033]">
                {kk
                  ? `Құжаттар базасы (${filteredDocuments.length})`
                  : `База документов (${filteredDocuments.length})`}
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={kk ? "Іздеу..." : "Поиск..."}
                    className="rounded-xl border border-[#E3DEEC] py-1.5 pr-3 pl-8 text-xs outline-none focus:border-[#593585]"
                  />
                </div>

                {docTypes.length > 0 && (
                  <select
                    value={selectedTypeFilter}
                    onChange={(e) => setSelectedTypeFilter(e.target.value)}
                    className="rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#593585]"
                  >
                    <option value="ALL">
                      {kk ? "Барлық түрлер" : "Все типы"}
                    </option>
                    {docTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-gray-500">
                {kk ? "Деректер жүктелуде..." : "Загрузка данных..."}
              </p>
            ) : filteredDocuments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E3DEEC] p-10 text-center text-sm text-gray-500">
                {kk
                  ? "Құжаттар табылмады. Сол жақтағы форма арқылы файл жүктеңіз."
                  : "Документы не найдены. Загрузите файл через форму слева."}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDocuments.map((doc) => {
                  const fileHref = doc.doc_url || null;
                  return (
                    <div
                      key={doc.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="truncate font-bold text-[#252033]">
                          {doc.title}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                          {doc.file_name && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#F0EAF8] px-2 py-0.5 font-medium text-[#593585]">
                              <FileText size={12} />
                              {doc.file_name}
                              {doc.file_size
                                ? ` (${formatFileSize(doc.file_size)})`
                                : ""}
                            </span>
                          )}

                          {doc.doc_type && (
                            <span className="inline-flex items-center gap-1">
                              <FolderOpen
                                size={13}
                                className="text-[#593585]"
                              />
                              {doc.doc_type}
                            </span>
                          )}

                          {doc.owner && (
                            <span className="inline-flex items-center gap-1">
                              <User size={13} className="text-[#593585]" />
                              {doc.owner}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                        {fileHref && (
                          <>
                            <a
                              href={fileHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-xl border border-[#E3DEEC] bg-white px-3 py-1.5 text-xs font-semibold text-[#593585] transition hover:bg-[#F3EFF9]"
                            >
                              <ExternalLink size={13} />
                              {kk ? "Ашу" : "Открыть"}
                            </a>

                            <a
                              href={fileHref}
                              download={doc.file_name || doc.title}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#593585] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#47296B]"
                            >
                              <Download size={13} />
                              {kk ? "Жүктеу" : "Скачать"}
                            </a>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteDocument(doc)}
                          title={kk ? "Өшіру" : "Удалить"}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          {kk ? "Өшіру" : "Удалить"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}