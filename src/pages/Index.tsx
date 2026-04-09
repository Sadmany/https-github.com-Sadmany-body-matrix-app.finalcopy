import { useState, useCallback } from 'react';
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
  const handleBackToForm = useCallback(() => setPage('form'), []);

  return (
    <div className="min-h-screen text-foreground overflow-x-hidden">
      {page === 'landing' && <LandingPage onGetStarted={() => setPage('form')} />}
      {page === 'form' && <HealthForm onCalculate={handleCalculate} onBack={() => setPage('landing')} />}
      {page === 'loading' && <LoadingScreen onComplete={handleLoadingComplete} />}
      {page === 'results' && inputs && results && (
        <ResultsPage inputs={inputs} results={results} onHome={handleHome} onBackToForm={handleBackToForm} />
      )}
    </div>
  );
}
