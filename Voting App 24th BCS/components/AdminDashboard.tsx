import React, { useState, useEffect } from 'react';
import { Member, Election, AuditLog } from '../types';
import { MockService } from '../services/mockData';
import { generateElectionAnalysis } from '../services/geminiService';
import { Button, Card, Spinner } from './ui';
import { LogOut, BarChart3, Users, FileText, Bot, RefreshCw, Settings, PlusCircle, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ElectionSetup } from './ElectionSetup';
import { Logo } from './Logo';

interface AdminDashboardProps {
  admin: Member;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ admin, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'setup'>('overview');
  const [election, setElection] = useState<Election | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Auto refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const eData = await MockService.getElectionData();
    const lData = await MockService.getLogs();
    setElection(eData);
    setLogs(lData);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  const handleAiAnalysis = async () => {
    if (!election) return;
    setLoadingAi(true);
    const analysis = await generateElectionAnalysis(election);
    setAiSummary(analysis);
    setLoadingAi(false);
  };

  const downloadResults = () => {
    if (!election) return;
    
    // CSV Header
    const headers = ['Post', 'Candidate Name', 'Ballot Number', 'Vote Count', 'Percentage'];
    const totalVotes = election.candidates.reduce((sum, c) => sum + c.voteCount, 0);
    
    // CSV Rows
    const rows = election.candidates.map(c => {
      const percentage = totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(2) + '%' : '0%';
      return [
        `"${c.post}"`,
        `"${c.name}"`,
        `"${c.ballotNumber}"`,
        c.voteCount.toString(),
        `"${percentage}"`
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join("\n");
    
    // Create Blob and Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `election_results_${election.id}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!election) return <Spinner />;

  const totalVotesCast = election.candidates.reduce((acc, c) => acc + c.voteCount, 0);
  const turnout = ((totalVotesCast / election.totalVoters) * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar (Mobile Topbar) */}
      <div className="bg-slate-900 text-white md:w-64 flex-shrink-0">
        <div className="p-6 border-b border-slate-800 flex flex-col items-center text-center">
          <div className="bg-white rounded-full p-2 mb-3">
            <Logo className="w-16 h-16" />
          </div>
          <h2 className="text-xl font-bold">অ্যাডমিন প্যানেল</h2>
          <p className="text-slate-400 text-sm">24th BCS Assoc.</p>
        </div>
        
        <nav className="p-4 flex md:flex-col gap-2 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors whitespace-nowrap ${activeTab === 'overview' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <BarChart3 className="w-5 h-5" />
            ফলাফল
          </button>
          <button 
            onClick={() => setActiveTab('setup')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors whitespace-nowrap ${activeTab === 'setup' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <PlusCircle className="w-5 h-5" />
            নতুন নির্বাচন
          </button>
          <button 
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors whitespace-nowrap ${activeTab === 'logs' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <FileText className="w-5 h-5" />
            অডিট লগ
          </button>
        </nav>

        <div className="p-4 mt-auto md:absolute md:bottom-0 md:w-64 border-t border-slate-800">
           <button 
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-slate-800 w-full rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            লগআউট
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto max-h-screen">
        <div className="max-w-5xl mx-auto space-y-6">
          
          <div className="flex justify-between items-center">
             <h1 className="text-2xl font-bold text-slate-800">
               {activeTab === 'overview' && 'নির্বাচন মনিটরিং ড্যাশবোর্ড'}
               {activeTab === 'setup' && 'নির্বাচন কনফিগারেশন'}
               {activeTab === 'logs' && 'সিস্টেম অডিট লগ'}
             </h1>
             <div className="flex gap-2">
               {activeTab === 'overview' && (
                 <Button variant="secondary" onClick={downloadResults} className="hidden md:flex">
                    <Download className="w-4 h-4 mr-2" /> Export CSV
                 </Button>
               )}
               <Button variant="outline" onClick={handleRefresh} isLoading={refreshing} className="hidden md:flex">
                 <RefreshCw className="w-4 h-4 mr-2"/> Refresh
               </Button>
             </div>
          </div>

          {activeTab === 'setup' && <ElectionSetup />}

          {activeTab === 'overview' && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-emerald-50 border-emerald-100">
                  <p className="text-slate-500 text-sm font-medium">মোট ভোটার</p>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-700">{election.totalVoters}</p>
                </Card>
                <Card className="bg-blue-50 border-blue-100">
                  <p className="text-slate-500 text-sm font-medium">ভোট পড়েছে</p>
                  <p className="text-2xl md:text-3xl font-bold text-blue-700">{totalVotesCast}</p>
                </Card>
                <Card className="bg-purple-50 border-purple-100">
                   <p className="text-slate-500 text-sm font-medium">ভোটের হার</p>
                   <p className="text-2xl md:text-3xl font-bold text-purple-700">{turnout}%</p>
                </Card>
                 <Card className="bg-orange-50 border-orange-100">
                   <p className="text-slate-500 text-sm font-medium">স্ট্যাটাস</p>
                   <p className="text-lg md:text-xl font-bold text-orange-700 uppercase">{election.status}</p>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart */}
                <Card className="lg:col-span-2 min-h-[400px]">
                  <h3 className="text-lg font-semibold mb-6">লাইভ ফলাফল</h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={election.candidates} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={150} tick={{fontSize: 12}} />
                        <Tooltip 
                           contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                           cursor={{fill: '#f1f5f9'}}
                        />
                        <Bar dataKey="voteCount" name="Votes" radius={[0, 4, 4, 0]}>
                          {election.candidates.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#059669', '#2563eb', '#7c3aed'][index % 3]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                {/* AI Analysis */}
                <div className="space-y-6">
                  <Card className="h-full bg-gradient-to-b from-white to-slate-50">
                    <div className="flex items-center gap-2 mb-4">
                      <Bot className="w-6 h-6 text-indigo-600" />
                      <h3 className="text-lg font-semibold text-slate-800">AI স্মার্ট বিশ্লেষণ</h3>
                    </div>
                    
                    {!aiSummary ? (
                      <div className="text-center py-8">
                        <p className="text-slate-500 text-sm mb-4">ফলাফলের উপর ভিত্তি করে স্বয়ংক্রিয় বিশ্লেষণ পেতে নিচের বাটনে ক্লিক করুন।</p>
                        <Button onClick={handleAiAnalysis} isLoading={loadingAi} variant="secondary" className="w-full">
                          বিশ্লেষণ তৈরি করুন
                        </Button>
                      </div>
                    ) : (
                      <div className="prose prose-sm text-slate-700">
                        <div className="whitespace-pre-wrap font-medium">{aiSummary}</div>
                        <Button 
                          onClick={() => setAiSummary('')} 
                          variant="outline" 
                          className="mt-4 text-xs w-full"
                        >
                          রিসেট
                        </Button>
                      </div>
                    )}
                  </Card>
                </div>
              </div>
            </>
          )}

          {activeTab === 'logs' && (
            <Card className="overflow-hidden">
               <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm">
                   <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
                     <tr>
                       <th className="px-6 py-4">Time</th>
                       <th className="px-6 py-4">Action</th>
                       <th className="px-6 py-4">Actor</th>
                       <th className="px-6 py-4">Details</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {logs.map(log => (
                       <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                         <td className="px-6 py-4 text-slate-500">
                           {new Date(log.timestamp).toLocaleTimeString()}
                         </td>
                         <td className="px-6 py-4 font-medium text-slate-700">
                           <span className="inline-block px-2 py-1 rounded-full bg-slate-100 text-xs">
                             {log.action}
                           </span>
                         </td>
                         <td className="px-6 py-4 text-slate-600">{log.actor}</td>
                         <td className="px-6 py-4 text-slate-600">{log.details}</td>
                       </tr>
                     ))}
                     {logs.length === 0 && (
                       <tr><td colSpan={4} className="text-center py-8 text-slate-400">কোনো তথ্য পাওয়া যায়নি</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
};