import React, { useState } from 'react';
import { MockService } from '../services/mockData';
import { Member } from '../types';
import { Button, Input, Card } from './ui';
import { Hash, Lock, UserPlus } from 'lucide-react';
import { Logo } from './Logo';

interface LoginProps {
  onLogin: (member: Member) => void;
  onRegisterClick: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onRegisterClick }) => {
  const [step, setStep] = useState<'ID_INPUT' | 'OTP'>('ID_INPUT');
  const [employeeId, setEmployeeId] = useState('');
  const [maskedMobile, setMaskedMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Step 1: Lookup ID and Send SMS
      const res = await MockService.login(employeeId);
      
      if (res.success) {
        setMaskedMobile(res.mobile || '');
        setStep('OTP');
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('সিস্টেম ত্রুটি হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Step 2: Verify OTP
      const res = await MockService.verifyOtp(employeeId, otp);
      if (res.success && res.member) {
        onLogin(res.member);
      } else {
        setError(res.message || 'ভুল ওটিপি প্রদান করা হয়েছে');
      }
    } catch (err) {
      setError('যাচাইকরণ ব্যর্থ হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo className="w-32 h-32" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">২৪তম বিসিএস ফোরাম</h1>
          <p className="text-slate-500">শিক্ষা ক্যাডার অ্যাসোসিয়েশন নির্বাচন</p>
        </div>

        <Card>
          {step === 'ID_INPUT' ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold">লগইন করুন</h2>
                <p className="text-sm text-slate-500 mt-1">আপনার এমপ্লয়ি আইডি (Employee ID) দিন</p>
              </div>
              
              <div className="relative">
                <Hash className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  type="text" 
                  placeholder="Employee ID" 
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
              
              {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</p>}
              
              <div className="space-y-3">
                <Button type="submit" className="w-full" isLoading={loading}>
                  পরবর্তী ধাপ
                </Button>
                
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-slate-500">অথবা</span>
                  </div>
                </div>

                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full" 
                  onClick={onRegisterClick}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  নতুন সদস্য নিবন্ধন
                </Button>
                
                <div className="text-center mt-4">
                    <p className="text-xs text-slate-400">অ্যাডমিন আইডি ডেমো: ADMIN01</p>
                    <p className="text-xs text-slate-400">সদস্য আইডি ডেমো: 123456</p>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold">ওটিপি যাচাই</h2>
                <p className="text-sm text-slate-500 mt-1">
                  আপনার নিবন্ধিত মোবাইলে ({maskedMobile}) পাঠানো ৪ সংখ্যার কোডটি দিন
                </p>
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input 
                  type="text" 
                  placeholder="xxxx" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="pl-10 tracking-widest text-center text-lg font-bold"
                  maxLength={4}
                  required
                />
              </div>

              {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</p>}

              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setStep('ID_INPUT')}
                >
                  ফিরে যান
                </Button>
                <Button type="submit" className="flex-1" isLoading={loading}>
                  লগইন
                </Button>
              </div>
            </form>
          )}
        </Card>
        
        <p className="text-center text-slate-400 text-xs mt-8">
          সুরক্ষিত ও গোপনীয় ভোটিং ব্যবস্থা &copy; ২০২৬
        </p>
      </div>
    </div>
  );
};