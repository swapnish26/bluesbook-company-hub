export type User = {
  id: number;
  email: string;
  fullName: string;
  signupType: 'e'; // 'e' for email
  gender: 'm' | 'f' | 'o';
  mobileNo: string;
  isMobileVerified: boolean;
  isEmailVerified: boolean;
  companyProfileId?: number;
};

export type CompanyProfile = {
  id: number;
  ownerId: number;
  companyName: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  website?: string;
  logoUrl?: string;
  bannerUrl?: string;
  industry: string;
  foundedDate?: Date;
  description?: string;
  socialLinks?: Record<string, string>;
  isComplete: boolean;
};
