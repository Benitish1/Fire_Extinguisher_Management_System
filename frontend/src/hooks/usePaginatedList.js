import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { errorMessage } from '../utils/format';

/**
 * Generic paginated list loader.
 * @param {(params:object)=>Promise<{data:any[],meta:object}>} fetcher
 * @param {object} initialParams
 */
export function usePaginatedList(fetcher, initialParams = {}) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useState({ page: 1, limit: 10, ...initialParams });

  const load = useCallback(async (override = {}) => {
    setLoading(true);
    const merged = { ...params, ...override };
    try {
      const res = await fetcher(merged);
      setItems(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to load data'));
      setItems([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher, params]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const setPage = (page) => setParams((p) => ({ ...p, page }));
  const setSearch = (search) => setParams((p) => ({ ...p, search, page: 1 }));
  const setFilter = (patch) => setParams((p) => ({ ...p, ...patch, page: 1 }));
  const reload = () => load();

  return { items, meta, loading, params, setPage, setSearch, setFilter, reload, setParams };
}
