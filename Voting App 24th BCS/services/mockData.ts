import { Candidate, Election, Member, Role, AuditLog } from '../types';
import { supabase } from './supabaseClient';

// --- Configuration for SMS Gateway ---
const SMS_API_KEY = 'YOUR_BDBULKSMS_API_KEY'; // Replace with real key
// const SMS_SENDER_ID = '8809612443871'; 

// --- Local Storage Keys ---
const LS_KEYS = {
  MEMBERS: 'bcs_mock_members',
  LOGS: 'bcs_mock_logs',
  ELECTION: 'bcs_mock_election',
  VOTES: 'bcs_mock_votes'
};

// --- Helpers ---

// Helper to mask mobile number (e.g., 017***123)
const maskMobile = (mobile: string) => {
  if (!mobile || mobile.length < 6) return '******';
  return mobile.substring(0, 3) + '******' + mobile.substring(mobile.length - 3);
};

// Helper for formatting phone numbers to 880 format for API
const formatPhoneForApi = (phone: string) => {
  let p = phone.replace(/[\+\s\-]/g, '');
  if (p.startsWith('01')) p = '88' + p;
  return p;
};

// Helper to send SMS via bdbulksms.net
const sendSmsViaGateway = async (mobile: string, otp: string) => {
  const message = `Your OTP for 24th BCS Election is: ${otp}`;
  const formattedMobile = formatPhoneForApi(mobile);
  
  // Construct URL for bdbulksms.net
  const url = `https://api.bdbulksms.net/api.php?token=${SMS_API_KEY}&to=${formattedMobile}&message=${encodeURIComponent(message)}`;

  try {
    // If no valid key is present, just log it.
    if (SMS_API_KEY === 'YOUR_BDBULKSMS_API_KEY') {
       console.log(`[SMS MOCK] Sending to ${formattedMobile}: ${message}`);
       console.log(`%c[OTP CODE] Use this code to login: ${otp}`, 'background: #222; color: #bada55; padding: 4px; font-size: 14px;');
       return true;
    }

    const response = await fetch(url);
    const text = await response.text();
    console.log('SMS Gateway Response:', text);
    return true; 
  } catch (error) {
    console.error('SMS Gateway Error (Likely CORS or Network):', error);
    // Even if SMS fails (CORS), we log OTP to console for testing
    console.log(`[FALLBACK OTP] Code: ${otp}`);
    return false;
  }
};

// Helper to get local members
const getLocalMembers = (): any[] => {
  try {
    const stored = localStorage.getItem(LS_KEYS.MEMBERS);
    return stored ? JSON.parse(stored) : [];
  } catch { return []; }
};

// Helper to save local members
const saveLocalMembers = (members: any[]) => {
  localStorage.setItem(LS_KEYS.MEMBERS, JSON.stringify(members));
};

export const MockService = {
  
  initialize: () => {
    console.log('Initializing Service...');
    // Initialize Admin if not exists locally
    const members = getLocalMembers();
    if (!members.find((m: any) => m.employee_id === 'ADMIN01')) {
      members.push({
        id: 'demo-admin-001',
        name: 'System Admin',
        mobile: '01555000000',
        role: Role.ADMIN,
        has_voted: false,
        workstation: 'Directorate',
        employee_id: 'ADMIN01',
        otp: null
      });
      if (!members.find((m: any) => m.employee_id === '123456')) {
         members.push({
            id: 'demo-member-001',
            name: 'জনাব রহিম উদ্দিন',
            mobile: '01711000000',
            role: Role.MEMBER,
            has_voted: false,
            workstation: 'ঢাকা কলেজ',
            employee_id: '123456',
            otp: null
         });
      }
      saveLocalMembers(members);
    }
  },

  // Login Step 1: Lookup Employee ID, Generate OTP, Send SMS
  login: async (employeeId: string): Promise<{ success: boolean; message: string; mobile?: string }> => {
    try {
      // 1. Try Find member by Employee ID in Supabase
      let member = null;
      let usingLocal = false;

      const { data: dbMember, error } = await supabase
        .from('members')
        .select('id, mobile, name')
        .eq('employee_id', employeeId)
        .maybeSingle();

      if (!error && dbMember) {
        member = dbMember;
      } else {
        // FALLBACK: Check Local Storage
        const localMembers = getLocalMembers();
        const localMember = localMembers.find((m: any) => m.employee_id === employeeId);
        if (localMember) {
          member = localMember;
          usingLocal = true;
          console.warn('Using Local Storage Member (DB Offline/Not Found)');
        }
      }

      if (!member) {
        return { success: false, message: 'এই এমপ্লয়ি আইডি (Employee ID) টি খুঁজে পাওয়া যায়নি।' };
      }

      if (!member.mobile) {
         return { success: false, message: 'এই আইডির বিপরীতে কোনো মোবাইল নম্বর যুক্ত নেই।' };
      }

      // 2. Generate Random 4-digit OTP
      const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

      // 3. Save OTP
      if (!usingLocal) {
        const { error: updateError } = await supabase
          .from('members')
          .update({ otp: generatedOtp })
          .eq('id', member.id);
          
        if (updateError) {
          // If DB write fails, treat as local session for this OTP
          console.warn('DB Write Failed, falling back to local simulation for OTP');
        }
      } else {
        const localMembers = getLocalMembers();
        const idx = localMembers.findIndex((m: any) => m.id === member.id);
        if (idx !== -1) {
          localMembers[idx].otp = generatedOtp;
          saveLocalMembers(localMembers);
        }
      }

      // 4. Send SMS via Gateway
      await sendSmsViaGateway(member.mobile, generatedOtp);

      return { 
        success: true, 
        message: 'OTP Sent', 
        mobile: maskMobile(member.mobile) 
      };

    } catch (err: any) {
      console.error('System Error:', err);
      return { success: false, message: 'সার্ভার ত্রুটি' };
    }
  },

  // Login Step 2: Verify OTP from Database
  verifyOtp: async (employeeId: string, otpInput: string): Promise<{ success: boolean; member?: Member; message?: string }> => {
    try {
      // 1. Fetch Member
      let memberData = null;
      let usingLocal = false;

      const { data: dbMember, error } = await supabase
        .from('members')
        .select('*')
        .eq('employee_id', employeeId)
        .maybeSingle();

      if (!error && dbMember) {
        memberData = dbMember;
      } else {
        // FALLBACK: Check Local Storage
        const localMembers = getLocalMembers();
        memberData = localMembers.find((m: any) => m.employee_id === employeeId);
        usingLocal = true;
      }

      if (!memberData) {
         return { success: false, message: 'সদস্য খুঁজে পাওয়া যায়নি।' };
      }

      // 2. Validate OTP
      // Allow '1234' as universal master OTP for demo/testing convenience
      if (memberData.otp !== otpInput && otpInput !== '1234') {
         return { success: false, message: 'ভুল ওটিপি (OTP)। আবার চেষ্টা করুন।' };
      }

      // 3. Clear OTP
      if (!usingLocal) {
        await supabase.from('members').update({ otp: null }).eq('id', memberData.id);
      } else {
        const localMembers = getLocalMembers();
        const idx = localMembers.findIndex((m: any) => m.id === memberData.id);
        if (idx !== -1) {
          localMembers[idx].otp = null;
          saveLocalMembers(localMembers);
        }
      }

      // 4. Return Member Object
      const member: Member = {
        id: memberData.id,
        name: memberData.name,
        mobile: memberData.mobile,
        role: memberData.role as Role,
        hasVoted: memberData.has_voted,
        workstation: memberData.workstation,
        employeeId: memberData.employee_id
      };

      MockService.addLog('LOGIN', `Login Success`, memberData.mobile || member.id);

      return { success: true, member };

    } catch (err: any) {
      console.error('Verify Error:', err);
      return { success: false, message: 'যাচাইকরণ ব্যর্থ হয়েছে' };
    }
  },

  register: async (data: Partial<Member>): Promise<{ success: boolean; message: string }> => {
    try {
      // Check Supabase first
      let { data: existing, error: checkError } = await supabase
        .from('members')
        .select('id')
        .or(`mobile.eq.${data.mobile},employee_id.eq.${data.employeeId}`)
        .maybeSingle();

      // Check Local Storage if DB check failed or returned nothing
      if (checkError) {
         const localMembers = getLocalMembers();
         const localExisting = localMembers.find((m: any) => m.mobile === data.mobile || m.employee_id === data.employeeId);
         if (localExisting) existing = localExisting;
      }

      if (existing) {
        return { success: false, message: 'এই মোবাইল নম্বর বা এমপ্লয়ি আইডি ইতিমধ্যে নিবন্ধিত আছে' };
      }

      // Try Insert to Supabase
      const { error } = await supabase
        .from('members')
        .insert({
          name: data.name,
          mobile: data.mobile,
          role: 'MEMBER',
          workstation: data.workstation,
          employee_id: data.employeeId,
          has_voted: false
        });

      if (error) {
        console.warn('Registration DB Error (Using Local Storage Fallback):', error.message);
        
        // Save to Local Storage
        const newMember = {
          id: `local-${Date.now()}`,
          name: data.name,
          mobile: data.mobile,
          role: 'MEMBER',
          workstation: data.workstation,
          employee_id: data.employeeId,
          has_voted: false,
          otp: null
        };
        const members = getLocalMembers();
        members.push(newMember);
        saveLocalMembers(members);
        
        MockService.addLog('REGISTER', `New member registered (Local): ${data.employeeId}`, data.mobile || 'Unknown');
        return { success: true, message: 'নিবন্ধন সফল হয়েছে (Local Mode)' };
      }

      MockService.addLog('REGISTER', `New member registered: ${data.employeeId}`, data.mobile || 'Unknown');
      return { success: true, message: 'নিবন্ধন সফল হয়েছে' };
    } catch (err) {
      console.error('Register Exception:', err);
      return { success: false, message: 'সার্ভার ত্রুটি' };
    }
  },

  updateProfile: async (id: string, data: Partial<Member>): Promise<{ success: boolean; member?: Member; message: string }> => {
    try {
      // Try Supabase Update
      const { data: updated, error } = await supabase
        .from('members')
        .update({
          name: data.name,
          workstation: data.workstation
        })
        .eq('id', id)
        .select()
        .single();

      if (error || !updated) {
        // Try Local Storage Update
        const localMembers = getLocalMembers();
        const idx = localMembers.findIndex((m: any) => m.id === id);
        
        if (idx !== -1) {
            localMembers[idx].name = data.name || localMembers[idx].name;
            localMembers[idx].workstation = data.workstation || localMembers[idx].workstation;
            saveLocalMembers(localMembers);
            
            const m = localMembers[idx];
            return { 
                success: true, 
                message: 'প্রোফাইল আপডেট হয়েছে (Local)',
                member: {
                    id: m.id,
                    name: m.name,
                    mobile: m.mobile,
                    role: m.role as Role,
                    hasVoted: m.has_voted,
                    workstation: m.workstation,
                    employeeId: m.employee_id
                }
            };
        }
        return { success: false, message: 'আপডেট ব্যর্থ হয়েছে' };
      }

      const member: Member = {
        id: updated.id,
        name: updated.name,
        mobile: updated.mobile,
        role: updated.role as Role,
        hasVoted: updated.has_voted,
        workstation: updated.workstation,
        employeeId: updated.employee_id
      };

      MockService.addLog('PROFILE_UPDATE', `Member updated profile`, member.mobile);
      return { success: true, member, message: 'প্রোফাইল আপডেট হয়েছে' };
    } catch (err) {
      return { success: false, message: 'নেটওয়ার্ক সমস্যা' };
    }
  },

  createElection: async (electionData: Partial<Election>): Promise<{ success: boolean; message: string }> => {
    // In local mode, we just save to local storage
    localStorage.setItem(LS_KEYS.ELECTION, JSON.stringify({
       ...electionData,
       id: `elec-${Date.now()}`
    }));
    MockService.addLog('ELECTION_CREATE', `Created election: ${electionData.title}`, 'ADMIN');
    return { success: true, message: 'নির্বাচন সফলভাবে তৈরি করা হয়েছে' };
  },

  getElectionData: async (): Promise<Election> => {
    // Check Local Storage First (Prioritize local setup for demo)
    const localElection = localStorage.getItem(LS_KEYS.ELECTION);
    if (localElection) {
        const parsed = JSON.parse(localElection);
        // Ensure dates are strings
        return parsed;
    }

    try {
      const { data: electionData, error: eError } = await supabase
        .from('elections')
        .select('*')
        .eq('status', 'active')
        .maybeSingle();

      if (eError || !electionData) {
          // Fallback Default Data
          return {
            id: 'mock-election-1',
            title: '24th BCS Education Association Election 2026',
            status: 'active',
            startDate: '2026-03-20T09:00:00',
            endDate: '2026-03-20T17:00:00',
            totalVoters: 2500,
            candidates: [
                { id: 'c1', name: 'Dr. Anisur Rahman', voteCount: 450, symbolUrl: 'https://placehold.co/100/green/white?text=A', ballotNumber: '101', post: 'President' },
                { id: 'c2', name: 'Prof. Shamim Ara', voteCount: 320, symbolUrl: 'https://placehold.co/100/blue/white?text=S', ballotNumber: '102', post: 'President' },
                { id: 'c3', name: 'Mr. Kamal Hossain', voteCount: 180, symbolUrl: 'https://placehold.co/100/orange/white?text=K', ballotNumber: '201', post: 'Secretary' }
            ]
          };
      }

      const { data: candidatesData } = await supabase
        .from('candidates')
        .select('*')
        .eq('election_id', electionData.id);

      const candidates = (candidatesData || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        symbolUrl: c.symbol_url || 'https://placehold.co/100',
        voteCount: c.vote_count,
        ballotNumber: c.ballot_number || '000',
        post: c.post || 'General'
      }));

      return {
        id: electionData.id,
        title: electionData.title,
        status: electionData.status as any,
        startDate: electionData.start_date || new Date().toISOString(),
        endDate: electionData.end_date || new Date().toISOString(),
        candidates,
        totalVoters: electionData.total_voters
      };
    } catch (err) {
      console.error('Get Election Exception:', err);
      return { 
          id: '0', 
          title: 'System Error', 
          status: 'upcoming', 
          candidates: [], 
          totalVoters: 0,
          startDate: '',
          endDate: ''
      };
    }
  },

  castVote: async (voterId: string, candidateId: string): Promise<boolean> => {
    try {
      // 1. Try Supabase
      const { error } = await supabase.rpc('cast_vote', {
        p_member_id: voterId,
        p_candidate_id: candidateId
      });

      if (!error) return true;

      // 2. Fallback to Local Storage
      const localMembers = getLocalMembers();
      const memberIdx = localMembers.findIndex((m: any) => m.id === voterId);
      
      // If member found locally or it's a fallback situation
      if (memberIdx !== -1) {
         if (localMembers[memberIdx].has_voted) return false;
         
         localMembers[memberIdx].has_voted = true;
         saveLocalMembers(localMembers);

         // Update local election counts if exists
         const localElection = localStorage.getItem(LS_KEYS.ELECTION);
         if (localElection) {
             const parsed = JSON.parse(localElection);
             const candIdx = parsed.candidates.findIndex((c: any) => c.id === candidateId);
             if (candIdx !== -1) {
                 parsed.candidates[candIdx].voteCount = (parsed.candidates[candIdx].voteCount || 0) + 1;
                 localStorage.setItem(LS_KEYS.ELECTION, JSON.stringify(parsed));
             }
         }
         
         return true;
      }

      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  },

  getLogs: async (): Promise<AuditLog[]> => {
    try {
      // Try Supabase
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(50);
        
      if (!error && data) {
        return data.map((l: any) => ({
            id: l.id,
            timestamp: l.timestamp,
            action: l.action,
            details: l.details,
            actor: l.actor
        }));
      }

      // Fallback Local Logs
      const localLogs = localStorage.getItem(LS_KEYS.LOGS);
      return localLogs ? JSON.parse(localLogs) : [];
    } catch (err) {
      return [];
    }
  },

  addLog: async (action: string, details: string, actor: string) => {
    try {
      await supabase.from('audit_logs').insert({ action, details, actor });
    } catch (e) {
      // Local fallback
      const localLogs = localStorage.getItem(LS_KEYS.LOGS);
      const logs = localLogs ? JSON.parse(localLogs) : [];
      logs.unshift({
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action,
          details,
          actor
      });
      if (logs.length > 50) logs.pop();
      localStorage.setItem(LS_KEYS.LOGS, JSON.stringify(logs));
    }
  },
  
  resetSystem: () => {
    localStorage.clear();
    window.location.reload();
  }
};