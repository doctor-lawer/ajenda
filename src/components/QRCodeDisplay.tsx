import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { QrCode, Copy, Check, Download, ExternalLink, Smartphone } from 'lucide-react';

interface QRCodeDisplayProps {
  url: string;
  size?: number;
  showDetails?: boolean;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  url,
  size = 240,
  showDetails = true,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    QRCode.toDataURL(url, {
      width: size * 2,
      margin: 1.5,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((dataUri) => {
        setQrDataUrl(dataUri);
      })
      .catch((err) => {
        console.error('Error generating QR code:', err);
      });
  }, [url, size]);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'المفكرة_القضائية_QR_Code.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="flex flex-col items-center text-center space-y-3">
      {/* QR Code Container */}
      <div className="p-3 bg-white rounded-2xl shadow-xl border-4 border-amber-500/30 inline-block">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="رمز QR للمفكرة القضائية"
            style={{ width: `${size}px`, height: `${size}px` }}
            className="block rounded-lg"
          />
        ) : (
          <div
            style={{ width: `${size}px`, height: `${size}px` }}
            className="flex items-center justify-center bg-slate-100 text-slate-400 text-xs rounded-lg animate-pulse"
          >
            جارٍ توليد رمز QR...
          </div>
        )}
      </div>

      {showDetails && (
        <div className="space-y-2 w-full max-w-sm">
          <p className="text-xs text-slate-300 font-medium">
            وجّه كاميرا هاتفك الذكي (أندرويد أو آيفون) نحو الرمز لفتح البرنامج فوراً
          </p>

          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>تم نسخ الرابط!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ الرابط</span>
                </>
              )}
            </button>

            {qrDataUrl && (
              <button
                onClick={handleDownloadQR}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>حفظ صورة الـ QR</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
