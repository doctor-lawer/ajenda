import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import SyncBar from './SyncBar';
import AuthGate from './AuthGate';
import AlertEngine from './AlertEngine';
import './index.css';

// تحويل تلقائي للأرقام الهندية إلى إنجليزية في جميع خانات الإدخال
document.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && /[٠-٩]/.test(el.value)) {
    const start = el.selectionStart;
    el.value = el.value.replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);
    if (start !== null) el.setSelectionRange(start, start);
  }
});

let lastFocusedField: HTMLInputElement | HTMLTextAreaElement | null = null;
document.addEventListener('focusin', (e) => {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement;
  if (el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && ['text', 'search', ''].includes(el.type)))) {
    lastFocusedField = el;
  }
});

function GlobalVoiceButton() {
  const [recording, setRecording] = useState(false);

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return alert('للتسجيل الصوتي المباشر، تأكد من منح صلاحية الميكروفون للتطبيق.');
    const rec = new SR();
    rec.lang = 'ar-EG';
    rec.onstart = () => setRecording(true);
    rec.onend = () => setRecording(false);
    rec.onresult = (ev: any) => {
      const text = ev.results?.[0]?.[0]?.transcript || '';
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
        alert('تم نسخ النص المملى صوتياً (اضغط داخل أي خانة كتابة أولاً للإدراج المباشر):\n' + text);
      }
    };
    rec.start();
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
