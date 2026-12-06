import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Eye,
  X,
  File,
  ExternalLink,
} from 'lucide-react';
import { LegalCase, CaseAttachment } from '../types';
import {
  saveLibraryBinaryFile,
  getLibraryBinaryFile,
  deleteLibraryBinaryFile,
  formatFileSize as formatBinaryFileSize,
} from '../utils/libraryFilesDB';

interface DocumentManagerProps {
  legalCase: LegalCase;
  onUpdateCase: (updatedCase: LegalCase) => void;
}

const CATEGORIES: Array<CaseAttachment['category']> = [
  'صحيفة دعوى',
  'توكيل رسمي',
  'حافظة مستندات',
  'مذكرة دفاع',
  'تقرير خبير',
  'صورة حكم',
  'أخرى',
];

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  legalCase,
  onUpdateCase,
}) => {
  const attachments = legalCase.attachments || [];

  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<CaseAttachment['category']>('صحيفة دعوى');
  const [docCustomName, setDocCustomName] = useState<string>('');
  const [docNotes, setDocNotes] = useState<string>('');
  const [previewDoc, setPreviewDoc] = useState<CaseAttachment | null>(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);
  const [activeFilterCategory, setActiveFilterCategory] = useState<string>('all');

  useEffect(() => {
    let revoked = false;
    let objUrl: string | null = null;

    async function loadPreviewUrl() {
      if (!previewDoc) {
        setPreviewObjectUrl(null);
        return;
      }
      if (previewDoc.attachmentId) {
        try {
          const rec = await getLibraryBinaryFile(previewDoc.attachmentId);
          if (revoked) return;
          if (rec?.blob) {
            objUrl = URL.createObjectURL(rec.blob);
            setPreviewObjectUrl(objUrl);
            return;
          }
        } catch (err) {
          console.error('Failed to load attachment from IndexedDB:', err);
        }
      }
      if (!revoked) {
        setPreviewObjectUrl(previewDoc.fileData || null);
      }
    }

    loadPreviewUrl();

    return () => {
      revoked = true;
      if (objUrl) {
        URL.revokeObjectURL(objUrl);
      }
    };
  }, [previewDoc]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const docId = `doc-${Date.now()}`;
      const attachmentId = `case-file-${docId}`;
      await saveLibraryBinaryFile(attachmentId, file, file.name);

      const newAttachment: CaseAttachment = {
        id: docId,
        name: docCustomName.trim() || file.name.replace(/\.[^/.]+$/, ''),
        category: selectedCategory,
        fileType:
          file.type ||
          (file.name.toLowerCase().endsWith('.pdf')
            ? 'application/pdf'
            : 'application/octet-stream'),
        fileName: file.name,
        fileSize: file.size,
        attachmentId,
        uploadDate: new Date().toISOString().split('T')[0],
        notes: docNotes.trim() || undefined,
      };

      const updatedAttachments = [newAttachment, ...attachments];
      const updatedCase: LegalCase = {
        ...legalCase,
        attachments: updatedAttachments,
        updatedAt: new Date().toISOString(),
      };

      onUpdateCase(updatedCase);
      setDocCustomName('');
      setDocNotes('');
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'تعذر حفظ الملف في الذاكرة المحلية.'
      );
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteAttachment = async (doc: CaseAttachment) => {
    if (!window.confirm(`هل أنت متأكد من حذف المستند: "${doc.name}"؟`)) return;

    if (doc.attachmentId) {
      await deleteLibraryBinaryFile(doc.attachmentId).catch(() => {});
    }

    const updatedAttachments = attachments.filter((item) => item.id !== doc.id);
    const updatedCase: LegalCase = {
      ...legalCase,
      attachments: updatedAttachments,
      updatedAt: new Date().toISOString(),
    };

    onUpdateCase(updatedCase);
    if (previewDoc?.id === doc.id) {
      setPreviewDoc(null);
    }
  };

  const handleDownload = async (doc: CaseAttachment) => {
    let href = doc.fileData || '';
    let tempObjUrl: string | null = null;

    if (doc.attachmentId) {
      try {
        const rec = await getLibraryBinaryFile(doc.attachmentId);
        if (rec?.blob) {
          tempObjUrl = URL.createObjectURL(rec.blob);
          href = tempObjUrl;
        }
      } catch (err) {
        console.error('Failed to download attachment:', err);
      }
    }

    if (!href) return;
    const link = document.createElement('a');
    link.href = href;
    link.download = doc.fileName || `${doc.name}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    if (tempObjUrl) {
      setTimeout(() => URL.revokeObjectURL(tempObjUrl!), 5000);
    }
  };

  const formatFileSize = (bytes: number) => {
    return formatBinaryFileSize(bytes) || '0 B';
  };

  const filteredAttachments = attachments.filter((doc) => {
    if (activeFilterCategory === 'all') return true;
    return doc.category === activeFilterCategory;
  });

  return (
    <div className="space-y-4">
      {/* Upload Box */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md">
        <div className="flex items-center justify-between border-b border-slate-700/70 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-white">
                إضافة مستند أو ملف PDF جديد إلى ملف الدعوى
              </h4>
              <p className="text-xs text-slate-400">
                يدعم ملفات PDF الكبيرة (&gt; 4 ميجابايت)، حوافظ المستندات، مذكرات الدفاع، والتوكيلات أوفلاين
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] text-slate-300 block mb-1">تصنيف المستند</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as CaseAttachment['category'])}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-300 block mb-1">مسمى المستند (اختياري)</label>
            <input
              type="text"
              value={docCustomName}
              onChange={(e) => setDocCustomName(e.target.value)}
              placeholder="مثال: أصل عريضة الدعوى المعلنة"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-300 block mb-1">ملاحظات على المستند</label>
            <input
              type="text"
              value={docNotes}
              onChange={(e) => setDocNotes(e.target.value)}
              placeholder="مثال: مقدم بحافظة المستندات بجلسة 15-5"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {uploadError && (
          <p className="text-xs text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded-xl px-3 py-2 font-bold">
            {uploadError}
          </p>
        )}

        {/* Drag & Click Upload Area */}
        <div className="relative border-2 border-dashed border-amber-500/40 hover:border-amber-400 bg-slate-900/60 rounded-xl p-4 sm:p-6 text-center transition-all cursor-pointer">
          <input
            type="file"
            accept=".pdf,application/pdf,image/*,.doc,.docx"
            onChange={handleFileUpload}
            disabled={isUploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="space-y-2 pointer-events-none">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
              <FileText className="w-6 h-6" />
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-200">
              {isUploading ? 'جارٍ حفظ ومعالجة المستند...' : 'انقر هنا لاختيار ملف PDF (حتى الأحجام الكبيرة > 4 ميجا) أو مستند'}
            </div>
            <p className="text-[11px] text-slate-400">
              يقبل ملفات PDF الكبيرة، الصور، والمستندات • تُحفظ في قاعدة البيانات المحلية أوفلاين بدون قيود
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setActiveFilterCategory('all')}
          className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
            activeFilterCategory === 'all'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
          }`}
        >
          جميع المستندات ({attachments.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = attachments.filter((a) => a.category === cat).length;
          if (count === 0) return null;
          return (
            <button
              key={cat}
              onClick={() => setActiveFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                activeFilterCategory === cat
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Attachments List */}
      {attachments.length === 0 ? (
        <div className="text-center py-10 bg-slate-900/60 rounded-2xl border border-dashed border-slate-800 space-y-2">
          <FileText className="w-10 h-10 text-slate-600 mx-auto" />
          <h4 className="text-xs sm:text-sm font-bold text-slate-300">
            لا توجد مستندات أو ملفات PDF مرفقة في هذا الملف بعد
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            يمكنك إرفاق عريضة الدعوى، التوكيل، تقارير الخبراء، أو صور الأحكام للوصول إليها مباشرة في أي لحظة.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredAttachments.map((doc) => {
            const isPDF = doc.fileType === 'application/pdf' || doc.fileName?.toLowerCase().endsWith('.pdf');
            const isImage = doc.fileType?.startsWith('image/');

            return (
              <div
                key={doc.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 space-y-3 transition-colors shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        isPDF
                          ? 'bg-rose-950/40 border border-rose-800/40 text-rose-400'
                          : isImage
                          ? 'bg-cyan-950/40 border border-cyan-800/40 text-cyan-400'
                          : 'bg-amber-950/40 border border-amber-800/40 text-amber-400'
                      }`}>
                        {isPDF ? 'PDF' : isImage ? 'IMG' : 'DOC'}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 inline-block mb-1">
                          {doc.category}
                        </span>
                        <h5 className="text-xs sm:text-sm font-bold text-white truncate" title={doc.name}>
                          {doc.name}
                        </h5>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteAttachment(doc)}
                      title="حذف المستند"
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-2 text-[11px] text-slate-400 space-y-0.5">
                    <p className="truncate">الملف: <span className="text-slate-300">{doc.fileName}</span></p>
                    <div className="flex items-center gap-3">
                      <span>الحجم: {formatFileSize(doc.fileSize)}</span>
                      <span>•</span>
                      <span>تاريخ الإضافة: {doc.uploadDate}</span>
                    </div>
                    {doc.notes && (
                      <p className="text-slate-300 bg-slate-950/40 p-1.5 rounded border border-slate-800/80 mt-1.5 italic">
                        {doc.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Document Action Buttons */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                  <button
                    onClick={() => setPreviewDoc(doc)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold border border-amber-500/30 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>معاينة المستند</span>
                  </button>

                  <button
                    onClick={() => handleDownload(doc)}
                    title="تنزيل الملف"
                    className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PDF & DOCUMENT PREVIEW MODAL */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs border border-rose-500/30 shrink-0">
                  PDF
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm sm:text-base font-bold text-white truncate max-w-md">
                    {previewDoc.name}
                  </h4>
                  <span className="text-[11px] text-slate-400 block truncate">
                    {previewDoc.category} • {previewDoc.fileName} ({formatFileSize(previewDoc.fileSize)})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {previewObjectUrl && (
                  <a
                    href={previewObjectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">فتح في تبويب</span>
                  </a>
                )}
                <button
                  onClick={() => handleDownload(previewDoc)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تنزيل</span>
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Preview Frame */}
            <div className="flex-1 bg-slate-950 overflow-auto p-2 sm:p-4 flex items-center justify-center">
              {!previewObjectUrl ? (
                <div className="text-xs text-slate-400">جارٍ تجهيز معاينة الملف...</div>
              ) : previewDoc.fileType === 'application/pdf' ||
                previewDoc.fileName?.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewObjectUrl}
                  title={previewDoc.name}
                  className="w-full h-full rounded-xl border border-slate-800 bg-white"
                />
              ) : previewDoc.fileType?.startsWith('image/') ? (
                <img
                  src={previewObjectUrl}
                  alt={previewDoc.name}
                  className="max-w-full max-h-full object-contain rounded-xl shadow-lg"
                />
              ) : (
                <div className="text-center p-8 space-y-3">
                  <File className="w-12 h-12 text-slate-600 mx-auto" />
                  <p className="text-sm text-slate-300">
                    هذا الملف بصيغة {previewDoc.fileType || 'مستند'}، يمكنك تنزيله مباشرة لفتحه.
                  </p>
                  <button
                    onClick={() => handleDownload(previewDoc)}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>تنزيل وفتح الملف الآن</span>
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-2.5 bg-slate-800/60 border-t border-slate-700/80 flex items-center justify-between text-xs text-slate-400">
              <span>تاريخ الإضافة: {previewDoc.uploadDate}</span>
              <button
                onClick={() => setPreviewDoc(null)}
                className="text-amber-400 font-bold hover:underline"
              >
                إغلاق المعاينة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
