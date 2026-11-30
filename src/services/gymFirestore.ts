import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  DEFAULT_GALLERY,
  DEFAULT_PLANS,
  DEFAULT_PROGRAMS,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_CONTENT,
} from '../data/defaultGymData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  CustomerReview,
  EnquirySource,
  EnquiryStatus,
  FitnessProgram,
  GalleryMedia,
  MembershipPlan,
  SiteContent,
  TrainerProfile,
  TransformationStory,
  VisitEnquiry,
} from '../types/gym';

// Validation constants synchronized with firebase-blueprint.json
export const VALIDATION_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 100,
  phoneRegex: /^[0-9+\-\s()]{7,24}$/,
  emailMax: 120,
  goalMax: 100,
  dateMax: 30,
  timeMax: 30,
  messageMax: 1000,
};

export function createSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function subscribeSiteContent(
  onData: (content: SiteContent, existsInDb: boolean) => void
): Unsubscribe {
  const ref = doc(db, 'siteContent', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as SiteContent, true);
      } else {
        onData(DEFAULT_SITE_CONTENT, false);
      }
    },
    (err) => {
      console.warn('SiteContent listener fallback:', err.message);
      onData(DEFAULT_SITE_CONTENT, false);
    }
  );
}

export function subscribeCollectionOrdered<T extends { id: string }>(
  collectionName: string,
  fallback: T[],
  onData: (items: T[], hasDbItems: boolean) => void
): Unsubscribe {
  const q = query(collection(db, collectionName), orderBy('sortOrder', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(fallback, false);
      } else {
        const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);
        onData(rows, true);
      }
    },
    (err) => {
      console.warn(`${collectionName} listener fallback:`, err.message);
      onData(fallback, false);
    }
  );
}

export function subscribeEnquiries(onData: (items: VisitEnquiry[]) => void): Unsubscribe {
  const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map(
        (d) => ({ id: d.id, ...(d.data() as Omit<VisitEnquiry, 'id'>) }) as VisitEnquiry
      );
      onData(rows);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'enquiries');
    }
  );
}

export interface EnquiryInput {
  fullName: string;
  phone: string;
  email?: string;
  goal: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
  source: EnquirySource;
}

export async function submitVisitEnquiry(input: EnquiryInput): Promise<string> {
  const fullName = input.fullName.trim().slice(0, VALIDATION_LIMITS.fullNameMax);
  const phone = input.phone.trim().slice(0, 24);
  const email = (input.email || '').trim().slice(0, VALIDATION_LIMITS.emailMax);
  const goal = input.goal.trim().slice(0, VALIDATION_LIMITS.goalMax);
  const preferredDate = input.preferredDate.trim().slice(0, VALIDATION_LIMITS.dateMax);
  const preferredTime = input.preferredTime.trim().slice(0, VALIDATION_LIMITS.timeMax);
  const message = (input.message || '').trim().slice(0, VALIDATION_LIMITS.messageMax);

  if (fullName.length < VALIDATION_LIMITS.fullNameMin) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!VALIDATION_LIMITS.phoneRegex.test(phone)) {
    throw new Error('Please enter a valid 7–24 digit mobile number.');
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address or leave it blank.');
  }
  if (goal.length < 2 || preferredDate.length < 4 || preferredTime.length < 2) {
    throw new Error('Please select your fitness goal, preferred date, and preferred time.');
  }

  const enquiryId = createSafeDocId('enq');
  const payload: Record<string, unknown> = {
    fullName,
    phone,
    goal,
    preferredDate,
    preferredTime,
    source: input.source,
    status: 'New' as EnquiryStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (email) payload.email = email;
  if (message) payload.message = message;

  try {
    await setDoc(doc(db, 'enquiries', enquiryId), payload);
    return enquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enquiries/${enquiryId}`);
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus,
  adminNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      adminNotes: adminNotes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${enquiryId}`);
  }
}

export async function deleteEnquiry(enquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', enquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${enquiryId}`);
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  try {
    await setDoc(doc(db, 'siteContent', 'main'), {
      businessName: content.businessName.trim().slice(0, 120),
      heroHeadline: content.heroHeadline.trim().slice(0, 160),
      heroSubheadline: content.heroSubheadline.trim().slice(0, 320),
      googleRating: content.googleRating.trim().slice(0, 16),
      googleReviewCount: Number(content.googleReviewCount) || 0,
      closingTimeLabel: content.closingTimeLabel.trim().slice(0, 60),
      freeTrialEnabled: Boolean(content.freeTrialEnabled),
      freeTrialLabel: (content.freeTrialLabel || 'Book a Gym Visit').trim().slice(0, 120),
      brandStoryHeading: content.brandStoryHeading.trim().slice(0, 160),
      brandStoryBody: content.brandStoryBody.trim().slice(0, 1500),
      phone: content.phone.trim().slice(0, 32),
      whatsappNumber: content.whatsappNumber.trim().slice(0, 24),
      address: content.address.trim().slice(0, 320),
      plusCode: content.plusCode.trim().slice(0, 120),
      bannerNotice: (content.bannerNotice || '').trim().slice(0, 240),
      instagramUrl: (content.instagramUrl || '').trim().slice(0, 300),
      facebookUrl: (content.facebookUrl || '').trim().slice(0, 300),
      googleReviewsUrl: (content.googleReviewsUrl || '').trim().slice(0, 400),
      mapsDirectionsUrl: (content.mapsDirectionsUrl || '').trim().slice(0, 400),
      openingHours: content.openingHours.slice(0, 7).map((s) => s.trim().slice(0, 200)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/main');
  }
}

export async function saveProgram(program: FitnessProgram): Promise<void> {
  const id = program.id || createSafeDocId('prog');
  try {
    await setDoc(doc(db, 'programs', id), {
      title: program.title.trim().slice(0, 100),
      category: program.category.trim().slice(0, 60),
      description: program.description.trim().slice(0, 600),
      benefits: program.benefits.slice(0, 10).map((b) => b.trim().slice(0, 200)).filter(Boolean),
      suitableGoals: program.suitableGoals.trim().slice(0, 240),
      imageUrl: (program.imageUrl || '').trim().slice(0, 350000),
      isConfirmed: Boolean(program.isConfirmed),
      active: Boolean(program.active),
      sortOrder: Number(program.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `programs/${id}`);
  }
}

export async function savePlan(plan: MembershipPlan): Promise<void> {
  const id = plan.id || createSafeDocId('plan');
  try {
    await setDoc(doc(db, 'membershipPlans', id), {
      name: plan.name.trim().slice(0, 100),
      duration: plan.duration.trim().slice(0, 60),
      priceLabel: plan.priceLabel.trim().slice(0, 80),
      features: plan.features.slice(0, 12).map((f) => f.trim().slice(0, 200)).filter(Boolean),
      benefits: plan.benefits.slice(0, 10).map((b) => b.trim().slice(0, 200)).filter(Boolean),
      conditions: plan.conditions.trim().slice(0, 400),
      isPopular: Boolean(plan.isPopular),
      active: Boolean(plan.active),
      sortOrder: Number(plan.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `membershipPlans/${id}`);
  }
}

export async function saveTrainer(trainer: TrainerProfile): Promise<void> {
  const id = trainer.id || createSafeDocId('trainer');
  try {
    await setDoc(doc(db, 'trainers', id), {
      name: trainer.name.trim().slice(0, 100),
      role: trainer.role.trim().slice(0, 100),
      specialization: trainer.specialization.trim().slice(0, 160),
      experience: trainer.experience.trim().slice(0, 100),
      bio: trainer.bio.trim().slice(0, 800),
      photoUrl: (trainer.photoUrl || '').trim().slice(0, 350000),
      isApproved: Boolean(trainer.isApproved),
      sortOrder: Number(trainer.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `trainers/${id}`);
  }
}

export async function saveGalleryItem(item: GalleryMedia): Promise<void> {
  const id = item.id || createSafeDocId('gal');
  try {
    await setDoc(doc(db, 'gallery', id), {
      title: item.title.trim().slice(0, 120),
      category: item.category.trim().slice(0, 60),
      mediaType: item.mediaType === 'video' ? 'video' : 'image',
      mediaUrl: item.mediaUrl.trim().slice(0, 350000),
      caption: item.caption.trim().slice(0, 240),
      isDemoMedia: Boolean(item.isDemoMedia),
      sortOrder: Number(item.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery/${id}`);
  }
}

export async function saveReview(review: CustomerReview): Promise<void> {
  const id = review.id || createSafeDocId('rev');
  try {
    await setDoc(doc(db, 'reviews', id), {
      authorLabel: review.authorLabel.trim().slice(0, 100),
      rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
      theme: review.theme.trim().slice(0, 100),
      snippet: review.snippet.trim().slice(0, 600),
      source: review.source.trim().slice(0, 60),
      sortOrder: Number(review.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${id}`);
  }
}

export async function saveTransformation(story: TransformationStory): Promise<void> {
  const id = story.id || createSafeDocId('story');
  try {
    await setDoc(doc(db, 'transformations', id), {
      memberName: story.memberName.trim().slice(0, 100),
      goal: story.goal.trim().slice(0, 120),
      timeframe: story.timeframe.trim().slice(0, 80),
      story: story.story.trim().slice(0, 800),
      beforeImageUrl: (story.beforeImageUrl || '').trim().slice(0, 350000),
      afterImageUrl: (story.afterImageUrl || '').trim().slice(0, 350000),
      isApproved: Boolean(story.isApproved),
      sortOrder: Number(story.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `transformations/${id}`);
  }
}

export async function deleteDocByPath(collectionName: string, docId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${docId}`);
  }
}

export async function seedDefaultsToFirestore(): Promise<void> {
  const batch = writeBatch(db);
  batch.set(doc(db, 'siteContent', 'main'), {
    ...DEFAULT_SITE_CONTENT,
    updatedAt: serverTimestamp(),
  });
  for (const p of DEFAULT_PROGRAMS) {
    const { id, ...rest } = p;
    batch.set(doc(db, 'programs', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const plan of DEFAULT_PLANS) {
    const { id, ...rest } = plan;
    batch.set(doc(db, 'membershipPlans', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const gal of DEFAULT_GALLERY) {
    const { id, ...rest } = gal;
    batch.set(doc(db, 'gallery', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const rev of DEFAULT_REVIEWS) {
    const { id, ...rest } = rev;
    batch.set(doc(db, 'reviews', id), { ...rest, updatedAt: serverTimestamp() });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function compressImageToDataUrl(file: File, maxWidth = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        if (dataUrl.length > 340000) {
          resolve(canvas.toDataURL('image/jpeg', 0.55));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
