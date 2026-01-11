import React, { useState } from 'react';
import { MockService } from '../services/mockData';
import { Button, Input, Card } from './ui';
import { User, Briefcase, Hash, Phone, Lock, ArrowLeft } from 'lucide-react';
import { Logo } from './Logo';

interface RegisterProps {
  onBack: () => void;
}

export const Register: React.FC<RegisterProps> = ({ onBack }) => {
  const [formData, setFormData] = useState({
    name: '',
    workstation: '',
    employeeId: '',
    mobile: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await MockService.register(formData);
      if (res.success) {
        alert('নিবন্ধন সফল হয়েছে! অনুগ্রহ করে লগইন করুন।');
        onBack();
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('নিবন্ধন ব্যর্থ হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo className="w-24 h-24" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">নতুন সদস্য নিবন্ধন</h1>
          <p className="text-slate-500">২৪তম বিসিএস শিক্ষা ক্যাডার অ্যাসোসিয়েশন</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <Input 
                name="name"
                placeholder="নাম (Name)" 
                value={formData.name}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>

            <div className="relative">
              <Briefcase className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <Input 
                name="workstation"
                placeholder="বর্তমান কর্মস্থল (Workstation)" 
                value={formData.workstation}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>

            <div className="relative">
              <Hash className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <Input 
                name="employeeId"
                placeholder="এমপ্লয়ি আইডি (Employee ID)" 
                value={formData.employeeId}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <Input 
                name="mobile"
                type="tel"
                placeholder="মোবাইল নম্বর (Mobile)" 
                value={formData.mobile}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <Input 
                name="password"
                type="password"
                placeholder="পাসওয়ার্ড (Password)" 
                value={formData.password}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>
            
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            
            <div className="pt-2 space-y-3">
              <Button type="submit" className="w-full" isLoading={loading}>
                নিবন্ধন সম্পন্ন করুন
              </Button>
              <Button type="button" variant="outline" className="w-full" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" /> ফিরে যান
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};