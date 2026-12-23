import { useCallback, useState } from 'react';

export function useAiHint() {
  const [loading, setLoading] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setLoading(false);
    setHintText(null);
    setError(null);
  }, []);

  const requestHint = useCallback(
    async (gameTitle: string, question: string, context?: string) => {
      setLoading(true);
      setError(null);
      setHintText(null);
      try {
        const res = await fetch('/api/coach/hint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameTitle, question, context }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error || 'Could not fetch hint right now.');
        } else {
          setHintText(data.hint);
        }
      } catch {
        setError('Unable to reach AI Tutor right now.');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { loading, hintText, error, requestHint, reset };
}
