import React, { useState, useRef } from 'react';
import { Button, Card, Input } from './ui';
import { MockService } from '../services/mockData';
import { Plus, Trash2, Save, Calendar, Users, FileText, Upload, Image as ImageIcon, X } from 'lucide-react';
import { Candidate } from '../types';

export const ElectionSetup: React.FC = () => {
  const [loading, setLoading] = useState(false);
  
  // Election Basic Info
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalVoters, setTotalVoters] = useState('');

  // Posts Management
  const [posts, setPosts] = useState<string[]>(['President', 'General Secretary']);
  const [newPost, setNewPost] = useState('');

  // Candidates Management
  const [candidates, setCandidates] = useState<Partial<Candidate>[]>([]);
  const [newCandidateName, setNewCandidateName] = useState('');
  const [newCandidateBallot, setNewCandidateBallot] = useState('');
  const [newCandidatePost, setNewCandidatePost] = useState('');
  const [newCandidateImage, setNewCandidateImage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddPost = () => {
    if (newPost.trim() && !posts.includes(newPost.trim())) {
      setPosts([...posts, newPost.trim()]);
      setNewPost('');
    }
  };

  const removePost = (postToRemove: string) => {
    setPosts(posts.filter(p => p !== postToRemove));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCandidateImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCandidate = () => {
    if (newCandidateName && newCandidateBallot && newCandidatePost) {
      setCandidates([
        ...candidates,
        {
          name: newCandidateName,
          ballotNumber: newCandidateBallot,
          post: newCandidatePost,
          voteCount: 0,
          symbolUrl: newCandidateImage || 'https://placehold.co/100/e2e8f0/64748b?text=Img'
        }
      ]);
      // Reset fields
      setNewCandidateName('');
      setNewCandidateBallot('');
      setNewCandidateImage(null);
      // Keep the post selected for easier batch entry
      if(fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeCandidate = (index: number) => {
    const updated = [...candidates];
    updated.splice(index, 1);
    setCandidates(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !startDate || !endDate || candidates.length === 0) {
      alert('অনুগ্রহ করে নির্বাচনের শিরোনাম, সময়সীমা এবং কমপক্ষে একজন প্রার্থী যুক্ত করুন।');
      return;
    }

    setLoading(true);
    try {
      const res = await MockService.createElection({
        title,
        startDate,
        endDate,
        totalVoters: parseInt(totalVoters) || 2000,
        candidates: candidates as Candidate[],
        status: 'upcoming'
      });
      
      if (res.success) {
        alert(res.message);
        // Reset form
        setTitle('');
        setCandidates([]);
        setPosts(['President', 'General Secretary']);
      } else {
        alert('ত্রুটি: ' + res.message);
      }
    } catch (err) {
      alert('সার্ভার ত্রুটি');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center gap-3 mb-6 border-b pb-4">
          <FileText className="w-6 h-6 text-emerald-600" />
          <h2 className="text-xl font-bold text-slate-800">নতুন নির্বাচন সেটআপ</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section 1: Basic Info */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-600 mb-1">নির্বাচনের শিরোনাম</label>
              <Input 
                placeholder="উদাহরণ: ২৪তম বিসিএস ফোরাম নির্বাচন ২০২৬"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">শুরুর তারিখ ও সময়</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">শেষ হওয়ার তারিখ ও সময়</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">মোট ভোটার সংখ্যা</label>
              <div className="relative">
                <Users className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  type="number"
                  placeholder="2000"
                  value={totalVoters}
                  onChange={(e) => setTotalVoters(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Posts */}
          <div>
            <h3 className="text-lg font-semibold text-slate-700 mb-3">পদের তালিকা (Posts)</h3>
            <div className="flex gap-2 mb-4">
              <Input 
                placeholder="পদের নাম (যেমন: সভাপতি)"
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
              />
              <Button type="button" onClick={handleAddPost} variant="secondary">
                <Plus className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {posts.map((post) => (
                <div key={post} className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 border border-emerald-100">
                  {post}
                  <button type="button" onClick={() => removePost(post)} className="hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Candidates Selection UI */}
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" />
              প্রার্থী যোগ করুন
            </h3>
            
            <div className="grid md:grid-cols-12 gap-4">
              {/* Image Upload Area */}
              <div className="md:col-span-2 flex flex-col items-center justify-center">
                <div 
                  className="w-24 h-24 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:border-emerald-500 overflow-hidden bg-white relative group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {newCandidateImage ? (
                    <>
                      <img src={newCandidateImage} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center text-white">
                        <Upload className="w-6 h-6" />
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-2">
                      <ImageIcon className="w-6 h-6 mx-auto text-slate-400 mb-1" />
                      <span className="text-[10px] text-slate-400">ছবি দিন</span>
                    </div>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
                {newCandidateImage && (
                  <button 
                    type="button" 
                    onClick={() => { setNewCandidateImage(null); if(fileInputRef.current) fileInputRef.current.value=''; }}
                    className="text-xs text-red-500 mt-1 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Form Fields */}
              <div className="md:col-span-10 grid md:grid-cols-2 gap-4">
                 <div className="md:col-span-2">
                    <select 
                      className="w-full p-3 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-500 bg-white"
                      value={newCandidatePost}
                      onChange={(e) => setNewCandidatePost(e.target.value)}
                    >
                      <option value="">পদ নির্বাচন করুন (Select Post)</option>
                      {posts.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                 </div>
                 
                 <div>
                   <Input 
                      placeholder="প্রার্থীর নাম (Candidate Name)"
                      value={newCandidateName}
                      onChange={(e) => setNewCandidateName(e.target.value)}
                    />
                 </div>

                 <div className="flex gap-2">
                    <Input 
                      placeholder="ব্যালট নং (Ballot #)"
                      value={newCandidateBallot}
                      onChange={(e) => setNewCandidateBallot(e.target.value)}
                      className="flex-1"
                    />
                    <Button type="button" onClick={handleAddCandidate} className="px-6 whitespace-nowrap">
                      <Plus className="w-5 h-5 mr-1" /> যোগ
                    </Button>
                 </div>
              </div>
            </div>
          </div>

          {/* Candidates List Table */}
          {candidates.length > 0 && (
            <div className="overflow-x-auto border rounded-lg shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">ছবি</th>
                    <th className="px-4 py-3">পদ</th>
                    <th className="px-4 py-3">নাম</th>
                    <th className="px-4 py-3">ব্যালট নং</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidates.map((cand, idx) => (
                    <tr key={idx} className="bg-white hover:bg-slate-50">
                      <td className="px-4 py-2">
                        <img 
                          src={cand.symbolUrl} 
                          alt="thumb" 
                          className="w-10 h-10 rounded-full object-cover border border-slate-200" 
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-emerald-600">{cand.post}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{cand.name}</td>
                      <td className="px-4 py-3 text-slate-500">{cand.ballotNumber}</td>
                      <td className="px-4 py-3 text-right">
                        <button 
                          type="button" 
                          onClick={() => removeCandidate(idx)}
                          className="text-red-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pt-6">
            <Button type="submit" className="w-full text-lg" isLoading={loading}>
              <Save className="w-5 h-5 mr-2" />
              নির্বাচন তৈরি করুন (Create Election)
            </Button>
          </div>

        </form>
      </Card>
    </div>
  );
};