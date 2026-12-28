import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import SyncBar from './SyncBar';
import AuthGate from './AuthGate';
import AlertEngine from './AlertEngine';
import './index.css';

// تحويل تلقائي للأرقام الهندية (١٢٣) إلى إنجليزية (123) في جميع خانات الإدخال
document.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && /[٠-٩]/.test(el.value)) {
    const start = el.selectionStart;
    el.value = el.value.replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);
    if (start !== null) el.setSelectionRange(start, start);
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthGate>
      <AlertEngine />
      <SyncBar />
      <App />
    </AuthGate>
  </React.StrictMode>
);
