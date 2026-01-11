import { createClient } from '@supabase/supabase-js';

// Helper to retrieve environment variables safely across Vite, CRA, and Node environments
const getEnv = (key: string, altKey?: string): string => {
  let value = '';
  
  // Try import.meta.env (Vite)
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      // @ts-ignore
      value = import.meta.env[key] || (altKey ? import.meta.env[altKey] : '');
    }
  } catch (e) {
    // Ignore error
  }

  // If not found, try process.env (CRA / Node)
  if (!value) {
    try {
      if (typeof process !== 'undefined' && process.env) {
        value = process.env[key] || (altKey ? process.env[altKey] : '');
      }
    } catch (e) {
      // Ignore error
    }
  }

  return value || '';
};

// Retrieve config from environment variables
const envUrl = getEnv('VITE_SUPABASE_URL', 'REACT_APP_SUPABASE_URL');
const envKey = getEnv('VITE_SUPABASE_ANON_KEY', 'REACT_APP_SUPABASE_ANON_KEY');

// Configuration Defaults
const SUPABASE_URL = envUrl || 'https://qnnmickwgaxjrlwmrkgo.supabase.co';
const SUPABASE_KEY = envKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFubm1pY2t3Z2F4anJsd21ya2dvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc4ODg2NTksImV4cCI6MjA4MzQ2NDY1OX0.k31MI0BMYtJwhLxBebKFgR9PyJCWZWbpw4TU-rR8PYw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);