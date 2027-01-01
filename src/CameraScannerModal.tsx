import React, { useRef, useState, useEffect } from 'react';

interface Props {
  mode: 'ocr' | 'barcode';
  onResult: (value: string) => void;
  onClose: () => void;
}

export default function CameraScannerModal({ mode, onResult, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [manualText, setManualText] = useState('');

  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 2560 },
        },
      })
      .then((s) => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() =>
        alert('تعذر فتح الكاميرا مباشرة. يمكنك اختيار صورة المستند من الاستوديو أو لصق الرابط يدوياً.')
      );

    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const processFrame = async (base64Data: string, mime = 'image/jpeg') => {
    const apiKey = (
      localStorage.getItem('ajenda_gemini_key') ||
      localStorage.getItem('ajenda_key') ||
      ''
    ).trim();
    if (!apiKey) return alert('أدخل مفتاح Gemini API أولاً في زر فحص المستندات.');
    setBusy(true);
    const prompt =
      mode === 'barcode'
        ? 'اقرأ رمز QR أو الباركود في هذه الصورة واستخرج الرابط أو النص الموجود بداخله فقط بدون أي شرح:'
        : 'أنت ماسح ضوئي OCR فائق الدقة لصفحات A4 القانونية. استخرج كل النص المكتوب في هذه الصفحة كاملة كما هو بدقة تامة بدون مقدمات أو تعليقات:';

    try {
      const host = ['generativelanguage', 'googleapis', 'com'].join('.');
      const url =
        'https://' +
        host +
        '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' +
        encodeURIComponent(apiKey);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mime, data: base64Data } },
              ],
            },
          ],
        }),
      });
      const data = await res.json();
      const out = (data.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
      if (out) {
        onResult(out);
        onClose();
      } else {
        alert('لم يتم التعرف على محتوى واضح، تأكد من وضوح الإضاءة.');
      }
    } catch {
      alert('تعذر الاتصال بالماسح الذكي.');
    }
    setBusy(false);
  };

  const captureCamera = () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c) return;
    c.width = v.videoWidth || 1920;
    c.height = v.videoHeight || 2560;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const b64 = c.toDataURL('image/jpeg', 0.92).split(',')[1];
    processFrame(b64);
  };

  const uploadFallback = (file?: File) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () =>
      processFrame((r.result as string).split(',')[1] || '', file.type || 'image/jpeg');
    r.readAsDataURL(file);
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-[95] bg-black/95 flex items-center justify-center p-2 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-xl w-full p-3 space-y-2.5 my-auto text-xs text-slate-100">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <h3 className="font-bold text-amber-400 text-sm">
            {mode === 'barcode'
              ? '📲 قارئ باركود الدائرة / التليجرام'
              : '📷 الماسح الضوئي الحي (إطار صفحة A4 كاملة)'}
          </h3>
          <button onClick={onClose} className="px-2.5 py-1 rounded bg-slate-800">
            ✕
          </button>
        </div>

        <div className="relative bg-black rounded-xl overflow-hidden w-full max-h-[68vh] aspect-[1/1.414] mx-auto border-2 border-amber-400/60">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain" />
          <div className="pointer-events-none absolute inset-2 border border-dashed border-amber-300/70 rounded-lg flex items-end justify-center pb-1">
            <span className="bg-black/70 text-amber-300 px-2 py-0.5 rounded text-[10px]">
              ضع صفحة A4 بالكامل داخل الإطار
            </span>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="flex gap-2">
          <button
            onClick={captureCamera}
            disabled={busy}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
          >
            {busy
              ? '⏳ جاري مسح الصفحة...'
              : mode === 'barcode'
              ? '📸 مسح الباركود'
              : '📸 التقاط واستخراج نص الصفحة'}
          </button>
          <label className="px-3 py-2.5 rounded-xl bg-slate-800 text-amber-300 font-bold cursor-pointer flex items-center">
            🖼️ من الجهاز
            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadFallback(e.target.files?.[0])}
              className="hidden"
            />
          </label>
        </div>

        {mode === 'barcode' && (
          <div className="flex gap-2 pt-1 border-t border-slate-800">
            <input
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="أو الصق رابط تليجرام الدائرة يدوياً..."
              dir="ltr"
              className="flex-1 p-2 rounded bg-slate-950 border border-slate-700 text-left"
            />
            <button
              onClick={() => {
                if (manualText.trim()) {
                  onResult(manualText.trim());
                  onClose();
                }
              }}
              className="px-3 py-1.5 rounded bg-sky-600 text-white font-bold"
            >
              حفظ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
