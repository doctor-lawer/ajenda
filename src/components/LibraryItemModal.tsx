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
} from 'lucide-react';
import { LegalLibraryCategory, LegalLibraryItem } from '../types';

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
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [attachmentData, setAttachmentData] = useState<string | undefined>(undefined);

  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setAiError(null);
    if (itemToEdit) {
      setCategory(itemToEdit.category);
      setTitle(itemToEdit.title);
      setCodeOrDomain(itemToEdit.codeOrDomain);
      setArticleNumber(itemToEdit.articleNumber || '');
      setContent(itemToEdit.content);
      setNotes(itemToEdit.notes || '');
      setTagsText((itemToEdit.tags || []).join('، '));
      setIsFavorite(Boolean(itemToEdit.isFavorite));
      setAttachmentName(itemToEdit.attachmentName);
      setAttachmentData(itemToEdit.attachmentData);
    } else {
      setCategory(defaultCategory);
      setTitle('');
      setCodeOrDomain(DOMAIN_SUGGESTIONS[defaultCategory][0]);
      setArticleNumber('');
      setContent('');
      setNotes('');
      setTagsText('');
      setIsFavorite(false);
      setAttachmentName(undefined);
      setAttachmentData(undefined);
    }
  }, [isOpen, itemToEdit, defaultCategory]);

  if (!isOpen) return null;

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
    if (file.size > 4 * 1024 * 1024) {
      alert('حجم الملف المرفق كبير جداً، يرجى اختيار ملف أقل من 4 ميجابايت.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUri = typeof ev.target?.result === 'string' ? ev.target.result : undefined;
      if (dataUri) {
        setAttachmentName(file.name);
        setAttachmentData(dataUri);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDraftWithAI = async () => {
    if (!title.trim() && !content.trim()) {
      setAiError('اكتب عنوان المادة أو العقد أو الصحيفة أولاً ليقوم الذكاء الصناعي بصياغتها.');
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
        ? `اشرح واكتب الصياغة أو المبدأ القانوني المتعلق بـ: "${title}" ${articleNumber ? `(${articleNumber})` : ''} في مجال "${codeOrDomain}". ${content ? `ملاحظات إضافية: ${content}` : ''}`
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('يرجى إدخال العنوان والنص الكامل قبل الحفظ.');
      return;
    }

    const now = new Date().toISOString();
    const tags = tagsText
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean);

    const savedItem: LegalLibraryItem = {
      id: itemToEdit?.id || `lib-${Date.now()}`,
      category,
      title: title.trim(),
      codeOrDomain: codeOrDomain.trim() || DOMAIN_SUGGESTIONS[category][0],
      articleNumber: category === 'law_article' ? articleNumber.trim() || undefined : undefined,
      content: content.trim(),
      notes: notes.trim() || undefined,
      tags,
      isFavorite,
      isCustom: itemToEdit ? itemToEdit.isCustom : true,
      attachmentName,
      attachmentData,
      createdAt: itemToEdit?.createdAt || now,
      updatedAt: now,
    };

    onSave(savedItem);
    onClose();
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
                {itemToEdit ? 'تعديل مرجع في المكتبة القانونية' : 'إضافة مادة قانونية / صيغة عقد / صحيفة دعوى'}
              </h3>
              <p className="text-[11px] text-slate-400">
                يُحفظ في المكتبة الشخصية للعمل والرجوع إليه بدون إنترنت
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
              { id: 'law_article' as LegalLibraryCategory, label: 'مادة قانونية', icon: BookOpen },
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

          {/* Title + Article Number */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={category === 'law_article' ? 'sm:col-span-2' : 'sm:col-span-3'}>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {category === 'law_article'
                  ? 'عنوان المادة أو الموضوع القانوني *'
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
                    ? 'مثال: التعويض عن الإخلال بالالتزام التعاقدي'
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
                  رقم المادة
                </label>
                <input
                  type="text"
                  value={articleNumber}
                  onChange={(e) => setArticleNumber(e.target.value)}
                  placeholder="مثال: المادة 163"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Code / Domain + Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {category === 'law_article' ? 'اسم القانون / التشريع' : 'التصنيف / المجال'}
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
                placeholder="مثال: تعويض، مدني، فسخ، إخلاء"
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Content Editor + AI Assistant + Text Import */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-300">
                النص الكامل *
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
              required
              rows={9}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="اكتب نص المادة القانونية أو صيغة العقد أو صحيفة الدعوى هنا..."
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-xs sm:text-sm text-slate-100 leading-relaxed focus:outline-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              ملاحظات عملية أو أحكام نقض مرتبطة (اختياري)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: تنبيهات إجرائية أو مستندات يجب إرفاقها..."
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none"
            />
          </div>

          {/* Attachment & Favorite */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold cursor-pointer">
                <Paperclip className="w-3.5 h-3.5 text-amber-400" />
                <span>{attachmentName ? 'تغيير ملف PDF المرفق' : 'إرفاق ملف PDF مرجعي (اختياري)'}</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={handleAttachPdf}
                  className="hidden"
                />
              </label>
              {attachmentName && (
                <div className="flex items-center gap-1 text-[11px] text-emerald-300 bg-emerald-950/30 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                  <span className="truncate max-w-[140px]">{attachmentName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachmentName(undefined);
                      setAttachmentData(undefined);
                    }}
                    className="text-rose-400 hover:text-rose-300"
                    title="إزالة المرفق"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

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

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow"
            >
              <Save className="w-4 h-4" />
              <span>{itemToEdit ? 'حفظ التعديلات' : 'إضافة للمكتبة'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
