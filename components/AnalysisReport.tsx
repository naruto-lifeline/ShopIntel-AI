import React from 'react';
import { ProductAnalysis, StoreListing } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { CheckCircle2, XCircle, ShoppingCart, ExternalLink, TrendingUp, AlertCircle, Link as LinkIcon, Search } from 'lucide-react';

interface AnalysisReportProps {
  data: ProductAnalysis;
}

const ScoreGauge = ({ score }: { score: number }) => {
  const getColor = (s: number) => {
    if (s >= 8.5) return 'text-emerald-500 border-emerald-500';
    if (s >= 7) return 'text-blue-500 border-blue-500';
    if (s >= 5) return 'text-yellow-500 border-yellow-500';
    return 'text-red-500 border-red-500';
  };

  const colorClass = getColor(score);

  return (
    <div className={`relative w-32 h-32 rounded-full border-8 flex items-center justify-center ${colorClass} bg-white shadow-sm`}>
      <div className="text-center">
        <span className="text-4xl font-bold block">{score}</span>
        <span className="text-xs uppercase font-semibold text-slate-400">/ 10</span>
      </div>
    </div>
  );
};

const StoreCard: React.FC<{ store: StoreListing }> = ({ store }) => {
  const isSearchLink = store.link.includes('google.com/search');
  
  // Extract domain for display if it's a direct link
  let domainDisplay = "";
  if (!isSearchLink) {
    try {
      domainDisplay = new URL(store.link).hostname.replace('www.', '');
    } catch (e) {}
  }

  return (
    <a 
      href={store.link} 
      target="_blank" 
      rel="noopener noreferrer"
      className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:shadow-md transition-all group"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-slate-100 rounded-md group-hover:bg-indigo-50">
          <ShoppingCart className="w-5 h-5 text-slate-600 group-hover:text-indigo-600" />
        </div>
        <div>
          <h4 className="font-semibold text-slate-800">{store.storeName}</h4>
          <span className={`text-xs px-2 py-0.5 rounded-full ${store.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {store.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
          {domainDisplay && (
            <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[120px]">
              {domainDisplay}
            </div>
          )}
        </div>
      </div>
      <div className="text-right">
        <div className="text-lg font-bold text-slate-900">
          {store.price > 0 ? `₹${store.price.toLocaleString('en-IN')}` : 'Check Price'}
        </div>
        <div className="flex items-center justify-end text-indigo-600 text-xs mt-1 font-medium">
          {isSearchLink ? `Find Deal` : 'Visit Store'} 
          {isSearchLink ? <Search className="w-3 h-3 ml-1" /> : <ExternalLink className="w-3 h-3 ml-1" />}
        </div>
      </div>
    </a>
  );
};

export const AnalysisReport: React.FC<AnalysisReportProps> = ({ data }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row gap-8 items-center md:items-start">
        <div className="flex-shrink-0">
          <ScoreGauge score={data.aiScore} />
        </div>
        <div className="flex-grow space-y-3 text-center md:text-left">
          <div className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold tracking-wide uppercase">
            {data.category}
          </div>
          <h2 className="text-3xl font-bold text-slate-900">{data.productName}</h2>
          <p className="text-slate-600 leading-relaxed max-w-2xl">{data.description}</p>
          
          <div className="pt-2 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <div className="flex items-center gap-2 text-slate-700 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <span className="font-medium">Range: ₹{data.priceRange.min.toLocaleString('en-IN')} - ₹{data.priceRange.max.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
              <AlertCircle className="w-5 h-5 text-purple-500" />
              <span className="font-medium">Verdict: {data.verdict}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pros & Cons */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-emerald-50/50 rounded-xl p-6 border border-emerald-100">
                <h3 className="text-lg font-bold text-emerald-800 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Strengths
                </h3>
                <ul className="space-y-3">
                  {data.pros.map((pro, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-emerald-900 text-sm">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                      {pro}
                    </li>
                  ))}
                </ul>
             </div>

             <div className="bg-red-50/50 rounded-xl p-6 border border-red-100">
                <h3 className="text-lg font-bold text-red-800 mb-4 flex items-center gap-2">
                  <XCircle className="w-5 h-5" /> Weaknesses
                </h3>
                <ul className="space-y-3">
                  {data.cons.map((con, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-red-900 text-sm">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                      {con}
                    </li>
                  ))}
                </ul>
             </div>
          </div>

          {/* Store Comparison */}
          <div id="store-prices" className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
             <h3 className="text-xl font-bold text-slate-900 mb-4">Store Prices</h3>
             {data.listings.length > 0 ? (
               <div className="grid grid-cols-1 gap-3">
                  {data.listings.map((store, idx) => (
                    <StoreCard key={idx} store={store} />
                  ))}
               </div>
             ) : (
               <div className="text-center py-6 text-slate-500">
                 <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                 <p className="text-sm">We found the product details, but no exact price listings were found in the text.</p>
                 <p className="text-xs mt-2">Try checking the source links below.</p>
               </div>
             )}
             <p className="text-xs text-slate-400 mt-4 text-center">* Prices sourced from live web search. Availability may vary.</p>
          </div>
        </div>

        {/* Feature Chart & Sources */}
        <div className="space-y-6">
          <div id="feature-breakdown" className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 h-fit">
            <h3 className="text-lg font-bold text-slate-900 mb-2 text-center">Feature Breakdown</h3>
            <div className="h-[300px] w-full flex items-center justify-center">
              {data.featureRatings && data.featureRatings.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data.featureRatings}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="feature" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 10]} tickCount={6} tick={false} axisLine={false} />
                    <Radar
                      name="Rating"
                      dataKey="score"
                      stroke="#6366f1"
                      fill="#818cf8"
                      fillOpacity={0.5}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-slate-400 text-sm">No feature ratings available.</p>
              )}
            </div>
          </div>

          {/* Sources Section */}
          {data.sourceLinks && data.sourceLinks.length > 0 && (
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
               <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                 <LinkIcon className="w-4 h-4" /> Sources
               </h3>
               <div className="flex flex-col gap-2">
                 {data.sourceLinks.slice(0, 5).map((link, idx) => {
                   let domain = link;
                   try {
                     domain = new URL(link).hostname.replace('www.', '');
                   } catch (e) { /* ignore */ }
                   
                   return (
                     <a 
                       key={idx} 
                       href={link} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline truncate"
                     >
                       {domain}
                     </a>
                   )
                 })}
                 {data.sourceLinks.length > 5 && (
                   <span className="text-xs text-slate-400 italic">...and {data.sourceLinks.length - 5} more</span>
                 )}
               </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};