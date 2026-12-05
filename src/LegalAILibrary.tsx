import React, { useState, useEffect } from 'react';

export interface LegalTemplate {
  id: string;
  category: 'laws' | 'contracts' | 'pleadings';
  title: string;
  content: string;
  updatedAt: string;
}

const DEFAULT_TEMPLATES: LegalTemplate[] = [
  {
    id: 'law-1',
    category: 'laws',
    title: 'المادة 147 من القانون المدني المصري (العقد شريعة المتعاقدين)',
    content: '1- العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين، أو للأسباب التي يقررها القانون.\n2- ومع ذلك إذا طرأت حوادث استثنائية عامة لم يكن في الوسع توقعها وترتب على حدوثها أن تنفيذ الالتزام التعاقدي، وإن لم يصبح مستحيلاً، صار مرهقاً للمدين بحيث يهدده بخسارة فادحة، جاز للقاضي تبعاً للظروف وبعد الموازنة بين مصلحة الطرفين أن يرد الالتزام المرهق إلى الحد المعقول. ويقع باطلاً كل اتفاق على خلاف ذلك.',
    updatedAt: '2026-01-01'
  },
  {
    id: 'contract-1',
    category: 'contracts',
    title: 'نموذج عقد بيع ابتدائي (عقار / شقة سكنية)',
    content: 'عقد بيع ابتدائي\nإنه في يوم ........ الموافق .... / .... / 2026م، تحرر هذا العقد بين كل من:\nأولاً: السيد/ ........................ المقيم في ........................ (طرف أول - بائع)\nثانياً: السيد/ ........................ المقيم في ........................ (طرف ثانٍ - مشترٍ)\n\nتمهيد:\nيمتلك الطرف الأول ما هو الشقة رقم (..) بالدور (..) بالعقار الكائن في ........................، وقد رغب في بيعها للطرف الثاني القابل لذلك وفقاً للبنود الآتية:\nالبند الأول: يعتبر التمهيد السابق جزءاً لا يتجزأ من هذا العقد.\nالبند الثاني: باع وأسقط وتنازل الطرف الأول بكافة الضمانات الفعلية والقانونية إلى الطرف الثاني القابل لذلك ما هو ........................\nالبند الثالث (الثمن): تم هذا البيع نظير ثمن إجمالي وقدره ............ جنيهاً مصرياً دُفع منه مبلغ ............ بمجلس العقد، والباقي يُسدد على النحو التالي: ........................\nالبند الرابع (الملكية والتسليم): يقر الطرف الأول بخلو العين المبيعة من كافة الحقوق العينية الأصلية والتبعية، ويلتزم بتسليمها فور التوقيع.\n\nالطرف الأول (البائع)                        الطرف الثاني (المشتري)',
    updatedAt: '2026-01-01'
  },
  {
    id: 'pleading-1',
    category: 'pleadings',
    title: 'نموذج صحيفة دعوى صحة ونفاذ عقد بيع',
    content: 'إنه في يوم ........ الموافق .... / .... / 2026م\nبناءً على طلب السيد/ ........................ المقيم في ........................ وموطنه المختار مكتب الأستاذ/ طلعت مرعي المحامي.\nأنا ............ محضر محكمة ............ الجزئية قد انتقلت وأعلنت:\nالسيد/ ........................ المقيم في ........................ مخاطباً مع/ ............\n\nالموضوع:\nبموجب عقد بيع ابتدائي مؤرخ ..../..../2026 باع المعلن إليه للطالب ما هو ........................ نظير ثمن إجمالي قدره ............ جنيه مدفوع بالكامل. وحيث تقاعس المعلن إليه عن الحضور أمام الشهر العقاري للتوقيع على العقد النهائي رغم إنذاره، مما اضطر الطالب لإقامة هذه الدعوى.\n\nبناءً عليه:\nأنا المحضر سالف الذكر قد انتقلت وأعلنت المعلن إليه بصورة من هذه الصحيفة وكلفته بالحضور أمام محكمة ............ الكائن مقرها ............ بجلستها المنعقدة علناً يوم ........ الموافق ..../..../2026 من الساعة الثامنة صباحاً وما بعدها ليسمع الحكم بصحة ونفاذ عقد البيع المؤرخ ..../..../2026 والمتضمن بيع ........................ مع إلزامه بالمصاريف ومقابل أتعاب المحاماة.\n\nولأجل العلم،،،',
    updatedAt: '2026-01-01'
  }
];

export default function LegalAILibrary({ onBack }: { onBack?: () => void }) {
  const [activeTab, setActiveTab] = useState<'ai' | 'laws' | 'contracts' | 'pleadings'>('ai');
  const [templates, setTemplates] = useState<LegalTemplate[]>(() => {
    const saved = localStorage.getItem('ajenda_legal_library_v1');
    return saved ? JSON.parse(saved) : DEFAULT_TEMPLATES;
  });

  // إعدادات الذكاء الاصطناعي
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('ajenda_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(!localStorage.getItem('ajenda_gemini_key'));
  const [aiTask, setAiTask] = useState<'contract' | 'pleading' | 'law_search' | 'defenses'>('contract');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);

  // إدارة المكتبة
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<LegalTemplate | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<'laws' | 'contracts' | 'pleadings'>('contracts');

  useEffect(() => {
    localStorage.setItem('ajenda_legal_library_v1', JSON.stringify(templates));
  }, [templates]);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('ajenda_gemini_key', key.trim());
    setShowKeyInput(false);
  };

  const handleAskAI = async () => {
    if (!apiKey.trim()) {
      setShowKeyInput(true);
      alert('يرجى إدخال مفتاح Google Gemini API أولاً لتشغيل المساعد القانوني.');
      return;
    }
    if (!aiPrompt.trim()) return;

    setLoading(true);
    setAiResponse('');

    const systemPrompts: Record<typeof aiTask, string> = {
      contract: 'أنت مستشار قانوني مصري خبير في صياغة العقود. قم بصياغة عقد قانوني متكامل ومحكم البنود وفق القانون المدني والتجاري المصري بناءً على البيانات التالية، مع ترك فراغات واضحة للبيانات الناقصة:',
      pleading: 'أنت محامٍ بالنقض ومستشار قانوني مصري. قم بصياغة صحيفة دعوى أو مذكرة دفاع قانونية رصينة ومستوفاة للأسانيد القانونية وفق قانون المرافعات والقوانين المصرية بناءً على الوقائع التالية:',
      law_search: 'أنت موسوعة قانونية مصرية. اذكر نصوص مواد القانون المصري ذات الصلة بالاستفسار التالي بدقة، مع بيان رقم المادة واسم القانون وشرح موجز لتطبيقها العملي:',
      defenses: 'أنت مستشار قانوني مصري خبير. حلل الوقائع التالية واستخرج كافة الدفوع الشكلية والموضوعية والثغرات القانونية لصالح الموكل وفق أحكام محكمة النقض المصرية:'
    };

    try {
      const response = await fetch(
        `https://googleapis.com{apiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompts[aiTask]}\n\nالطلب:\n${aiPrompt}` }] }]
          })
        }
      );

      const data = await response.json();
      if (data.error) {
        setAiResponse(`خطأ من الخادم: ${data.error.message}`);
      } else {
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'لم يتم استلام رد.';
        setAiResponse(text);
      }
    } catch (err: any) {
      setAiResponse(`تعذر الاتصال بالذكاء الاصطناعي. تأكد من اتصالك بالإنترنت.\nالتفاصيل: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const saveAIResultToLibrary = () => {
    if (!aiResponse) return;
    const targetCat = aiTask === 'contract' ? 'contracts' : aiTask === 'law_search' ? 'laws' : 'pleadings';
    const newItem: LegalTemplate = {
      id: Date.now().toString(),
      category: targetCat,
      title: aiPrompt.slice(0, 60) + (aiPrompt.length > 60 ? '...' : ''),
      content: aiResponse,
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setTemplates([newItem, ...templates]);
    alert('تم حفظ الصيغة في المكتبة بنجاح!');
  };

  const handleSaveTemplate = () => {
    if (!editTitle.trim() || !editContent.trim()) return;
    if (selectedItem) {
      setTemplates(templates.map(t => t.id === selectedItem.id ? { ...t, title: editTitle, content: editContent, category: editCategory, updatedAt: new Date().toISOString().split('T')[0] } : t));
      setSelectedItem({ ...selectedItem, title: editTitle, content: editContent, category: editCategory });
    } else {
      const created: LegalTemplate = {
        id: Date.now().toString(),
        category: editCategory,
        title: editTitle,
        content: editContent,
        updatedAt: new Date().toISOString().split('T')[0]
      };
      setTemplates([created, ...templates]);
      setSelectedItem(created);
    }
    setIsEditing(false);
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا البند من المكتبة؟')) {
      setTemplates(templates.filter(t => t.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
    }
  };

  const filteredItems = templates.filter(
    t => t.category === activeTab && (t.title.includes(searchQuery) || t.content.includes(searchQuery))
  );

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans">
      {/* الشريط العلوي */}
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-500/30">
        <div>
          <h1 className="text-xl font-bold text-amber-400">المساعد الذكي ومكتبة الصيغ والقوانين</h1>
          <p className="text-xs text-slate-400">مكتب المستشار/ طلعت مرعي • حفظ محلي وصياغة بالذكاء الاصطناعي</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowKeyInput(!showKeyInput)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-sm border border-amber-500/30"
          >
            🔑 مفتاح الذكاء الاصطناعي
          </button>
          {onBack && (
            <button
              onClick={onBack}
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm"
            >
              العودة للأجندة ↩
            </button>
          )}
        </div>
      </div>

      {/* نافذة إدخال مفتاح API */}
      {showKeyInput && (
        <div className="max-w-6xl mx-auto mt-4 p-4 rounded-xl bg-slate-900 border border-amber-500/40">
          <p className="text-sm text-amber-300 mb-2 font-semibold">أدخل مفتاح Google Gemini API (مجاني من Google AI Studio):</p>
          <div className="flex gap-2">
            <input
              type="password"
              value={apiKey}

            onChange={(e) => setApiKey(e.target.value)}
placeholder="AIzaSy..."
className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-left text-sm"
/>
<button
onClick={() => saveApiKey(apiKey)}
className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-sm"
>
حفظ المفتاح



)}
{/* التبويبات الرئيسية */}

{[
{ id: 'ai', label: '🤖 المساعد القانوني الذكي' },
{ id: 'laws', label: '⚖️ أكواد ومواد القوانين' },
{ id: 'contracts', label: '📝 نماذج العقود' },
{ id: 'pleadings', label: '🏛️ نماذج الصحف والمذكرات' }
].map((tab) => (
<button
key={tab.id}
onClick={() => { setActiveTab(tab.id as any); setSelectedItem(null); setIsEditing(false); }}
className={px-4 py-2 rounded-xl font-bold text-sm transition ${ activeTab === tab.id ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20' : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800' }}
>
{tab.label}

))}
{/* محتوى تبويب الذكاء الاصطناعي */}
{activeTab === 'ai' && (

اختر نوع المهمة القانونية:
{[
{ id: 'contract', label: 'صياغة عقد جديد' },
{ id: 'pleading', label: 'صياغة صحيفة دعوى / مذكرة' },
{ id: 'law_search', label: 'استخراج نصوص ومواد قانونية' },
{ id: 'defenses', label: 'تحليل وقائع واستخراج دفوع' }
].map((t) => (
<button
key={t.id}
onClick={() => setAiTask(t.id as any)}
className={p-2.5 rounded-xl text-xs font-bold border text-center ${ aiTask === t.id ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400' }}
>
{t.label}

))}
اكتب تفاصيل الطلب أو الوقائع:
<textarea
rows={7}
value={aiPrompt}
onChange={(e) => setAiPrompt(e.target.value)}
placeholder="مثال: صياغة عقد إيجار محدد المدة لمدة 3 سنوات لشقة سكنية بالقاهرة بقيمة إيجارية 5000 جنيه وشرط جزائي..."
className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm focus:border-amber-400 outline-none"
/>
{loading ? 'جاري الصياغة والبحث القانوني...' : '✨ تنفيذ بالذكاء الاصطناعي'}

النتيجة القانونية:
{aiResponse && (

<button
onClick={() => navigator.clipboard.writeText(aiResponse)}
className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
>
📋 نسخ


💾 حفظ في المكتبة


)}




)}
{/* محتوى تبويبات المكتبة (القوانين / العقود / الصحف) /}
{activeTab !== 'ai' && (

{/ القائمة الجانبية */}


<input
type="text"
value={searchQuery}
onChange={(e) => setSearchQuery(e.target.value)}
placeholder="بحث في العنوان أو النص..."
className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
/>
<button
onClick={() => {
setSelectedItem(null);
setEditTitle('');
setEditContent('');
setEditCategory(activeTab);
setIsEditing(true);
}}
className="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
>
+ إضافة

{filteredItems.map((item) => (
<div
key={item.id}
onClick={() => { setSelectedItem(item); setIsEditing(false); }}
className={p-3 rounded-xl cursor-pointer border transition ${ selectedItem?.id === item.id ? 'bg-amber-500/20 border-amber-400' : 'bg-slate-950 border-slate-800 hover:border-slate-700' }}
>
{item.title}
تحديث: {item.updatedAt}

))}
{filteredItems.length === 0 && (
لا توجد عناصر مطابقة. اضغط «+ إضافة» لإنشاء صيغة جديدة.
)}

{/* مساحة العرض والتحرير */}

{isEditing ? (

{selectedItem ? 'تعديل الصيغة' : 'إضافة صيغة / مادة قانونية جديدة'}
<input
type="text"
value={editTitle}
onChange={(e) => setEditTitle(e.target.value)}
placeholder="عنوان المادة القانونية أو النموذج..."
className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
/>
<textarea
rows={14}
value={editContent}
onChange={(e) => setEditContent(e.target.value)}
placeholder="اكتب أو الصق النص القانوني كاملاً هنا..."
className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm leading-relaxed"
/>


حفظ

<button onClick={() => setIsEditing(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-sm">
إلغاء



) : selectedItem ? (


{selectedItem.title}

<button
onClick={() => navigator.clipboard.writeText(selectedItem.content)}
className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs"
>
📋 نسخ النص

<button
onClick={() => {
setEditTitle(selectedItem.title);
setEditContent(selectedItem.content);
setEditCategory(selectedItem.category);
setIsEditing(true);
}}
className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs"
>
✏️ تعديل

<button
onClick={() => handleDeleteTemplate(selectedItem.id)}
className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs"
>
🗑️ حذف




{selectedItem.content}


) : (

اختر مادة قانونية أو نموذج عقد أو صحيفة من القائمة الجانبية لعرضها، أو أضف نموذجاً جديداً.

)}


)}

);
}
