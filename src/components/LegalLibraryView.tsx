import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  FileSignature,
  ScrollText,
  Plus,
  Search,
  Star,
  Copy,
  Check,
  Edit3,
  Trash2,
  Sparkles,
  Download,
  Upload,
  Printer,
  Paperclip,
  UserCheck,
  RotateCcw,
  Eye,
  EyeOff,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { LegalCase, LegalLibraryCategory, LegalLibraryItem } from '../types';
import { LibraryItemModal } from './LibraryItemModal';
import {
  exportLibraryJSON,
  importLibraryJSON,
  resetSampleLibraryItems,
} from '../utils/libraryStorage';
import {
  getLibraryBinaryFile,
  deleteLibraryBinaryFile,
  formatFileSize,
} from '../utils/libraryFilesDB';

interface LegalLibraryViewProps {
  items: LegalLibraryItem[];
  onUpdateItems: (items: LegalLibraryItem[]) => void;
  cases: LegalCase[];
  onSendToAI: (item: LegalLibraryItem) => void;
}

type LibraryFilter = 'all' | LegalLibraryCategory | 'favorites';

function getCategoryMeta(cat: LegalLibraryCategory) {
  switch (cat) {
    case 'law_article':
      return {
        label: 'قانون',
        badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        icon: BookOpen,
      };
    case 'contract_template':
      return {
        label: 'صيغة عقد',
        badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        icon: FileSignature,
      };
    case 'lawsuit_petition':
      return {
        label: 'صحيفة دعوى',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        icon: ScrollText,
      };
  }
}

export const LegalLibraryView: React.FC<LegalLibraryViewProps> = ({
  items,
  onUpdateItems,
  cases,
  onSendToAI,
}) => {
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id || '');
  const [selectedFillCaseId, setSelectedFillCaseId] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<LegalLibraryItem | null>(null);
  const [defaultModalCategory, setDefaultModalCategory] =
    useState<LegalLibraryCategory>('law_article');

  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(false);
  const [loadedPdfMime, setLoadedPdfMime] = useState<string>('application/pdf');
  const [importMessage, setImportMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const counts = useMemo(
    () => ({
      all: items.length,
      law_article: items.filter((i) => i.category === 'law_article').length,
      contract_template: items.filter((i) => i.category === 'contract_template').length,
      lawsuit_petition: items.filter((i) => i.category === 'lawsuit_petition').length,
      favorites: items.filter((i) => i.isFavorite).length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'favorites' && !item.isFavorite) return false;
      if (
        filter !== 'all' &&
        filter !== 'favorites' &&
        item.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.codeOrDomain.toLowerCase().includes(q) ||
        (item.articleNumber || '').toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        (item.attachmentName || '').toLowerCase().includes(q) ||
        (item.notes || '').toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, filter, searchQuery]);

  const activeItem =
    filteredItems.find((i) => i.id === selectedId) || filteredItems[0] || null;

  // Load binary PDF/image attachment into an Object URL whenever activeItem changes
  useEffect(() => {
    let revoked = false;
    let currentObjectUrl: string | null = null;
    setShowPdfPreview(false);

    async function loadAttachment() {
      if (!activeItem) {
        setPdfPreviewUrl(null);
        return;
      }

      if (activeItem.attachmentId) {
        try {
          const record = await getLibraryBinaryFile(activeItem.attachmentId);
          if (revoked) return;
          if (record?.blob) {
            currentObjectUrl = URL.createObjectURL(record.blob);
            setLoadedPdfMime(record.type || 'application/pdf');
            setPdfPreviewUrl(currentObjectUrl);
            if (activeItem.content.startsWith('ملف PDF مرفق:')) {
              setShowPdfPreview(true);
            }
            return;
          }
        } catch (err) {
          console.error('Error loading binary PDF from IndexedDB:', err);
        }
      }

      if (activeItem.attachmentData) {
        if (!revoked) {
          setLoadedPdfMime(activeItem.attachmentType || 'application/pdf');
          setPdfPreviewUrl(activeItem.attachmentData);
        }
        return;
      }

      if (!revoked) {
        setPdfPreviewUrl(null);
      }
    }

    loadAttachment();

    return () => {
      revoked = true;
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
      }
    };
  }, [activeItem?.id, activeItem?.attachmentId, activeItem?.attachmentData, activeItem?.attachmentType]);

  const filledContent = useMemo(() => {
    if (!activeItem) return '';
    if (!selectedFillCaseId) return activeItem.content;
    const c = cases.find((cs) => cs.id === selectedFillCaseId);
    if (!c) return activeItem.content;

    const todayAr = new Date().toLocaleDateString('ar-EG');
    return activeItem.content
      .replace(/\[اسم الموكل\]/g, c.clientName || '[اسم الموكل]')
      .replace(/\[عنوان الموكل\]/g, c.clientAddress || '[عنوان الموكل]')
      .replace(/\[اسم الخصم\]/g, c.opponentName || '[اسم الخصم]')
      .replace(/\[اسم المحكمة\]/g, c.courtName || '[اسم المحكمة]')
      .replace(/\[الدائرة\]/g, c.chamberNumber || '[الدائرة]')
      .replace(/\[رقم القضية\]/g, c.caseNumber || '[رقم القضية]')
      .replace(/\[التاريخ\]/g, todayAr);
  }, [activeItem, selectedFillCaseId, cases]);

  const handleSaveItem = (saved: LegalLibraryItem) => {
    const exists = items.some((i) => i.id === saved.id);
    const updated = exists
      ? items.map((i) => (i.id === saved.id ? saved : i))
      : [saved, ...items];
    onUpdateItems(updated);
    setSelectedId(saved.id);
  };

  const handleDeleteItem = async (item: LegalLibraryItem) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المرجع من المكتبة؟')) return;
    if (item.attachmentId) {
      await deleteLibraryBinaryFile(item.attachmentId).catch(() => {});
    }
    const updated = items.filter((i) => i.id !== item.id);
    onUpdateItems(updated);
    if (selectedId === item.id) {
      setSelectedId(updated[0]?.id || '');
    }
  };

  const handleToggleFavorite = (id: string) => {
    const updated = items.map((i) =>
      i.id === id ? { ...i, isFavorite: !i.isFavorite } : i
    );
    onUpdateItems(updated);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDownloadTxt = (item: LegalLibraryItem, text: string) => {
    const blob = new Blob([`${item.title}\n${'='.repeat(40)}\n\n${text}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportLibraryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const loaded = await importLibraryJSON(file);
      onUpdateItems(loaded);
      setSelectedId(loaded[0]?.id || '');
      setImportMessage({ type: 'ok', text: `تم استيراد ${loaded.length} مرجعاً إلى المكتبة القانونية بنجاح.` });
      setTimeout(() => setImportMessage(null), 4000);
    } catch (err: unknown) {
      setImportMessage({ type: 'err', text: err instanceof Error ? err.message : 'فشل استيراد الملف' });
      setTimeout(() => setImportMessage(null), 4000);
    }
    e.target.value = '';
  };

  const handleDownloadAttachment = (item: LegalLibraryItem) => {
    const href = pdfPreviewUrl || item.attachmentData;
    if (!href || !item.attachmentName) return;
    const a = document.createElement('a');
    a.href = href;
    a.download = item.attachmentName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleOpenAddModal = (cat?: LegalLibraryCategory) => {
    setItemToEdit(null);
    setDefaultModalCategory(
      cat || (filter === 'contract_template' || filter === 'lawsuit_petition' ? filter : 'law_article')
    );
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src="./assets/aistudio/logo_a5727881.png"
            alt="شعار المكتبة القانونية الشاملة"
            className="w-12 h-12 rounded-xl object-cover border border-amber-500/40 shadow"
          />
          <div>
            <h2 className="text-base sm:text-lg font-black text-white">
              المكتبة القانونية الشاملة ومصرف الصيغ
            </h2>
            <p className="text-xs text-slate-300">
              أضف القوانين الكاملة بصيغة PDF (بأي حجم حتى &gt; 4 ميجابايت)، صيغ العقود، وصحف الدعاوى بدون إنترنت
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportLibraryJSON(items)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold"
            title="تصدير نسخة احتياطية للمكتبة"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">تصدير</span>
          </button>

          <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">استيراد</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportLibraryFile}
              className="hidden"
            />
          </label>

          <button
            onClick={() => handleOpenAddModal('law_article')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>إضافة قانون</span>
          </button>

          <button
            onClick={() =>
              handleOpenAddModal(
                filter === 'lawsuit_petition' ? 'lawsuit_petition' : 'contract_template'
              )
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة صيغة / صحيفة</span>
          </button>
        </div>
      </div>

      {importMessage && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-bold border ${
            importMessage.type === 'ok'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
          }`}
        >
          {importMessage.text}
        </div>
      )}

      {/* Category Filter Tabs & Search */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as LibraryFilter, label: `الكل (${counts.all})` },
            { id: 'law_article' as LibraryFilter, label: `القوانين (${counts.law_article})` },
            {
              id: 'contract_template' as LibraryFilter,
              label: `صيغ العقود (${counts.contract_template})`,
            },
            {
              id: 'lawsuit_petition' as LibraryFilter,
              label: `صحف الدعاوى (${counts.lawsuit_petition})`,
            },
            { id: 'favorites' as LibraryFilter, label: `المفضلة (${counts.favorites})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                filter === tab.id
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم القانون، رقم المادة، نوع العقد، صحيفة الدعوى، اسم ملف PDF، أو أي كلمة..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pr-9 pl-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Master-Detail Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Sidebar List */}
        <div className="lg:col-span-5 space-y-2 max-h-[680px] overflow-y-auto pr-0.5">
          {filteredItems.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm text-slate-400">
                لا توجد عناصر مطابقة لبحثك في هذا القسم.
              </p>
              <button
                onClick={() => handleOpenAddModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>أضف قانوناً أو مرجعاً جديداً</span>
              </button>
            </div>
          ) : (
            filteredItems.map((item) => {
              const meta = getCategoryMeta(item.category);
              const Icon = meta.icon;
              const isSelected = activeItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`cursor-pointer rounded-2xl p-3.5 border transition-all ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-500/60 shadow-lg'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg border ${meta.badgeClass}`}
                      >
                        <Icon className="w-3 h-3" />
                        {meta.label}
                      </span>
                      {item.articleNumber && (
                        <span className="text-[11px] font-black text-amber-300">
                          {item.articleNumber}
                        </span>
                      )}
                      {item.attachmentName && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          <FileText className="w-2.5 h-2.5" />
                          PDF {item.attachmentSize ? `• ${formatFileSize(item.attachmentSize)}` : ''}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(item.id);
                      }}
                      className="text-slate-500 hover:text-amber-400"
                      title="تفضيل"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          item.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {item.codeOrDomain}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Reader / Action Pane */}
        <div className="lg:col-span-7">
          {activeItem ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
              {/* Item Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${
                        getCategoryMeta(activeItem.category).badgeClass
                      }`}
                    >
                      {getCategoryMeta(activeItem.category).label}
                    </span>
                    <span className="text-xs font-bold text-slate-300">
                      {activeItem.codeOrDomain}
                    </span>
                    {activeItem.articleNumber && (
                      <span className="text-xs font-black text-amber-400">
                        • {activeItem.articleNumber}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {activeItem.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setItemToEdit(activeItem);
                      setIsModalOpen(true);
                    }}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                    title="تعديل"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(activeItem)}
                    className="p-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Large PDF Attachment Card + Embedded Viewer */}
              {activeItem.attachmentName && (
                <div className="bg-slate-950 border border-cyan-500/30 rounded-2xl p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-cyan-300 font-bold min-w-0">
                      <Paperclip className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="truncate">{activeItem.attachmentName}</div>
                        {activeItem.attachmentSize ? (
                          <div className="text-[10px] text-slate-400 font-normal">
                            الحجم: {formatFileSize(activeItem.attachmentSize)}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {pdfPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => setShowPdfPreview((p) => !p)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold"
                        >
                          {showPdfPreview ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>إخفاء المعاينة</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>معاينة PDF</span>
                            </>
                          )}
                        </button>
                      )}
                      {pdfPreviewUrl && (
                        <a
                          href={pdfPreviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                          <span>فتح PDF</span>
                        </a>
                      )}
                      {pdfPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(activeItem)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/25 hover:bg-cyan-600/40 text-cyan-200 border border-cyan-500/30 font-bold"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>تنزيل</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {showPdfPreview && pdfPreviewUrl && (
                    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                      {loadedPdfMime.startsWith('image/') ? (
                        <img
                          src={pdfPreviewUrl}
                          alt={activeItem.attachmentName}
                          className="max-h-[520px] mx-auto object-contain"
                        />
                      ) : (
                        <iframe
                          src={pdfPreviewUrl}
                          title={activeItem.attachmentName}
                          className="w-full h-[500px] bg-white"
                        />
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Auto-fill from a registered Case (for Contracts & Petitions) */}
              {activeItem.category !== 'law_article' && cases.length > 0 && (
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-emerald-300 font-bold">
                    <UserCheck className="w-4 h-4" />
                    <span>تعبئة بيانات الصيغة تلقائياً من قضية مسجلة:</span>
                  </div>
                  <select
                    value={selectedFillCaseId}
                    onChange={(e) => setSelectedFillCaseId(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="">-- بدون تعبئة (النص الأصلي) --</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.clientName} ({c.caseNumber} - {c.courtName})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Content Reader */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-xs sm:text-sm text-slate-100 leading-loose whitespace-pre-wrap max-h-[380px] overflow-y-auto font-sans">
                {filledContent}
              </div>

              {/* Practical Notes */}
              {activeItem.notes && (
                <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-100 leading-relaxed">
                  <strong className="text-amber-300 block mb-0.5">
                    ملاحظات وتنبيهات عملية:
                  </strong>
                  {activeItem.notes}
                </div>
              )}

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => handleCopyText(filledContent, activeItem.id)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow"
                >
                  {copiedId === activeItem.id ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>تم النسخ!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>نسخ النص كاملاً</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleDownloadTxt(activeItem, filledContent)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تنزيل كملف نصي</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold"
                >
                  <Printer className="w-3.5 h-3.5 text-sky-400" />
                  <span>طباعة</span>
                </button>

                <button
                  onClick={() => onSendToAI(activeItem)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/45 text-purple-200 border border-purple-500/40 text-xs font-bold mr-auto"
                >
                  <Sparkles className="w-4 h-4 text-purple-300" />
                  <span>تحليل / تطوير بالذكاء الصناعي</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">
              اختر قانوناً أو صيغة عقد أو صحيفة دعوى من القائمة لعرضها أو معاينة ملف الـ PDF الخاص بها.
            </div>
          )}

          {/* Reset factory templates option */}
          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('هل تريد استعادة القوانين والصيغ الافتراضية للمكتبة؟')) {
                  const reset = resetSampleLibraryItems();
                  onUpdateItems(reset);
                  setSelectedId(reset[0]?.id || '');
                }
              }}
              className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-amber-300"
            >
              <RotateCcw className="w-3 h-3" />
              <span>استعادة القوانين والصيغ الافتراضية</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <LibraryItemModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setItemToEdit(null);
        }}
        onSave={handleSaveItem}
        itemToEdit={itemToEdit}
        defaultCategory={defaultModalCategory}
      />
    </div>
  );
};
