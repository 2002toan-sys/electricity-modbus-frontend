import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function PwaInstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installing, setInstalling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isStandalone()) return undefined;

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
      setError('');
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setError('');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt || installing) return;

    setInstalling(true);
    setError('');

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    } catch (installError) {
      console.error('Unable to open the PWA install prompt:', installError);
      setError('Không thể mở hộp thoại cài đặt. Hãy thử lại.');
    } finally {
      setInstalling(false);
    }
  };

  if (!installPrompt) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm text-red-700 shadow-lg">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleInstall}
        disabled={installing}
        aria-busy={installing}
        className="flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-900/20 transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:bg-blue-400"
      >
        <Download aria-hidden="true" className="h-5 w-5" />
        {installing ? 'Đang mở...' : 'Cài đặt ứng dụng'}
      </button>
    </div>
  );
}

export default PwaInstallButton;
