import React, { useState, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import SyncBar from './SyncBar';
import AuthGate from './AuthGate';
import AlertEngine from './AlertEngine';
import './index.css';

// 1. تحويل الأرقام الهندية لإنجليزية تلقائياً في كل خانات الإدخال
document.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && /[٠-٩]/.test(el.value)) {
    const start = el.selectionStart;
    el.value = el.value.replace(/[٠-٩]/g, (d) => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);
    if (start !== null) el.setSelectionRange(start, start);
  }
});

// 2. تلوين خلفيات بطاقات القضايا تلقائياً (أصفر قبل يومين، برتقالي قبل يوم، أحمر يوم الجلسة)
const colorizeCaseCards = () => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayMs = new Date(todayStr + 'T00:00:00').getTime();
  document.querySelectorAll('div, article, li, tr').forEach((el) => {
    const htmlEl = el as HTMLElement;
    if (htmlEl.children.length > 12 || htmlEl.offsetHeight > 450 || htmlEl.offsetHeight < 40) return;
    const match = htmlEl.innerText?.match(/20\d{2}-\d{2}-\d{2}/);
    if (!match) return;
    const targetMs = new Date(match[0] + 'T00:00:00').getTime();
    const diff = Math.round((targetMs - todayMs) / 86400000);
    if (diff === 0) {
      htmlEl.style.backgroundColor = 'rgba(185, 28, 28, 0.38)';
      htmlEl.style.borderColor = '#ef4444';
    } else if (diff === 1) {
      htmlEl.style.backgroundColor = 'rgba(194, 65, 12, 0.35)';
      htmlEl.style.borderColor = '#f97316';
    } else if (diff === 2) {
      htmlEl.style.backgroundColor = 'rgba(161, 98, 7, 0.35)';
      htmlEl.style.borderColor = '#eab308';
    }
  });
};
setInterval(colorizeCaseCards, 2000);

// 3. زر الإملاء الصوتي العائم الذكي (يعمل عبر WebSpeech أو تسجيل صوتي بالذكاء الاصطناعي)
let lastFocusedField: HTMLInputElement | HTMLTextAreaElement | null = null;
document.addEventListener('focusin', (e) => {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement;
  if (el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && ['text', 'search', ''].includes(el.type)))) {
    lastFocusedField = el;
  }
});

function insertIntoField(text: string) {
  if (!text) return;
  if (lastFocusedField) {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(lastFocusedField), 'value')?.set;
    const nextVal = lastFocusedField.value ? lastFocusedField.value + ' ' + text : text;
    if (setter) setter.call(lastFocusedField, nextVal);
    else lastFocusedField.value = nextVal;
    lastFocusedField.dispatchEvent(new Event('input', { bubbles: true }));
    lastFocusedField.focus();
  } else {
    navigator.clipboard.writeText(text);
    alert('تم نسخ النص المملى صوتياً:\n' + text);
  }
}

function GlobalVoiceButton() {
  const [recording, setRecording] = useState(false);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const toggleVoice = async () => {
    if (recording && mediaRecRef.current) {
      mediaRecRef.current.stop();
      setRecording(false);
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = 'ar-EG';
        rec.onstart = () => setRecording(true);
        rec.onend = () => setRecording(false);
        rec.onresult = (ev: any) => insertIntoField(ev.results?.[0]?.[0]?.transcript || '');
        rec.onerror = () => startAudioFallback();
        rec.start();
        return;
      } catch {}
    }
    startAudioFallback();
  };

  const startAudioFallback = async () => {
    const apiKey = (localStorage.getItem('ajenda_gemini_key') || localStorage.getItem('ajenda_key') || '').trim();
    if (!apiKey) return alert('لتشغيل الإملاء الصوتي بالذكاء الاصطناعي، أدخل مفتاح Gemini API أولاً في زر فحص المستندات.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          const b64 = (reader.result as string).split(',')[1] || '';
          const host = ['generativelanguage', 'googleapis', 'com'].join('.');
          const url = 'https://' + host + '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(apiKey);
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: 'حول هذا التسجيل الصوتي العربي إلى نص مكتوب بدقة تامة بدون مقدمات:' }, { inline_data: { mime_type: 'audio/webm', data: b64 } }] }],
            }),
          });
          const data = await res.json();
          insertIntoField((data.candidates?.[0]?.content?.parts?.[0]?.text || '').trim());
        };
        reader.readAsDataURL(blob);
      };
      mediaRecRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      alert('تأكد من السماح للتطبيق باستخدام الميكروفون.');
    }
  };

  return (
    <button
      type="button"
      onClick={toggleVoice}
      title="إملاء صوتي في أي خانة كتابة"
      className={'fixed bottom-5 left-5 z-[80] w-12 h-12 rounded-full shadow-2xl flex items-center justify-center text-xl font-bold border-2 ' + (recording ? 'bg-red-600 border-white animate-pulse text-white' : 'bg-amber-500 border-slate-900 text-slate-950')}
    >
      {recording ? '⏹️' : '🎤'}
    </button>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthGate>
      <AlertEngine />
      <SyncBar />
      <App />
      <GlobalVoiceButton />
    </AuthGate>
  </React.StrictMode>
);
