export type EnquiryStatus = 'New' | 'Contacted' | 'Visit Scheduled' | 'Converted' | 'Closed';

export type EnquirySource = 'visit_form' | 'program' | 'membership' | 'goal_selector';

export interface SiteContent {
  businessName: string;
  heroHeadline: string;
  heroSubheadline: string;
  googleRating: string;
  googleReviewCount: number;
  closingTimeLabel: string;
  freeTrialEnabled: boolean;
  freeTrialLabel?: string;
  brandStoryHeading: string;
  brandStoryBody: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  plusCode: string;
  bannerNotice?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  googleReviewsUrl?: string;
  mapsDirectionsUrl?: string;
  openingHours: string[];
  updatedAt?: unknown;
}

export interface FitnessProgram {
  id: string;
  title: string;
  category: string;
  description: string;
  benefits: string[];
  suitableGoals: string;
  imageUrl?: string;
  isConfirmed: boolean;
  active: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface TrainerProfile {
  id: string;
  name: string;
  role: string;
  specialization: string;
  experience: string;
  bio: string;
  photoUrl?: string;
  isApproved: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface MembershipPlan {
  id: string;
  name: string;
  duration: string;
  priceLabel: string;
  features: string[];
  benefits: string[];
  conditions: string;
  isPopular: boolean;
  active: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface GalleryMedia {
  id: string;
  title: string;
  category: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption: string;
  isDemoMedia: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface CustomerReview {
  id: string;
  authorLabel: string;
  rating: number;
  theme: string;
  snippet: string;
  source: string;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface TransformationStory {
  id: string;
  memberName: string;
  goal: string;
  timeframe: string;
  story: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  isApproved: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface VisitEnquiry {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  goal: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
  source: EnquirySource;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminMember {
  uid: string;
  email: string;
  role: 'owner' | 'manager';
  addedAt?: unknown;
}
