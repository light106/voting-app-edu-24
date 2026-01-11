import React, { useState, useEffect } from 'react';
import { Member, Election, Candidate } from '../types';
import { MockService } from '../services/mockData';
import { Button, Card, Spinner } from './ui';
import { CheckCircle2, User, LogOut, Vote, Settings, AlertTriangle, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Logo } from './Logo';

interface MemberDashboardProps {
  member: Member;
  onLogout: () => void;
  onProfileClick: () => void;
}

export const MemberDashboard: React.FC<MemberDashboardProps> = ({ member, onLogout, onProfileClick }) => {
  const [election, setElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);
  const [voteSuccess, setVoteSuccess] = useState(false);
  const [voteReference, setVoteReference] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await MockService.getElectionData();
    setElection(data);
    setLoading(false);
  };

  const getCandidateName = (id: string) => {
    return election?.candidates.find(c => c.id === id)?.name || 'প্রার্থী';
  };

  const handleVoteClick = () => {
    if (!selectedCandidate || !member.id) return;
    setShowConfirmModal(true);
  };

  const confirmVote = async () => {
    if (!selectedCandidate || !member.id) return;

    setVoting(true);
    try {
      const success = await MockService.castVote(member.id, selectedCandidate);
      if (success) {
        setShowConfirmModal(false); // Close modal
        setVoteSuccess(true);
        const refId = `VT-${Math.floor(10000 + Math.random() * 90000)}`;
        setVoteReference(refId);

        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        
        // Simulate SMS
        const smsMessage = `আপনার ভোট সফলভাবে গ্রহণ করা হয়েছে।\nরেফারেন্স: ${refId}\nধন্যবাদ।`;
        // Use setTimeout to allow UI to update before alert
        setTimeout(() => {
            alert(`SMS sent to ${member.mobile}:\n\n${smsMessage}`);
        }, 500);
      } else {
        setShowConfirmModal(false);
        alert('ভোট প্রদানে সমস্যা হয়েছে অথবা আপনি ইতিমধ্যে ভোট দিয়েছেন।');
      }
    } catch (e) {
      setShowConfirmModal(false);
      alert('Network Error');
    } finally {
      setVoting(false);
      loadData(); // Refresh data
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-emerald-600 text-white p-6 rounded-b-[2rem] shadow-xl relative z-10">
        <div className="flex justify-between items-start mb-6">
          <div onClick={onProfileClick} className="cursor-pointer flex items-center gap-4">
             <div className="bg-white rounded-full p-1 border-2 border-emerald-400">
                <Logo className="w-12 h-12" />
             </div>
             <div>
                <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-2xl font-bold">স্বাগতম,</h2>
                    <Settings className="w-4 h-4 text-emerald-200" />
                </div>
                <p className="text-emerald-100 text-lg">{member.name}</p>
                {member.workstation && <p className="text-emerald-200 text-xs mt-1">{member.workstation}</p>}
             </div>
          </div>
          <button onClick={onLogout} className="p-2 bg-emerald-700 rounded-full hover:bg-emerald-800 transition">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
        
        <div className="bg-emerald-500/30 p-4 rounded-xl backdrop-blur-sm border border-emerald-400/30">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${member.hasVoted || voteSuccess ? 'bg-white/20 text-white' : 'bg-yellow-400 text-emerald-900'}`}>
              {member.hasVoted || voteSuccess ? <CheckCircle2 className="w-6 h-6" /> : <Vote className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-100">আপনার স্ট্যাটাস</p>
              <p className="font-bold text-lg">
                {member.hasVoted || voteSuccess ? 'ভোট সম্পন্ন হয়েছে' : 'ভোট প্রদান বাকি'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 -mt-6 relative z-0">
        {election && (
          <div className="space-y-6">
            <Card className="shadow-lg">
              <h3 className="text-xl font-bold text-slate-800 mb-2">{election.title}</h3>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                নির্বাচন চলছে
              </div>
            </Card>

            {!member.hasVoted && !voteSuccess ? (
              <div className="space-y-4 pb-20">
                <h4 className="text-lg font-semibold text-slate-700 ml-1">প্রার্থী তালিকা</h4>
                {election.candidates.map((candidate) => (
                  <div 
                    key={candidate.id}
                    onClick={() => setSelectedCandidate(candidate.id)}
                    className={`
                      relative p-4 rounded-xl border-2 transition-all cursor-pointer bg-white shadow-sm overflow-hidden
                      ${selectedCandidate === candidate.id 
                        ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200' 
                        : 'border-slate-100 hover:border-emerald-200'}
                    `}
                  >
                    <div className="flex items-center gap-4">
                      {/* Candidate Image/Symbol */}
                      <div className="flex-shrink-0">
                        {candidate.symbolUrl && candidate.symbolUrl !== 'https://placehold.co/100' ? (
                          <img 
                            src={candidate.symbolUrl} 
                            alt={candidate.name} 
                            className="w-16 h-16 rounded-lg object-cover border border-slate-200 shadow-sm"
                          />
                        ) : (
                          <div className="bg-slate-200 w-16 h-16 rounded-lg flex items-center justify-center text-slate-500 font-bold text-xl border border-slate-300">
                              {candidate.ballotNumber}
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                             <h5 className="font-bold text-slate-800 text-lg">{candidate.name}</h5>
                             <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full">{candidate.post}</span>
                        </div>
                        <p className="text-slate-500 text-sm mt-1">ব্যালট নং: {candidate.ballotNumber}</p>
                      </div>
                      {selectedCandidate === candidate.id && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600">
                          <CheckCircle2 className="w-8 h-8 fill-emerald-100" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-40">
                  <Button 
                    className="w-full text-lg h-14" 
                    disabled={!selectedCandidate} 
                    onClick={handleVoteClick}
                  >
                    ভোট নিশ্চিত করুন
                  </Button>
                </div>
              </div>
            ) : (
              <Card className="text-center py-12">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-4">ধন্যবাদ!</h3>
                
                <div className="space-y-3 mb-6">
                    <p className="text-slate-600 text-lg">
                    আপনার ভোট সফলভাবে গ্রহণ করা হয়েছে।
                    </p>
                    {voteReference && (
                        <div className="bg-emerald-50 inline-block px-6 py-3 rounded-lg border border-emerald-100">
                             <p className="text-xl font-bold text-emerald-700 font-mono tracking-wider">
                            রেফারেন্স: {voteReference}
                            </p>
                        </div>
                    )}
                </div>
                
                <p className="text-slate-400 text-sm">
                  নিশ্চিতকরণ এসএমএস আপনার মোবাইলে পাঠানো হয়েছে।
                </p>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-sm relative">
            <button 
                onClick={() => setShowConfirmModal(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
                <X className="w-5 h-5" />
            </button>
            <div className="text-center mb-6">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">চূড়ান্ত নিশ্চিতকরণ</h3>
                <p className="text-slate-500 text-sm mb-4">
                    আপনি কি নিশ্চিত যে আপনি <span className="font-bold text-slate-800">"{getCandidateName(selectedCandidate)}"</span> কে ভোট দিতে চান?
                </p>
                <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                    <p className="text-xs text-red-600 font-medium">সতর্কতা: একবার ভোট দিলে তা পরিবর্তন করা যাবে না।</p>
                </div>
            </div>
            
            <div className="flex gap-3">
               <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => setShowConfirmModal(false)}
                disabled={voting}
               >
                ফিরে যান
               </Button>
               <Button 
                className="flex-1" 
                onClick={confirmVote} 
                isLoading={voting}
               >
                হ্যাঁ, নিশ্চিত
               </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};