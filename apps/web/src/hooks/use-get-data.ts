import { useEffect, useState } from "react";
import axios from "axios";

interface MultiFetchResult<T> {
  data: T[] | null;
  loading: boolean;
  error: string | null;
}

export function useGetData<T = any>(urls: string[]): MultiFetchResult<T> {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!urls || urls.length === 0) return;

    const fetchAll = async () => {
      setLoading(true);
      setError(null);

      try {
        // Run all API calls in parallel
        const responses = await Promise.all(
          urls.map((url) => axios.get<T>(url))
        );

        // Extract the data from each response
        const results = responses.map((r) => r.data);
        setData(results);
      } catch (err: any) {
        console.error("MultiFetch Error:", err);
        setError(err.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [urls]);

  return { data, loading, error };
}
