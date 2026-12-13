import { useCallback, useEffect, useRef, useState } from "react";
import { friendlyErrorMessage } from "../lib/errors";


export default function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const run = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await fnRef.current();
      setState({ data, loading: false, error: "" });
    } catch (e) {
      setState({ data: null, loading: false, error: friendlyErrorMessage(e) });
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run(); }, deps);

  const setData = useCallback((data) => setState((s) => ({ ...s, data })), []);
  return { ...state, reload: run, setData };
}
