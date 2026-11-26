import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Hook generik untuk memanggil API: menangani loading, error, dan abort.
 * fetcher harus stabil (dibungkus useCallback di pemanggil) atau berupa
 * fungsi yang bergantung pada `deps`.
 */
export function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(
    (signal) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      return fetcherRef
        .current({ signal })
        .then((data) => {
          if (!signal?.aborted) setState({ data, loading: false, error: null });
          return data;
        })
        .catch((error) => {
          if (error.name === "AbortError") return null;
          setState({ data: null, loading: false, error });
          return null;
        });
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    run(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey, run]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { ...state, reload };
}
