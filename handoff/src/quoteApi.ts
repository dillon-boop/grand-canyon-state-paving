import { useRef, useState } from 'react';

type Quote = { name: string; phone: string; projectType: 'residential-driveway' | 'commercial-lot' | 'private-road'; submissionId: string };
type Callbacks = { onSuccess: () => void; onSettled: () => void };
declare global { interface Window { GCSP_LEAD_ENDPOINT?: string } }

// Public URL only. No API keys, OAuth tokens, or private webhook URLs belong here.
// The receiver must persist durably and deduplicate submissionId before success.
function useMutation(callbacks: Callbacks) {
  const [isPending, setPending] = useState(false);
  const [isError, setError] = useState(false);
  const busy = useRef(false);
  function mutate(input: Quote) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError(false);
    void (async () => {
      try {
        const configured = window.GCSP_LEAD_ENDPOINT || '';
        if (!configured) throw new Error('Verified public lead endpoint not configured');
        const url = new URL(configured, window.location.origin);
        if (url.protocol !== 'https:') throw new Error('HTTPS endpoint required');
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 15000);
        try {
          const response = await fetch(url.href, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input), signal: controller.signal, credentials: 'omit',
          });
          if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Lead not confirmed');
          const result = await response.json();
          if (result?.success !== true || result?.stored !== true) throw new Error('Durable storage not confirmed');
          callbacks.onSuccess();
        } finally { window.clearTimeout(timer); }
      } catch { setError(true); }
      finally { busy.current = false; setPending(false); callbacks.onSettled(); }
    })();
  }
  return { mutate, isPending, isError };
}
export const trpc = { quote: { submit: { useMutation } } };
