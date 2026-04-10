import { useState, useCallback, useEffect } from 'react';
import LandingPage from '@/components/LandingPage';
import HealthForm from '@/components/HealthForm';
import LoadingScreen from '@/components/LoadingScreen';
import ResultsPage from '@/components/ResultsPage';
import { calculateAll, type HealthInputs, type HealthResults } from '@/lib/calculations';

type Page = 'landing' | 'form' | 'loading' | 'results';

export default function Index() {
  const [page, setPage] = useState<Page>('landing');
  const [inputs, setInputs] = useState<HealthInputs | null>(null);
  const [results, setResults] = useState<HealthResults | null>(null);

  const handleCalculate = useCallback((data: HealthInputs) => {
    setInputs(data);
    setResults(calculateAll(data));
    setPage('loading');
  }, []);

  const handleLoadingComplete = useCallback(() => setPage('results'), []);
  const handleHome = useCallback(() => { setPage('landing'); setInputs(null); setResults(null); }, []);

  // Backspace to go back to form from results
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        const active = document.activeElement;
        const isInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');
        if (isInput) return;
        e.preventDefault();
        if (page === 'results') {
          setPage('form');
        }
        // landing, loading: do nothing
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [page]);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {page === 'landing' && <LandingPage onGetStarted={() => setPage('form')} />}
      {page === 'form' && <HealthForm onCalculate={handleCalculate} onBack={() => setPage('landing')} />}
      {page === 'loading' && <LoadingScreen onComplete={handleLoadingComplete} />}
      {page === 'results' && inputs && results && <ResultsPage inputs={inputs} results={results} onHome={handleHome} />}
    </div>
  );
}
