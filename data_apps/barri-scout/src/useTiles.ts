import { useEffect, useState } from "react";

// Metabase's sandbox blocks <img>/<image> loads from external origins, but `fetch` may
// reach hosts in data_app.yaml's allowed_hosts. So tiles are fetched and drawn as data URLs.
// ICGC serves the tiles with `Access-Control-Allow-Origin: *`.
export function useTiles(urls: string[], enabled: boolean): Record<string, string> {
  const [images, setImages] = useState<Record<string, string>>({});
  const key = urls.join("|");

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    for (const url of urls) {
      fetch(url)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${r.status}`))))
        .then(
          (blob) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(blob);
            }),
        )
        .then((dataUrl) => {
          if (!cancelled) setImages((prev) => (prev[url] ? prev : { ...prev, [url]: dataUrl }));
        })
        .catch(() => {
          // A missing tile leaves the dark map background: no error panel for imagery.
        });
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return images;
}
