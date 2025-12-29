
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PieChart as PieChartIcon, 
  Briefcase, 
  Target, 
  Plus, 
  Trash2, 
  TrendingUp, 
  AlertCircle,
  Zap,
  IndianRupee,
  ChevronRight
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import { AssetType, PortfolioItem, RiskProfile, UserGoal, PortfolioAnalysis } from './types';
import { getPortfolioAnalysis } from './geminiService';

// --- Helper Components ---

const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 ${className}`}>
    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">{title}</h3>
    {children}
  </div>
);

const StatCard: React.FC<{ label: string; value: string; subValue?: string; icon: React.ReactNode; color: string }> = ({ label, value, subValue, icon, color }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      {subValue && <p className="text-xs font-medium text-emerald-600">{subValue}</p>}
    </div>
  </div>
);

// --- Main App ---

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('artha_portfolio');
    return saved ? JSON.parse(saved) : [
      { id: '1', type: AssetType.EQUITY, symbol: 'RELIANCE.NS', name: 'Reliance Industries', quantity: 10, avgPrice: 2450, currentPrice: 2950, sector: 'Energy' },
      { id: '2', type: AssetType.EQUITY, symbol: 'HDFCBANK.NS', name: 'HDFC Bank', quantity: 25, avgPrice: 1550, currentPrice: 1680, sector: 'Banking' },
      { id: '3', type: AssetType.MUTUAL_FUND, symbol: 'PARA_FLEXI', name: 'Parag Parikh Flexi Cap', quantity: 500, avgPrice: 55, currentPrice: 68, sector: 'Multi' },
    ];
  });

  const [riskProfile, setRiskProfile] = useState<RiskProfile>(RiskProfile.MODERATE);
  const [goals, setGoals] = useState<UserGoal[]>([
    { name: 'Retirement', targetAmount: 50000000, timeHorizonYears: 20 }
  ]);
  const [analysis, setAnalysis] = useState<PortfolioAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // New Item State
  const [newItem, setNewItem] = useState<Partial<PortfolioItem>>({
    type: AssetType.EQUITY,
    symbol: '',
    name: '',
    quantity: 0,
    avgPrice: 0,
    currentPrice: 0
  });

  useEffect(() => {
    localStorage.setItem('artha_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  const totalInvested = useMemo(() => portfolio.reduce((acc, item) => acc + (item.quantity * item.avgPrice), 0), [portfolio]);
  const currentValue = useMemo(() => portfolio.reduce((acc, item) => acc + (item.quantity * item.currentPrice), 0), [portfolio]);
  const totalGain = currentValue - totalInvested;
  const gainPercentage = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0;

  const assetAllocationData = useMemo(() => {
    const data: Record<string, number> = {};
    portfolio.forEach(item => {
      data[item.type] = (data[item.type] || 0) + (item.quantity * item.currentPrice);
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [portfolio]);

  const handleAddItem = () => {
    if (!newItem.symbol || !newItem.name || !newItem.quantity) return;
    const item: PortfolioItem = {
      ...newItem as PortfolioItem,
      id: Date.now().toString(),
      currentPrice: newItem.avgPrice || 0 // Default current to avg if unknown
    };
    setPortfolio([...portfolio, item]);
    setNewItem({ type: AssetType.EQUITY, symbol: '', name: '', quantity: 0, avgPrice: 0, currentPrice: 0 });
    setShowAddForm(false);
  };

  const removeItem = (id: string) => {
    setPortfolio(portfolio.filter(p => p.id !== id));
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const result = await getPortfolioAnalysis(portfolio, riskProfile, goals);
      setAnalysis(result);
    } catch (err) {
      alert("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Briefcase className="text-white w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">ArthaInvest</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={runAnalysis}
                disabled={isAnalyzing}
                className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition disabled:opacity-50"
              >
                {isAnalyzing ? <Zap className="w-4 h-4 animate-pulse" /> : <Zap className="w-4 h-4" />}
                <span>{isAnalyzing ? 'Analyzing...' : 'AI Analysis'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            label="Current Value" 
            value={`₹${currentValue.toLocaleString('en-IN')}`} 
            icon={<IndianRupee className="text-indigo-600" />} 
            color="bg-indigo-50"
          />
          <StatCard 
            label="Total Invested" 
            value={`₹${totalInvested.toLocaleString('en-IN')}`} 
            icon={<TrendingUp className="text-emerald-600" />} 
            color="bg-emerald-50"
          />
          <StatCard 
            label="Total Gain/Loss" 
            value={`₹${totalGain.toLocaleString('en-IN')}`} 
            subValue={`${gainPercentage.toFixed(2)}%`}
            icon={<Zap className="text-amber-600" />} 
            color="bg-amber-50"
          />
          <StatCard 
            label="Risk Profile" 
            value={riskProfile} 
            icon={<AlertCircle className="text-rose-600" />} 
            color="bg-rose-50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Portfolio List */}
          <div className="lg:col-span-2 space-y-8">
            <Card title="Holdings">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      <th className="pb-3">Asset</th>
                      <th className="pb-3">Quantity</th>
                      <th className="pb-3">Avg Price</th>
                      <th className="pb-3">Current</th>
                      <th className="pb-3 text-right">P&L</th>
                      <th className="pb-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {portfolio.map((item) => {
                      const pl = (item.currentPrice - item.avgPrice) * item.quantity;
                      const plPerc = ((item.currentPrice - item.avgPrice) / item.avgPrice) * 100;
                      return (
                        <tr key={item.id} className="text-sm">
                          <td className="py-4">
                            <div className="font-semibold text-slate-900">{item.name}</div>
                            <div className="text-xs text-slate-500">{item.symbol} • {item.type}</div>
                          </td>
                          <td className="py-4 text-slate-600">{item.quantity}</td>
                          <td className="py-4 text-slate-600">₹{item.avgPrice.toLocaleString('en-IN')}</td>
                          <td className="py-4 text-slate-900 font-medium">₹{item.currentPrice.toLocaleString('en-IN')}</td>
                          <td className="py-4 text-right">
                            <div className={pl >= 0 ? 'text-emerald-600 font-medium' : 'text-rose-600 font-medium'}>
                              {pl >= 0 ? '+' : ''}₹{pl.toLocaleString('en-IN')}
                            </div>
                            <div className={`text-xs ${pl >= 0 ? 'text-emerald-500' : 'text-rose-400'}`}>
                              ({plPerc.toFixed(2)}%)
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            <button onClick={() => removeItem(item.id)} className="text-slate-300 hover:text-rose-500 transition">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="mt-6 w-full flex items-center justify-center space-x-2 border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-slate-400 py-3 rounded-xl transition"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Add New Asset</span>
              </button>

              {showAddForm && (
                <div className="mt-6 p-6 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Asset Type</label>
                      <select 
                        value={newItem.type}
                        onChange={e => setNewItem({...newItem, type: e.target.value as AssetType})}
                        className="w-full rounded-lg border-slate-200 text-sm"
                      >
                        {Object.values(AssetType).map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Symbol (e.g. RELIANCE.NS)</label>
                      <input 
                        type="text" 
                        value={newItem.symbol}
                        onChange={e => setNewItem({...newItem, symbol: e.target.value})}
                        className="w-full rounded-lg border-slate-200 text-sm"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Asset Name</label>
                      <input 
                        type="text" 
                        value={newItem.name}
                        onChange={e => setNewItem({...newItem, name: e.target.value})}
                        className="w-full rounded-lg border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Quantity</label>
                      <input 
                        type="number" 
                        value={newItem.quantity || ''}
                        onChange={e => setNewItem({...newItem, quantity: Number(e.target.value)})}
                        className="w-full rounded-lg border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Avg Buy Price (₹)</label>
                      <input 
                        type="number" 
                        value={newItem.avgPrice || ''}
                        onChange={e => setNewItem({...newItem, avgPrice: Number(e.target.value)})}
                        className="w-full rounded-lg border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button 
                      onClick={handleAddItem}
                      className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
                    >
                      Add to Portfolio
                    </button>
                    <button 
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-white transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </Card>

            {analysis && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card title="AI Analysis Report">
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-lg font-bold text-slate-900">Portfolio Health</h4>
                        <div className="flex items-center space-x-1">
                          <span className="text-sm font-semibold text-slate-500">Score:</span>
                          <span className="text-xl font-bold text-indigo-600">{analysis.diversificationScore}/100</span>
                        </div>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{analysis.summary}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <h5 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-2 text-rose-500" />
                          Risk Assessment
                        </h5>
                        <p className="text-sm text-slate-600">{analysis.riskAssessment}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <h5 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                          <Zap className="w-4 h-4 mr-2 text-amber-500" />
                          Key Actions
                        </h5>
                        <ul className="text-sm text-slate-600 space-y-2 list-disc pl-4">
                          {analysis.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 mb-4">Suggested Additions</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {analysis.suggestedAdditions.map((item, idx) => (
                          <div key={idx} className="p-4 border border-indigo-100 bg-indigo-50/30 rounded-xl relative group">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-bold text-indigo-600 uppercase bg-indigo-100 px-2 py-0.5 rounded">
                                {item.type}
                              </span>
                            </div>
                            <h5 className="font-bold text-slate-900">{item.name}</h5>
                            <p className="text-xs text-slate-500 mt-1">{item.reason}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <Card title="Allocation">
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={assetAllocationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {assetAllocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                {assetAllocationData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                      <span className="text-slate-600">{entry.name}</span>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {((entry.value / currentValue) * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Investor Profile">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">Risk Appetite</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(RiskProfile).map(r => (
                      <button 
                        key={r}
                        onClick={() => setRiskProfile(r)}
                        className={`text-xs py-2 rounded-lg font-medium transition ${
                          riskProfile === r 
                            ? 'bg-indigo-600 text-white border-indigo-600' 
                            : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-semibold text-slate-500">Goals</label>
                    <button className="text-xs text-indigo-600 font-medium">+ Add Goal</button>
                  </div>
                  <div className="space-y-3">
                    {goals.map((g, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-sm font-bold text-slate-800">{g.name}</div>
                            <div className="text-xs text-slate-500">₹{(g.targetAmount/10000000).toFixed(1)} Cr • {g.timeHorizonYears}Y</div>
                          </div>
                          <Target className="w-4 h-4 text-indigo-400" />
                        </div>
                        {/* Simple progress towards target */}
                        <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-indigo-500" 
                            style={{ width: `${Math.min((currentValue / g.targetAmount) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <div className="bg-indigo-900 rounded-2xl p-6 text-white overflow-hidden relative">
              <div className="relative z-10">
                <h4 className="text-lg font-bold mb-2">Market Sentiment</h4>
                <p className="text-indigo-200 text-sm mb-4">Nifty 50 is showing bullish patterns. Sector rotation into IT/FMCG expected.</p>
                <div className="flex items-center text-sm font-bold text-emerald-400">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  NIFTY 50: 24,850 (+1.2%)
                </div>
              </div>
              <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-indigo-800 rounded-full opacity-50 blur-2xl"></div>
            </div>
          </div>
        </div>
      </main>

      {/* Disclaimers */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-200">
        <div className="flex items-start space-x-3 text-slate-400 text-xs leading-relaxed">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>
            ArthaInvest is an AI-powered educational tool. We are not a SEBI-registered investment advisor. 
            Investments in the securities market are subject to market risks. Read all the related documents carefully before investing. 
            The analysis provided is based on historical data and AI models which may not guarantee future performance.
          </p>
        </div>
      </footer>
    </div>
  );
}
