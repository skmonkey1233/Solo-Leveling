import { CloudOff, Wifi } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function NetworkStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return (
    <div className={online ? 'network-pill online' : 'network-pill offline'}>
      {online ? <Wifi size={14} /> : <CloudOff size={14} />}
      <span>{online ? 'Online' : 'Offline mode'}</span>
    </div>
  );
}
