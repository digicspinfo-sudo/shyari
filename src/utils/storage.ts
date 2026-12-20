import { DEFAULT_PROFILE } from '../data/templates';
import { AuthUser, SavedFrame, UserProfile } from '../types';

const ACCOUNTS_KEY = 'shayariframe_accounts_v2';
const SESSION_KEY = 'shayariframe_session_v2';
const PROFILE_PREFIX = 'shayariframe_profile_v2_';
const SAVED_PREFIX = 'shayariframe_saved_v2_';

interface StoredAccount extends AuthUser {
  passwordHash: string;
  salt: string;
}

function bytesToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', input);
    return bytesToHex(digest);
  }
  // Simple fallback hash if SubtleCrypto is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input[i];
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function randomSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return bytesToHex(bytes.buffer);
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore quota issues
  }
}

export function getCurrentSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed?.id || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

function setSession(user: AuthUser | null) {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}

export async function registerLocalAccount(
  name: string,
  email: string,
  password: string
): Promise<{ user?: AuthUser; error?: string }> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length < 2) {
    return { error: 'Please enter your full name.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  const accounts = loadAccounts();
  if (accounts.some((acc) => acc.email === cleanEmail)) {
    return { error: 'An account with this email already exists. Please sign in.' };
  }

  const salt = randomSalt();
  const passwordHash = await hashPassword(password, salt);
  const newAccount: StoredAccount = {
    id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    email: cleanEmail,
    createdAt: Date.now(),
    salt,
    passwordHash,
  };

  saveAccounts([...accounts, newAccount]);

  const user: AuthUser = {
    id: newAccount.id,
    name: newAccount.name,
    email: newAccount.email,
    createdAt: newAccount.createdAt,
  };
  setSession(user);

  // Initialize profile with user's registered name
  saveProfile(user.id, {
    ...DEFAULT_PROFILE,
    name: cleanName,
    handle: `@${cleanEmail.split('@')[0].replace(/[^a-z0-9._]/g, '')}`,
  });

  return { user };
}

export async function loginLocalAccount(
  email: string,
  password: string
): Promise<{ user?: AuthUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { error: 'Please enter your password.' };
  }

  const accounts = loadAccounts();
  const match = accounts.find((acc) => acc.email === cleanEmail);
  if (!match) {
    return { error: 'No account found for this email. Create a free account first.' };
  }

  const candidateHash = await hashPassword(password, match.salt);
  if (candidateHash !== match.passwordHash) {
    return { error: 'Incorrect password. Please try again.' };
  }

  const user: AuthUser = {
    id: match.id,
    name: match.name,
    email: match.email,
    createdAt: match.createdAt,
  };
  setSession(user);
  return { user };
}

export function logoutLocalAccount() {
  setSession(null);
}

export function loadProfile(userId?: string): UserProfile {
  try {
    const key = userId ? `${PROFILE_PREFIX}${userId}` : 'shayariframe_profile_guest';
    const raw = localStorage.getItem(key);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return { ...DEFAULT_PROFILE, ...parsed };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(userId: string, profile: UserProfile): boolean {
  try {
    localStorage.setItem(`${PROFILE_PREFIX}${userId}`, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function loadSavedFrames(userId: string): SavedFrame[] {
  try {
    const raw = localStorage.getItem(`${SAVED_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedFrames(userId: string, frames: SavedFrame[]): boolean {
  try {
    localStorage.setItem(`${SAVED_PREFIX}${userId}`, JSON.stringify(frames));
    return true;
  } catch {
    return false;
  }
}

export function readImageFileAsDataUrl(file: File, maxSize = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
