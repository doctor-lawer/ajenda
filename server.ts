import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type LegalAIMode =
  | 'ask'
  | 'draft_petition'
  | 'draft_contract'
  | 'analyze_case'
  | 'summarize_text';

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

const ALLOWED_MODES: ReadonlyArray<LegalAIMode> = [
  'ask',
  'draft_petition',
  'draft_contract',
  'analyze_case',
  'summarize_text',
];

function getModeSystemInstruction(mode: LegalAIMode): string {
  const base =
    'أنت مستشار قانوني ومحامٍ عربي خبير ومحترف، تساعد المحامي داخل تطبيق "المفكرة القضائية للمحامي". ' +
    'اكتب دائماً بلغة عربية قانونية رصينة ودقيقة ومنظمة بعناوين ونقاط واضحة. ' +
    'قدّم تحليلاً عملياً مهنياً مع التنبيه عند وجود متطلبات إجرائية أو مواعيد طعن أو اختلاف تشريعي بين الدول العربية، ' +
    'واذكر بوضوح أن المسودات والاستشارات هي أداة مساعدة تتطلب مراجعة المحامي قبل التقديم الرسمي للمحكمة.';

  switch (mode) {
    case 'draft_petition':
      return (
        base +
        '\nمهمتك: صياغة صحيفة دعوى أو مذكرة دفاع قضائية متكاملة الأركان (الديباجة، اسم المحكمة والدائرة، بيانات المدعي والمدعى عليه، الوقائع مرتبة زمنياً، الأسانيد والمواد القانونية، والطلبات الختامية الجازمة) مع ترك أقواس واضحة [ ] لأي بيانات ناقصة.'
      );
    case 'draft_contract':
      return (
        base +
        '\nمهمتك: صياغة عقد قانوني محكم أو مراجعة بنود عقد لاكتشاف الثغرات والمخاطر، مع تنظيم المواد والبنود (التمهيد، الالتزامات المتبادلة، الثمن/الأتعاب، الشرط الجزائي، القوة القاهرة، المحكمة المختصة، التوقيعات).'
      );
    case 'analyze_case':
      return (
        base +
        '\nمهمتك: تحليل ملف القضية المرفق تحليلاً استراتيجياً: تحديد التكييف القانوني السليم، الدفوع الشكلية والموضوعية المحتملة، المستندات المطلوب تقديمها في الجلسة القادمة، ونقاط القوة والضعف في موقف الموكل والخصم.'
      );
    case 'summarize_text':
      return (
        base +
        '\nمهمتك: تلخيص المادة القانونية أو نص الحكم أو المستند المرفق واستخلاص القاعدة القانونية، الشروط، الاستثناءات، والآثار العملية في نقاط موجزة ومنظمة.'
      );
    case 'ask':
    default:
      return (
        base +
        '\nمهمتك: الإجابة عن الاستشارات القانونية وشرح مواد القوانين والإجراءات القضائية بدقة ووضوح، والاستشهاد بالمبادئ القانونية ذات الصلة.'
      );
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() &&
        process.env.GEMINI_API_KEY?.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({ status: 'ok', aiConfigured: hasKey });
  });

  app.post('/api/ai/legal-assist', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'خدمة الذكاء الصناعي غير مفعّلة حالياً. يرجى التأكد من إضافة مفتاح GEMINI_API_KEY في إعدادات الأسرار (Settings > Secrets).',
      });
      return;
    }

    const body = req.body as {
      mode?: unknown;
      prompt?: unknown;
      context?: unknown;
      history?: unknown;
    } | null;

    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'تنسيق الطلب غير صالح.' });
      return;
    }

    const mode: LegalAIMode =
      typeof body.mode === 'string' &&
      ALLOWED_MODES.includes(body.mode as LegalAIMode)
        ? (body.mode as LegalAIMode)
        : 'ask';

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) {
      res.status(400).json({ error: 'يرجى كتابة السؤال أو المطلوب صياغته أولاً.' });
      return;
    }
    if (prompt.length > 15000) {
      res.status(400).json({ error: 'النص المدخل طويل جداً (الحد الأقصى 15000 حرف).' });
      return;
    }

    const context =
      typeof body.context === 'string' ? body.context.trim().slice(0, 25000) : '';

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const validatedHistory: ChatHistoryTurn[] = [];
    for (const item of rawHistory) {
      if (
        item &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
      ) {
        validatedHistory.push({
          role: item.role,
          text: item.text.trim().slice(0, 8000),
        });
      }
    }

    const systemInstruction = getModeSystemInstruction(mode);
    const fullUserMessage = context
      ? `السياق والبيانات المرجعية من المفكرة/المكتبة:\n"""\n${context}\n"""\n\nطلب المحامي:\n${prompt}`
      : prompt;

    try {
      let responseText: string | undefined;

      if (validatedHistory.length > 0) {
        const chat = ai.chats.create({
          model: 'gemini-4-hydrogen',
          history: validatedHistory.map((turn) => ({
            role: turn.role,
            parts: [{ text: turn.text }],
          })),
          config: {
            systemInstruction,
          },
        });
        const result = await chat.sendMessage({ message: fullUserMessage });
        responseText = result.text;
      } else {
        const result = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: fullUserMessage,
          config: {
            systemInstruction,
          },
        });
        responseText = result.text;
      }

      if (!responseText || !responseText.trim()) {
        res.status(502).json({
          error: 'لم يرد نموذج الذكاء الصناعي بمحتوى نصي. يرجى إعادة المحاولة.',
        });
        return;
      }

      res.json({
        text: responseText,
        model: 'gemini-4-hydrogen',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء الاتصال بالذكاء الصناعي.';
      console.error('Gemini API error:', message);

      const lower = message.toLowerCase();
      if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
        res.status(403).json({
          error: 'تعذر التحقق من مفتاح Gemini API. يرجى مراجعة المفتاح في Settings > Secrets.',
        });
        return;
      }
      if (lower.includes('429') || lower.includes('resource_exhausted')) {
        res.status(429).json({
          error: 'تم تجاوز حد الطلبات المؤقت لخدمة الذكاء الصناعي. يرجى الانتظار قليلاً والمحاولة مرة أخرى.',
        });
        return;
      }

      res.status(500).json({
        error: `تعذر إتمام الطلب من الذكاء الصناعي: ${message}`,
      });
    }
  });

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Judicial Notebook server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
