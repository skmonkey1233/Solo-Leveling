import { Download, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';

function getPlatformHint() {
  const ua = navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isAndroid = ua.includes('android');

  if (isIos) return 'On iPhone/iPad: open in Safari, tap Share, then Add to Home Screen.';
  if (isAndroid) return 'On Android: tap Install App below, or use Chrome menu → Add to Home screen.';
  return 'On laptop: use the browser install icon in the address bar, or click Install App if available.';
}

export default function InstallPrompt({ compact = false }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    setInstalled(Boolean(isStandalone));

    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setMessage('ShadowQuest is ready to install on this device.');
    };

    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setMessage('ShadowQuest installed successfully.');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) {
      setMessage(getPlatformHint());
      return;
    }

    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setMessage(result.outcome === 'accepted' ? 'Installing ShadowQuest...' : getPlatformHint());
  };

  if (installed) {
    return (
      <div className={compact ? 'install-mini installed' : 'install-card installed'}>
        <Smartphone size={18} />
        <span>Installed app mode active</span>
      </div>
    );
  }

  return (
    <div className={compact ? 'install-mini' : 'install-card'}>
      <div>
        {!compact && <p className="eyebrow">Phase 3</p>}
        <h3>{compact ? 'Install App' : 'Install ShadowQuest'}</h3>
        {!compact && <p className="muted">Add it to your phone or laptop home screen and open it like a real app.</p>}
        {message && <p className="muted small-text">{message}</p>}
      </div>
      <button className="primary-btn" onClick={installApp}>
        <Download size={16} /> Install App
      </button>
    </div>
  );
}
