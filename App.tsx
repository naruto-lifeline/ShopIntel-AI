import React, { useState } from 'react';
import { Search, ScanSearch, Loader2, AlertTriangle } from 'lucide-react';
import { analyzeProduct } from './services/geminiService';
import { ProductAnalysis, AnalysisState } from './types';
import { AnalysisReport } from './components/AnalysisReport';
import { HowItWorks } from './components/HowItWorks';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<AnalysisState>(AnalysisState.IDLE);
  const [data, setData] = useState<ProductAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setStatus(AnalysisState.ANALYZING);
    setError(null);
    setData(null);

    try {
      const result = await analyzeProduct(query);
      setData(result);
      setStatus(AnalysisState.SUCCESS);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setStatus(AnalysisState.ERROR);
    }
  };

  const loadExample = (text: string) => {
    setQuery(text);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center shadow-sm">
              <ScanSearch className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              ShopIntel AI
            </span>
          </div>
          
          {status === AnalysisState.SUCCESS && (
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 animate-in fade-in duration-300">
              <button onClick={() => scrollToSection('feature-breakdown')} className="hover:text-indigo-600 transition-colors">Features</button>
              <button onClick={() => scrollToSection('store-prices')} className="hover:text-indigo-600 transition-colors">Pricing</button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Hero / Search Section */}
        <div className={`transition-all duration-500 ease-in-out ${status === AnalysisState.IDLE ? 'py-16 md:py-24' : 'py-6'}`}>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {status === AnalysisState.IDLE && (
              <>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
                  Smart Shopping for the <br/>
                  <span className="text-indigo-600">Indian Market</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                  Paste a URL or product name. We scan live prices from Amazon.in, Flipkart, Myntra, and more to give you a definitive buying verdict.
                </p>
              </>
            )}

            <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-200"></div>
                <div className="relative flex shadow-xl bg-white rounded-lg overflow-hidden">
                  <div className="pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Product Name or URL (Amazon, Flipkart, Myntra...)"
                    className="block w-full pl-3 pr-4 py-4 text-base text-slate-900 placeholder-slate-400 focus:outline-none"
                    disabled={status === AnalysisState.ANALYZING}
                  />
                  <button
                    type="submit"
                    disabled={status === AnalysisState.ANALYZING || !query.trim()}
                    className="px-8 py-3 bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                  >
                    {status === AnalysisState.ANALYZING ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Analyzing
                      </>
                    ) : (
                      'Analyze'
                    )}
                  </button>
                </div>
              </div>
            </form>

            {status === AnalysisState.IDLE && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-slate-500">
                <span>Try:</span>
                <button onClick={() => loadExample("Sony WH-1000XM5")} className="px-3 py-1 bg-white border border-slate-200 rounded-full hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                  Sony WH-1000XM5
                </button>
                <button onClick={() => loadExample("iPhone 15 Pro Max 256GB")} className="px-3 py-1 bg-white border border-slate-200 rounded-full hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                  iPhone 15 Pro Max
                </button>
                <button onClick={() => loadExample("Nothing Phone (2a)")} className="px-3 py-1 bg-white border border-slate-200 rounded-full hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                  Nothing Phone (2a)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="mt-8">
          {status === AnalysisState.ERROR && (
             <div className="max-w-3xl mx-auto p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700 animate-in fade-in slide-in-from-bottom-2">
               <AlertTriangle className="w-5 h-5 flex-shrink-0" />
               <p>{error}</p>
             </div>
          )}

          {status === AnalysisState.SUCCESS && data && (
            <AnalysisReport data={data} />
          )}

          {status === AnalysisState.IDLE && (
            <HowItWorks />
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} ShopIntel AI. Designed for the Indian Market.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;