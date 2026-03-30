import { useEffect, useState } from 'react';

export type SDKStatus = 'loading' | 'ready' | 'error';

const OPTIONAL_PLUGIN_LIBRARIES = ['nearby', 'getPinDetails'] as const;
const scriptLoadPromises = new Map<string, Promise<void>>();

function isScriptReady(id: string) {
  if (typeof window === 'undefined') {
    return false;
  }

  switch (id) {
    case 'mappls-sdk-core':
      return Boolean(window.mappls);
    case 'mappls-sdk-plugin-nearby':
      return Boolean(window.mappls?.nearby);
    case 'mappls-sdk-plugin-getPinDetails':
      return Boolean(window.Mappls?.getPinDetails);
    default:
      return false;
  }
}

function ensureScript(id: string, src: string) {
  if (isScriptReady(id)) {
    return Promise.resolve();
  }

  const existingPromise = scriptLoadPromises.get(id);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = new Promise<void>((resolve, reject) => {
    const existingScript = document.getElementById(id) as HTMLScriptElement | null;
    let script = existingScript;

    const handleResolve = () => {
      if (script) {
        script.dataset.loaded = 'true';
        delete script.dataset.failed;
      }
      resolve();
    };

    const handleReject = () => {
      scriptLoadPromises.delete(id);
      if (script) {
        script.dataset.failed = 'true';
      }
      reject(new Error(`Failed to load ${src}`));
    };

    if (script) {
      if (script.src && script.src !== src) {
        script.remove();
        script = null;
      } else if (script.dataset.loaded === 'true' || isScriptReady(id)) {
        handleResolve();
        return;
      } else if (script.dataset.failed === 'true') {
        script.remove();
        script = null;
      }
    }

    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.src = src;
      script.defer = true;
      script.async = false;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    script.addEventListener('load', handleResolve, { once: true });
    script.addEventListener('error', handleReject, { once: true });

    if (isScriptReady(id)) {
      handleResolve();
    }
  });

  scriptLoadPromises.set(id, promise);
  return promise;
}

export function useMapplsLoader() {
  const [status, setStatus] = useState<SDKStatus>(() => (
    typeof window !== 'undefined' && window.mappls ? 'ready' : 'loading'
  ));

  useEffect(() => {
    const mapplsKey = import.meta.env.VITE_MAPPLS_KEY?.trim();
    let cancelled = false;

    async function loadSdk() {
      if (!mapplsKey) {
        setStatus('error');
        console.error('Mappls SDK failed to load: VITE_MAPPLS_KEY is missing.');
        return;
      }

      try {
        await ensureScript(
          'mappls-sdk-core',
          `https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=${mapplsKey}`
        );

        const pluginResults = await Promise.allSettled(
          OPTIONAL_PLUGIN_LIBRARIES.map((library) => ensureScript(
            `mappls-sdk-plugin-${library}`,
            `https://sdk.mappls.com/map/sdk/plugins?access_token=${mapplsKey}&v=3.0&libraries=${library}`
          ))
        );

        pluginResults.forEach((result, index) => {
          if (result.status === 'rejected') {
            console.warn(
              `Mappls optional plugin "${OPTIONAL_PLUGIN_LIBRARIES[index]}" failed to load.`,
              result.reason
            );
          }
        });

        if (!cancelled && window.mappls) {
          setStatus('ready');
          return;
        }

        throw new Error('Mappls SDK loaded but window.mappls is unavailable.');
      } catch (error) {
        if (cancelled) {
          return;
        }

        setStatus('error');
        console.error(
          'Mappls SDK failed to load after waiting for sdk.mappls.com.\n' +
          'Checklist:\n' +
          '1. VITE_MAPPLS_KEY exists in .env\n' +
          '2. Core SDK URL is https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=KEY\n' +
          '3. Optional plugins are loaded from https://sdk.mappls.com/map/sdk/plugins?access_token=KEY&v=3.0&libraries=<plugin>\n' +
          '4. The key is valid in the Mappls console\n' +
          '5. No extension or network policy is blocking sdk.mappls.com\n' +
          `6. Browser error: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }

    void loadSdk();

    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
