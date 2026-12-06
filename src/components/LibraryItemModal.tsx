import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  FileSignature,
  ScrollText,
  Save,
  Sparkles,
  Upload,
  Paperclip,
  Star,
  Loader2,
  Trash2,
  FileText,
} from 'lucide-react';
import { LegalLibraryCategory, LegalLibraryItem } from '../types';
import {
  saveLibraryBinaryFile,
  deleteLibraryBinaryFile,
  formatFileSize,
} from '../utils/libraryFilesDB';

interface LibraryItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: LegalLibraryItem) => void;
  itemToEdit?: LegalLibraryItem | null;
  defaultCategory?: LegalLibraryCategory;
}

const DOMAIN_SUGGESTIONS: Record<LegalLibraryCategory, string[]> = {
  law_article: [
    'القانون المدني',
    'قانون العقوبات',
    'قانون الإجراءات الجنائية',
    'قانون المرافعات المدنية والتجارية',
    'قانون الأحوال الشخصية',
    'قانون العمل',
    'القانون التجاري',
    'قانون مجلس الدولة',
  ],
  contract_template: [
    'عقود البيع والعقارات',
    'عقود الإيجار',
    'عقود العمل والتوظيف',
    'عقود الشركات والمشاركة',
    'عقود المقاولات والتوريد',
    'اتفاقيات أتعاب المحاماة',
  ],
  lawsuit_petition: [
    'مدني وتجاري',
    'مدني وعقاري',
    'أحوال شخصية (أسرة)',
    'جنائي وجنح مباشرة',
    'عمالي',
    'إداري (مجلس الدولة)',
  ],
};

export const LibraryItemModal: React.FC<LibraryItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  itemToEdit,
  defaultCategory = 'law_article',
}) => {
  const [category, setCategory] = useState<LegalLibraryCategory>(defaultCategory);
  const [title, setTitle] = useState('');
  const [codeOrDomain, setCodeOrDomain] = useState('');
  const [articleNumber, setArticleNumber] = useState('');
  const [content, setContent] = useState('');
  const [notes, setNotes] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  const [existingAttachmentId, setExistingAttachmentId] = useState<string | undefined>(undefined);
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [attachmentSize, setAttachmentSize] = useState<number | undefined>(undefined);
  const [attachmentType, setAttachmentType] = useState<string | undefined>(undefined);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [removedOriginalAttachmentId, setRemovedOriginalAttachmentId] = useState<string | undefined>(
    undefined
  );

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setAiError(null);
    setSaveError(null);
    setPendingFile(null);
    setRemovedOriginalAttachmentId(undefined);

    if (itemToEdit) {
      setCategory(itemToEdit.category);
      setTitle(itemToEdit.title);
      setCodeOrDomain(itemToEdit.codeOrDomain);
      setArticleNumber(itemToEdit.articleNumber || '');
      setContent(itemToEdit.content);
      setNotes(itemToEdit.notes || '');
      setTagsText((itemToEdit.tags || []).join('، '));
      setIsFavorite(Boolean(itemToEdit.isFavorite));
      setExistingAttachmentId(itemToEdit.attachmentId);
      setAttachmentName(itemToEdit.attachmentName);
      setAttachmentSize(itemToEdit.attachmentSize);
      setAttachmentType(itemToEdit.attachmentType);
    } else {
      setCategory(defaultCategory);
      setTitle('');
      setCodeOrDomain(DOMAIN_SUGGESTIONS[defaultCategory][0]);
      setArticleNumber('');
      setContent('');
      setNotes('');
      setTagsText('');
      setIsFavorite(false);
      setExistingAttachmentId(undefined);
      setAttachmentName(undefined);
      setAttachmentSize(undefined);
      setAttachmentType(undefined);
    }
  }, [isOpen, itemToEdit, defaultCategory]);

  if (!isOpen) return null;

  const hasPdfOrAttachment = Boolean(pendingFile || existingAttachmentId || itemToEdit?.attachmentData);

  const handleImportTextFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (text) {
        setContent((prev) => (prev ? `${prev}\n\n${text}` : text));
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^/.]+$/, ''));
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAttachPdf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (existingAttachmentId) {
      setRemovedOriginalAttachmentId(existingAttachmentId);
      setExistingAttachmentId(undefined);
    }

    setPendingFile(file);
    setAttachmentName(file.name);
    setAttachmentSize(file.size);
    setAttachmentType(file.type || 'application/pdf');
    setSaveError(null);

    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
    }
    e.target.value = '';
  };

  const handleRemoveAttachment = () => {
    if (existingAttachmentId) {
      setRemovedOriginalAttachmentId(existingAttachmentId);
    }
    setPendingFile(null);
    setExistingAttachmentId(undefined);
    setAttachmentName(undefined);
    setAttachmentSize(undefined);
    setAttachmentType(undefined);
  };

  const handleDraftWithAI = async () => {
    if (!title.trim() && !content.trim()) {
      setAiError('اكتب عنوان القانون أو العقد أو الصحيفة أولاً ليقوم الذكاء الصناعي بصياغتها.');
      return;
    }
    if (!navigator.onLine) {
      setAiError('هذه الميزة تتطلب اتصالاً بالإنترنت لاستشارة الذكاء الصناعي.');
      return;
    }

    setIsGeneratingAI(true);
    setAiError(null);

    const mode =
      category === 'contract_template'
        ? 'draft_contract'
        : category === 'lawsuit_petition'
          ? 'draft_petition'
          : 'ask';

    const prompt =
      category === 'law_article'
        ? `اكتب شرحاً وملخصاً قانونياً منظماً مع أهم المواد والتطبيقات القضائية حول: "${title}" ${articleNumber ? `(${articleNumber})` : ''} في مجال "${codeOrDomain}". ${content ? `ملاحظات إضافية: ${content}` : ''}`
        : category === 'contract_template'
          ? `صُغ لي نموذج عقد قانوني متكامل ومحتَرِف بعنوان: "${title || 'عقد اتفاق'}" في مجال "${codeOrDomain}" مع استخدام أقواس واضحة [ ] للبيانات القابلة للتعبئة. ${content ? `متطلبات خاصة: ${content}` : ''}`
          : `صُغ لي نموذج صحيفة دعوى قضائية رسمية مكتملة الأركان بعنوان: "${title || 'صحيفة دعوى'}" في مجال "${codeOrDomain}" مع أقواس [ ] لبيانات الموكل والخصم والمحكمة. ${content ? `وقائع مطلوبة: ${content}` : ''}`;

    try {
      const res = await fetch('/api/ai/legal-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'تعذر توليد النص من الذكاء الصناعي.');
      }
      if (data?.text) {
        setContent(data.text);
      }
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'حدث خطأ أثناء الاتصال بالذكاء الصناعي.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);

    if (!title.trim()) {
      setSaveError('يرجى إدخال عنوان القانون أو الصيغة أولاً.');
      return;
    }

    if (!content.trim() && !hasPdfOrAttachment) {
      setSaveError('يرجى إدخال النص الكامل أو إرفاق ملف PDF.');
      return;
    }

    setIsSaving(true);
    try {
      const itemId = itemToEdit?.id || `lib-${Date.now()}`;
      let finalAttachmentId = existingAttachmentId;
      let finalAttachmentData = pendingFile ? undefined : itemToEdit?.attachmentData;

      if (removedOriginalAttachmentId) {
        await deleteLibraryBinaryFile(removedOriginalAttachmentId).catch(() => {});
      }

      if (pendingFile) {
        finalAttachmentId = `file-${itemId}-${Date.now()}`;
        await saveLibraryBinaryFile(finalAttachmentId, pendingFile, pendingFile.name);
        finalAttachmentData = undefined;
      } else if (!attachmentName) {
        finalAttachmentId = undefined;
        finalAttachmentData = undefined;
      }

      const now = new Date().toISOString();
      const tags = tagsText
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean);

      const finalContent =
        content.trim() ||
        `ملف PDF مرفق: ${attachmentName || title.trim()}${attachmentSize ? ` (${formatFileSize(attachmentSize)})` : ''}\nيمكنك فتح الملف ومعاينته مباشرة من زر «معاينة PDF» بالأسفل.`;

      const savedItem: LegalLibraryItem = {
        id: itemId,
        category,
        title: title.trim(),
        codeOrDomain: codeOrDomain.trim() || DOMAIN_SUGGESTIONS[category][0],
        articleNumber: category === 'law_article' ? articleNumber.trim() || undefined : undefined,
        content: finalContent,
        notes: notes.trim() || undefined,
        tags,
        isFavorite,
        isCustom: itemToEdit ? itemToEdit.isCustom : true,
        attachmentId: finalAttachmentId,
        attachmentName,
        attachmentSize,
        attachmentType,
        attachmentData: finalAttachmentData,
        createdAt: itemToEdit?.createdAt || now,
        updatedAt: now,
      };

      onSave(savedItem);
      onClose();
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'تعذر حفظ الملف في الذاكرة المحلية للجهاز.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-slate-950/80 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
              {category === 'law_article' ? (
                <BookOpen className="w-5 h-5" />
              ) : category === 'contract_template' ? (
                <FileSignature className="w-5 h-5" />
              ) : (
                <ScrollText className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {itemToEdit
                  ? category === 'law_article'
                    ? 'تعديل قانون في المكتبة'
                    : category === 'contract_template'
                      ? 'تعديل صيغة عقد'
                      : 'تعديل صحيفة دعوى'
                  : category === 'law_article'
                    ? 'إضافة قانون جديد (PDF أو نص)'
                    : category === 'contract_template'
                      ? 'إضافة صيغة عقد جديدة'
                      : 'إضافة صحيفة دعوى جديدة'}
              </h3>
              <p className="text-[11px] text-slate-400">
                يدعم إضافة ملفات PDF كبيرة الحجم (أكبر من 4 ميجابايت) وحفظها محلياً بدون إنترنت
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Category Picker */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'law_article' as LegalLibraryCategory, label: 'إضافة قانون', icon: BookOpen },
              { id: 'contract_template' as LegalLibraryCategory, label: 'صيغة عقد', icon: FileSignature },
              { id: 'lawsuit_petition' as LegalLibraryCategory, label: 'صحيفة دعوى', icon: ScrollText },
            ].map((cat) => {
              const Icon = cat.icon;
              const selected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    if (!itemToEdit) {
                      setCodeOrDomain(DOMAIN_SUGGESTIONS[cat.id][0]);
                    }
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition-all ${
                    selected
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Large PDF Upload Box (Prominent for Adding Full Laws as PDF > 4MB) */}
          <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <FileText className="w-4 h-4" />
                <span>إرفاق ملف PDF للقانون أو الصيغة (يدعم الملفات الكبيرة &gt; 4 ميجابايت)</span>
              </div>

              <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer shadow transition-colors">
                <Paperclip className="w-3.5 h-3.5" />
                <span>{attachmentName ? 'تغيير ملف PDF' : 'اختيار ملف PDF'}</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf,image/*"
                  onChange={handleAttachPdf}
                  className="hidden"
                />
              </label>
            </div>

            {attachmentName ? (
              <div className="flex items-center justify-between gap-2 bg-emerald-950/35 border border-emerald-500/40 rounded-xl px-3 py-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-emerald-200 truncate">{attachmentName}</div>
                    {attachmentSize ? (
                      <div className="text-[10px] text-emerald-300/80">
                        الحجم: {formatFileSize(attachmentSize)} • محفوظ بقاعدة الملفات الكبيرة بدون حد 4 ميجا
                      </div>
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveAttachment}
                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/50 hover:text-rose-300 shrink-0"
                  title="إزالة الملف المرفق"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">
                يمكنك رفع ملف قانون كامل بصيغة PDF (حتى 10 أو 50 ميجابايت وأكثر) وسيُحفظ على جهازك للمعاينة والبحث بدون إنترنت دون الحاجة لكتابة النص يدوياً.
              </p>
            )}
          </div>

          {/* Title + Law/Article Number */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={category === 'law_article' ? 'sm:col-span-2' : 'sm:col-span-3'}>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {category === 'law_article'
                  ? 'اسم أو عنوان القانون *'
                  : category === 'contract_template'
                    ? 'اسم صيغة العقد *'
                    : 'عنوان صحيفة الدعوى *'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  category === 'law_article'
                    ? 'مثال: القانون المدني الكامل أو قانون الإيجارات أو قانون العمل'
                    : category === 'contract_template'
                      ? 'مثال: عقد شراكة وتأسيس شركة تضامن'
                      : 'مثال: صحيفة دعوى إخلاء لعدم سداد الأجرة'
                }
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            {category === 'law_article' && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  رقم القانون / المادة
                </label>
                <input
                  type="text"
                  value={articleNumber}
                  onChange={(e) => setArticleNumber(e.target.value)}
                  placeholder="مثال: قانون 131 لسنة 1948"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Code / Domain + Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {category === 'law_article' ? 'تصنيف القانون / الفرع' : 'التصنيف / المجال'}
              </label>
              <input
                type="text"
                list="library-domain-suggestions"
                value={codeOrDomain}
                onChange={(e) => setCodeOrDomain(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
              <datalist id="library-domain-suggestions">
                {DOMAIN_SUGGESTIONS[category].map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                كلمات مفتاحية للبحث (مفصولة بفاصلة)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="مثال: مدني، عقوبات، تعويض، إخلاء"
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Content Editor + AI Assistant + Text Import */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-300">
                {hasPdfOrAttachment
                  ? 'نص أو فهرس مختصر (اختياري لوجود ملف PDF مرفق)'
                  : 'النص الكامل *'}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  <span>استيراد من ملف نصي</span>
                  <input
                    type="file"
                    accept=".txt,.md,.text"
                    onChange={handleImportTextFile}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleDraftWithAI}
                  disabled={isGeneratingAI}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600/45 text-purple-200 border border-purple-500/40 text-[11px] font-bold disabled:opacity-50"
                >
                  {isGeneratingAI ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                  )}
                  <span>
                    {isGeneratingAI ? 'جارٍ الصياغة...' : 'صياغة / إكمال بالذكاء الصناعي'}
                  </span>
                </button>
              </div>
            </div>

            {aiError && (
              <p className="text-[11px] text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg px-2.5 py-1.5">
                {aiError}
              </p>
            )}

            <textarea
              required={!hasPdfOrAttachment}
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                hasPdfOrAttachment
                  ? 'يمكنك ترك هذا الحقل فارغاً عند إرفاق ملف PDF، أو كتابة وصف مختصر لمحتوى القانون...'
                  : 'اكتب نص القانون أو صيغة العقد أو صحيفة الدعوى هنا...'
              }
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-xs sm:text-sm text-slate-100 leading-relaxed focus:outline-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              ملاحظات عملية أو تعديلات تشريعية مرتبطة (اختياري)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: آخر التعديلات، أحكام النقض المرتبطة، أو تنبيهات العمل..."
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none"
            />
          </div>

          {/* Favorite Toggle */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setIsFavorite((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                isFavorite
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>حفظ في المفضلة</span>
            </button>
          </div>

          {saveError && (
            <p className="text-xs text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded-xl px-3 py-2 font-bold">
              {saveError}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جارٍ الحفظ...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{itemToEdit ? 'حفظ التعديلات' : 'حفظ في المكتبة'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
