import React from 'react';
import { Search, Cpu, BarChart3, ShoppingBag } from 'lucide-react';

const Step = ({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) => (
  <div className="flex flex-col items-center text-center p-6 bg-white rounded-xl border border-slate-100 shadow-sm">
    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-4">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
    <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
  </div>
);

export const HowItWorks = () => {
  return (
    <section className="py-12 border-t border-slate-200 mt-12">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-slate-900">How ShopIntel Works</h2>
        <p className="text-slate-500 mt-2">From URL to Verdict in seconds.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Step 
          icon={Search} 
          title="1. Paste URL/Name" 
          desc="Enter a product name or URL from stores like Amazon, Flipkart, Myntra, or Ajio." 
        />
        <Step 
          icon={Cpu} 
          title="2. Live Web Search" 
          desc="Our AI actively scans live Indian e-commerce sites to find the latest prices and stock status." 
        />
        <Step 
          icon={BarChart3} 
          title="3. Market Analysis" 
          desc="We compare features, pricing history in India, and consumer sentiment to calculate a score." 
        />
        <Step 
          icon={ShoppingBag} 
          title="4. Smart Verdict" 
          desc="Get a clear 'Buy' or 'Pass' recommendation along with direct links to the best deals." 
        />
      </div>
    </section>
  );
};