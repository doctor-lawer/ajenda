import React, { useState } from 'react';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [savedUser, setSavedUser] = useState(() => localStorage.getItem('ajenda_auth_user') || '');
  const [savedPass, setSavedPass] = useState(() => localStorage.getItem('ajenda_auth_pass') || '');
  const [bioEnabled, setBioEnabled] = useState(() => localStorage.getItem('ajenda_bio_enabled') === '1');
  const [unlocked, setUnlocked] = useState(false);

  const [user, setUser] = useState(savedUser || 'المستشار/ طلعت');
  const [pass, setPass] = useState('');
  const [useBio, setUseBio] = useState(bioEnabled);

  const handleSetupOrLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.trim() || !pass.trim()) return alert('أدخل اسم المستخدم وكلمة المرور');
    if (!savedPass) {
      localStorage.setItem('ajenda_auth_user', user.trim());
      localStorage.setItem('ajenda_auth_pass', pass.trim());
      localStorage.setItem('ajenda_bio_enabled', useBio ? '1' : '0');
      setSavedUser(user.trim());
      setSavedPass(pass.trim());
      setBioEnabled(useBio);
      setUnlocked(true);
    } else if (user.trim() === savedUser && pass.trim() === savedPass) {
      setUnlocked(true);
    } else {
      alert('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const handleBiometric = async () => {
    try {
      const avail = await NativeBiometric.isAvailable();
      if (avail.isAvailable) {
        await NativeBiometric.verifyIdentity({
          reason: 'التحقق من هوية المستشار للدخول للأجندة',
          title: 'الدخول بالبصمة / التعرف على الوجه',
          subtitle: 'أجندة المستشار/ طلعت',
          description: 'ضع إصبعك على المستشعر أو انظر للكاميرا',
        });
        setUnlocked(true);
        return;
      }
    } catch {}

    try {
      if (window.PublicKeyCredential) {
        const challenge = new Uint8Array(32);
        crypto.getRandomValues(challenge);
        await navigator.credentials.create({
          publicKey: {
            challenge,
            rp: { name: 'أجندة المستشار/ طلعت' },
            user: { id: new Uint8Array(16), name: savedUser || 'talaat', displayName: savedUser || 'المستشار/ طلعت' },
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
            authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
            timeout: 30000,
          },
        });
        setUnlocked(true);
        return;
      }
    } catch {}

    alert('تأكد من تفعيل بصمة الإصبع أو التعرف على الوجه في إعدادات الهاتف/الكمبيوتر، أو ادخل بكلمة المرور.');
  };

  if (unlocked) return <>{children}</>;

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <form onSubmit={handleSetupOrLogin} className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="text-center space-y-1">
          <div className="text-3xl">⚖️</div>
          <h1 className="text-xl font-bold text-amber-400">أجندة المستشار/ طلعت</h1>
          <p className="text-xs text-slate-400">{savedPass ? 'تسجيل الدخول الآمن للمكتب' : 'إعداد حساب الحماية والبيانات البيومترية لأول مرة'}</p>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-400">اسم المستخدم</label>
            <input value={user} onChange={e => setUser(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 mt-1" />
          </div>
          <div>
            <label className="text-slate-400">كلمة المرور</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••" className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 mt-1 text-left" />
          </div>
          {!savedPass && (
            <label className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 cursor-pointer">
              <input type="checkbox" checked={useBio} onChange={e => setUseBio(e.target.checked)} className="accent-amber-500" />
              <span>تفعيل الدخول ببصمة الإصبع والتعرف على الوجه</span>
            </label>
          )}
        </div>

        <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm">
          {savedPass ? '🔓 دخول البرنامج' : '💾 حفظ البيانات والدخول'}
        </button>

        {savedPass && (
          <button type="button" onClick={handleBiometric} className="w-full py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs">
            👆 الدخول ببصمة الإصبع / التعرف على الوجه
          </button>
        )}
      </form>
    </div>
  );
}
