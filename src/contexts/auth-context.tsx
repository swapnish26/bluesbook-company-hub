'use client';

import type { User, CompanyProfile } from '@/lib/types';
import { useRouter } from 'next/navigation';
import React, { createContext, useState, useContext, ReactNode } from 'react';

// Mock data that would come from a database
const mockUser: User = {
  id: 1,
  email: 'company@example.com',
  fullName: 'John Doe',
  signupType: 'e',
  gender: 'm',
  mobileNo: '+919876543210',
  isMobileVerified: true,
  isEmailVerified: true,
};

const mockCompanyProfile: CompanyProfile = {
  id: 1,
  ownerId: 1,
  companyName: 'Innovate Inc.',
  address: '123 Tech Street',
  city: 'San Francisco',
  state: 'CA',
  country: 'USA',
  postalCode: '94107',
  website: 'https://innovate.inc',
  logoUrl: 'https://picsum.photos/seed/company-logo/400/400',
  bannerUrl: 'https://picsum.photos/seed/company-banner/1200/400',
  industry: 'Technology',
  foundedDate: new Date('2020-01-15'),
  description:
    'Innovate Inc. is a leading provider of cutting-edge technology solutions, specializing in AI and machine learning applications.',
  socialLinks: {
    linkedin: 'https://linkedin.com/company/innovate-inc',
    twitter: 'https://twitter.com/innovateinc',
  },
  isComplete: false, // Set to false to show multi-step form initially
};

interface AuthContextType {
  user: User | null;
  companyProfile: CompanyProfile | null;
  login: (data: any) => void;
  logout: () => void;
  updateCompanyProfile: (data: Partial<CompanyProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(
    null
  );
  const router = useRouter();

  const login = (data: any) => {
    // In a real app, you'd verify credentials
    setUser(mockUser);
    setCompanyProfile(mockCompanyProfile);
    router.push('/dashboard');
  };

  const logout = () => {
    setUser(null);
    setCompanyProfile(null);
    router.push('/');
  };

  const updateCompanyProfile = (data: Partial<CompanyProfile>) => {
    setCompanyProfile((prev) => (prev ? { ...prev, ...data } : null));
  };

  return (
    <AuthContext.Provider
      value={{ user, companyProfile, login, logout, updateCompanyProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
