import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  Scale,
  ScrollText,
  FileSignature,
  Briefcase,
  FileText,
  Copy,
  Check,
  BookmarkPlus,
  Trash2,
  Loader2,
  AlertCircle,
  WifiOff,
  BookOpen,
} from 'lucide-react';
import {
  AIChatMessage,
  LegalAIMode,
  LegalCase,
  LegalLibraryCategory,
  LegalLibraryItem,
} from '../types';

interface LegalAIViewProps {
  cases: LegalCase[];
  libraryItems: LegalLibraryItem[];
  onSaveToLibrary: (item: LegalLibraryItem) => void;
  initialLibraryItem?: LegalLibraryItem | null;
  onClearInitialLibraryItem?: () => void;
}

const AI_MODES: Array<{
  id: LegalAIMode;
  label: string;
  description: string;
  placeholder: string;
  icon: React.ComponentType<{ className?: string }>;
  suggestions: string[];
}> = [
  {
    id: 'ask',
    label: 'استشارة وبحث قانوني',
    description: 'اسأل عن المواد القانونية، الدفوع، ومواعيد الطعن والإجراءات',
    placeholder: 'اكتب استشارتك القانونية أو اسأل عن مادة قانونية معينة...',
    icon: Scale,
    suggestions: [
      'ما هي الدفوع الشكلية والموضوعية في دعوى التعويض عن الإخلال بعقد؟',
      'اشرح شروط قبول دعوى صحة ونفاذ عقد البيع الابتدائي.',
      'ما هي مواعيد الاستئناف والنقض في الأحكام المدنية والتجارية؟',
    ],
  },
  {
    id: 'draft_petition',
    label: 'صياغة صحيفة دعوى / مذكرة',
    description: 'إنشاء مسودة صحيفة دعوى أو مذكرة دفاع متكاملة الأركان',
    placeholder: 'اذكر وقائع الدعوى وأطرافها وطلبات الموكل لصياغة الصحيفة...',
    icon: ScrollText,
    suggestions: [
      'صُغ صحيفة دعوى طرد للغصب وتسليم شقة سكنية مع التعويض.',
      'اكتب مذكرة دفاع ختامية بطلب رفض الدعوى لعدم الثبوت وكيدية الاتهام.',
      'صُغ صحيفة استئناف حكم مدني لخطأ في تطبيق القانون والقصور في التسبيب.',
    ],
  },
  {
    id: 'draft_contract',
    label: 'صياغة ومراجعة عقد',
    description: 'صياغة العقود المحكمة أو فحص عقد لاكتشاف الثغرات والمخاطر',
    placeholder: 'اكتب نوع العقد وبنوده أو الصق نص العقد لمراجعته واكتشاف الثغرات...',
    icon: FileSignature,
    suggestions: [
      'صُغ عقد شراكة في شركة تجارية يتضمن بند فض المنازعات وحماية رأس المال.',
      'راجع العقد المرفق من المكتبة واستخرج أي ثغرات قد تضر بمصلحة الموكل.',
      'أضف بند شرط جزائي وتنفيذ عيني محكم لعقد مقاولة وإنشاءات.',
    ],
  },
  {
    id: 'analyze_case',
    label: 'تحليل قضية من المفكرة',
    description: 'اختر قضية من مفكرتك ليقوم الذكاء الصناعي باقتراح خطة الجلسة والدفوع',
    placeholder: 'حدد القضية أعلاه ثم اكتب ما تريد تحليله (مثلاً: خطة الجلسة القادمة)...',
    icon: Briefcase,
    suggestions: [
      'حلّل موقف الموكل في هذه القضية واقترح أهم الدفوع والمستندات المطلوبة للجلسة القادمة.',
      'لخّص مسار الجلسات السابقة واقترح مسودة طلبات في المرافعة القادمة.',
    ],
  },
  {
    id: 'summarize_text',
    label: 'تلخيص مادة أو حكم',
    description: 'تلخيص المواد القانونية أو نصوص الأحكام والمستندات في نقاط مركزة',
    placeholder: 'الصق نص المادة أو الحكم أو المستند المراد تلخيصه هنا...',
    icon: FileText,
    suggestions: [
      'لخّص المرجع المختار من المكتبة في نقاط عملية ومبادئ رئيسية.',
      'استخرج القاعدة القانونية والشروط العملية من النص المرفق.',
    ],
  },
];

function formatCaseContext(c: LegalCase): string {
  const sessionsSummary =
    c.sessions.length > 0
      ? c.sessions
          .map(
            (s) =>
              `- جلسة ${s.date}: الغرض (${s.purpose}) | القرار/الملاحظة: ${s.decisionOrNotes}`
          )
          .join('\n')
      : 'لا توجد جلسات سابقة مسجلة.';

  const judgmentSummary = c.finalJudgment
    ? `تاريخ الحكم: ${c.finalJudgment.judgmentDate} | الدرجة: ${c.finalJudgment.degree} | المنطوق: ${c.finalJudgment.verdictText}`
    : 'لم يصدر حكم نهائي بعد.';

  return [
    `بيانات القضية من المفكرة:`,
    `- الموكل: ${c.clientName}`,
    `- الخصم: ${c.opponentName || 'غير محدد'}`,
    `- رقم القضية: ${c.caseNumber} (${c.caseType})`,
    `- المحكمة والدائرة: ${c.courtName} - ${c.chamberNumber}`,
    `- الحالة الحالية: ${c.status}`,
    `- الجلسة القادمة: ${c.nextSessionDate || 'غير محددة'} (${c.nextSessionPurpose || ''})`,
    `- ملاحظات عامة: ${c.notes || 'لا يوجد'}`,
    `- سجل الجلسات:\n${sessionsSummary}`,
    `- الحكم النهائي:\n${judgmentSummary}`,
  ].join('\n');
}

export const LegalAIView: React.FC<LegalAIViewProps> = ({
  cases,
  libraryItems,
  onSaveToLibrary,
  initialLibraryItem,
  onClearInitialLibraryItem,
}) => {
  const [mode, setMode] = useState<LegalAIMode>('ask');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [selectedLibraryId, setSelectedLibraryId] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('');
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [savedMsgId, setSavedMsgId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (initialLibraryItem) {
      setSelectedLibraryId(initialLibraryItem.id);
      if (initialLibraryItem.category === 'contract_template') {
        setMode('draft_contract');
        setPrompt(
          `راجع صيغة "${initialLibraryItem.title}" المرفقة من المكتبة، واقترح تحسينات لحماية الموكل وسد أي ثغرات قانونية.`
        );
      } else if (initialLibraryItem.category === 'lawsuit_petition') {
        setMode('draft_petition');
        setPrompt(
          `طوّر صيغة "${initialLibraryItem.title}" المرفقة من المكتبة مع تعزيز الأسانيد والدفوع القانونية.`
        );
      } else {
        setMode('ask');
        setPrompt(
          `اشرح "${initialLibraryItem.title}" (${initialLibraryItem.articleNumber || initialLibraryItem.codeOrDomain}) المرفقة من المكتبة وبيّن تطبيقاتها العملية وأهم الدفوع المرتبطة بها.`
        );
      }
      onClearInitialLibraryItem?.();
    }
  }, [initialLibraryItem, onClearInitialLibraryItem]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const currentModeConfig = AI_MODES.find((m) => m.id === mode) || AI_MODES[0];

  const handleSend = async (customPrompt?: string) => {
    const textToSend = (customPrompt ?? prompt).trim();
    if (!textToSend || isLoading) return;

    if (!navigator.onLine) {
      setError('المساعد القانوني بالذكاء الصناعي يتطلب اتصالاً بالإنترنت. تعمل باقي أقسام المفكرة والمكتبة أوفلاين بالكامل.');
      return;
    }

    setError(null);

    const contextParts: string[] = [];
    const chosenCase = cases.find((c) => c.id === selectedCaseId);
    if (chosenCase) {
      contextParts.push(formatCaseContext(chosenCase));
    }
    const chosenLib = libraryItems.find((l) => l.id === selectedLibraryId);
    if (chosenLib) {
      contextParts.push(
        `مرجع من المكتبة القانونية (${chosenLib.title} - ${chosenLib.codeOrDomain}${chosenLib.articleNumber ? ` - ${chosenLib.articleNumber}` : ''}):\n${chosenLib.content}`
      );
    }

    const userMsg: AIChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text: textToSend,
      mode,
      timestamp: new Date().toISOString(),
    };

    const historySnapshot = messages.slice(-8).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/legal-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          prompt: textToSend,
          context: contextParts.join('\n\n'),
          history: historySnapshot,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data?.error || 'تعذر الحصول على رد من خادم الذكاء الصناعي.'
        );
      }

      const aiMsg: AIChatMessage = {
        id: `msg-m-${Date.now()}`,
        role: 'model',
        text: data.text,
        mode,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء الاتصال بالمساعد القانوني الذكي.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAIResponseToLibrary = (msg: AIChatMessage) => {
    const category: LegalLibraryCategory =
      msg.mode === 'draft_contract'
        ? 'contract_template'
        : msg.mode === 'draft_petition'
          ? 'lawsuit_petition'
          : 'law_article';

    const defaultTitle =
      category === 'contract_template'
        ? 'صيغة عقد مُعدّة بالذكاء الصناعي'
        : category === 'lawsuit_petition'
          ? 'صحيفة دعوى مُعدّة بالذكاء الصناعي'
          : 'بحث واستشارة قانونية محفوظة';

    const firstLine =
      msg.text
        .split('\n')
        .find((l) => l.trim().length > 4)
        ?.replace(/[#*`]/g, '')
        .trim()
        .slice(0, 70) || defaultTitle;

    const now = new Date().toISOString();
    const newItem: LegalLibraryItem = {
      id: `lib-ai-${Date.now()}`,
      category,
      title: firstLine,
      codeOrDomain: 'مُنشأ بالذكاء الصناعي',
      content: msg.text,
      notes: 'تم حفظ هذه الصياغة من المستشار القانوني الذكي. يُرجى مراجعتها وتخصيص البيانات.',
      tags: ['ذكاء صناعي', 'مسودة'],
      isFavorite: false,
      isCustom: true,
      createdAt: now,
      updatedAt: now,
    };

    onSaveToLibrary(newItem);
    setSavedMsgId(msg.id);
    setTimeout(() => setSavedMsgId(null), 3000);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/50 via-slate-900 to-slate-900 border border-purple-500/35 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-500/40">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              المستشار القانوني بالذكاء الصناعي
            </h2>
            <p className="text-xs text-slate-300">
              صياغة صحف الدعاوى والعقود، شرح مواد القوانين، وتحليل قضايا المفكرة بضغطة زر
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>محادثة جديدة</span>
          </button>
        )}
      </div>

      {!isOnline && (
        <div className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-3.5 flex items-center gap-2.5 text-xs text-amber-200">
          <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            أنت تعمل الآن بدون إنترنت — المساعد الذكي يحتاج لاتصال بالإنترنت، بينما القضايا والمكتبة والأتعاب تعمل أوفلاين بالكامل.
          </span>
        </div>
      )}

      {/* Mode Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {AI_MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-right transition-all ${
                active
                  ? 'bg-purple-600/25 border-purple-400 text-purple-200 shadow'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-purple-300' : 'text-slate-400'}`} />
              <span className="text-[11px] sm:text-xs font-bold leading-tight">
                {m.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Context Connectors (Case + Library Item) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 mb-1">
            <Briefcase className="w-3.5 h-3.5" />
            <span>ربط قضية من المفكرة كمرجع (اختياري):</span>
          </label>
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 focus:border-purple-400 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
          >
            <option value="">-- بدون ربط قضية --</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.clientName} | {c.caseNumber} ({c.courtName})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300 mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>ربط مادة أو صيغة من المكتبة (اختياري):</span>
          </label>
          <select
            value={selectedLibraryId}
            onChange={(e) => setSelectedLibraryId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 focus:border-purple-400 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
          >
            <option value="">-- بدون ربط مرجع من المكتبة --</option>
            {libraryItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.articleNumber ? `${item.articleNumber} - ` : ''}
                {item.title} ({item.codeOrDomain})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat / Drafting Workspace */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
        <div className="p-4 sm:p-5 space-y-4 min-h-[280px] max-h-[500px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="space-y-4 py-4">
              <div className="text-center space-y-1">
                <p className="text-sm font-bold text-white">
                  {currentModeConfig.label}
                </p>
                <p className="text-xs text-slate-400">
                  {currentModeConfig.description}
                </p>
              </div>

              <div className="space-y-2 max-w-2xl mx-auto">
                <span className="block text-[11px] font-bold text-slate-400 text-center">
                  أمثلة سريعة يمكنك تجربتها بضغطة واحدة:
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {currentModeConfig.suggestions.map((sug, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(sug)}
                      className="text-right text-xs bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 text-slate-200 px-3.5 py-2.5 rounded-xl transition-colors"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-start' : 'items-stretch'
                }`}
              >
                <div
                  className={`rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-loose whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-50 max-w-2xl'
                      : 'bg-slate-950/85 border border-slate-800 text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[10px] font-black ${
                        msg.role === 'user' ? 'text-amber-300' : 'text-purple-300'
                      }`}
                    >
                      {msg.role === 'user' ? 'طلب المحامي' : 'المستشار القانوني الذكي'}
                    </span>

                    {msg.role === 'model' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(msg.text);
                            setCopiedMsgId(msg.id);
                            setTimeout(() => setCopiedMsgId(null), 2500);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>نُسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSaveAIResponseToLibrary(msg)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/30 text-[10px] font-bold"
                        >
                          <BookmarkPlus className="w-3 h-3" />
                          <span>
                            {savedMsgId === msg.id ? 'تم الحفظ في المكتبة ✓' : 'حفظ في المكتبة'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                  {msg.text}
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-purple-300 bg-purple-950/30 border border-purple-500/30 rounded-xl px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جارٍ التحليل والصياغة القانونية...</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 text-xs text-rose-200 bg-rose-950/40 border border-rose-500/40 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Prompt Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-slate-800 bg-slate-950/80 p-3 flex items-end gap-2"
        >
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={currentModeConfig.placeholder}
            className="flex-1 bg-slate-900 border border-slate-700 focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white resize-none focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow transition-colors disabled:opacity-45 shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">إرسال</span>
          </button>
        </form>
      </div>
    </div>
  );
};
