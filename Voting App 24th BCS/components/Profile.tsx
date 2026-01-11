import React, { useState } from 'react';
import { Member } from '../types';
import { MockService } from '../services/mockData';
import { Button, Input, Card } from './ui';
import { User, Briefcase, Phone, Hash, Save, ArrowLeft, Loader2 } from 'lucide-react';

interface ProfileProps {
  member: Member;
  onUpdate: (member: Member) => void;
  onBack: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ member, onUpdate, onBack }) => {
  const [formData, setFormData] = useState({
    name: member.name,
    workstation: member.workstation || '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await MockService.updateProfile(member.id, formData);
      if (res.success && res.member) {
        onUpdate(res.member);
        setMessage({ type: 'success', text: res.message });
      } else {
        setMessage({ type: 'error', text: res.message });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'আপডেট ব্যর্থ হয়েছে' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-md mx-auto pt-8">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={onBack} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-600" />
          </button>
          <h1 className="text-2xl font-bold text-slate-800">আমার প্রোফাইল</h1>
        </div>

        <Card className="space-y-6">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
              <User className="w-12 h-12 text-emerald-600" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-500 mb-1 block">নাম</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-500 mb-1 block">বর্তমান কর্মস্থল</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  value={formData.workstation}
                  onChange={(e) => setFormData({...formData, workstation: e.target.value})}
                  className="pl-10"
                  placeholder="আপনার কর্মস্থল লিখুন"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-500 mb-1 block">মোবাইল নম্বর (পরিবর্তনযোগ্য নয়)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  value={member.mobile}
                  disabled
                  className="pl-10 bg-slate-100 text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-500 mb-1 block">এমপ্লয়ি আইডি (পরিবর্তনযোগ্য নয়)</label>
              <div className="relative">
                <Hash className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  value={member.employeeId || 'N/A'}
                  disabled
                  className="pl-10 bg-slate-100 text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            {message && (
              <div className={`p-3 rounded-lg text-sm text-center ${message.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {message.text}
              </div>
            )}

            <Button type="submit" className="w-full" isLoading={loading}>
              <Save className="w-5 h-5 mr-2" />
              পরিবর্তন সংরক্ষণ করুন
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};