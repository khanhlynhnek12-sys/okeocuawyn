import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  signInAnonymously,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';

export const ADMIN_EMAIL = 'khanhlynhnek12@gmail.com';

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyBGczzZ7zT6-nN7ZuyoyxL8VDQYQa6Llpw',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'okecuawyn.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'okecuawyn',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'okecuawyn.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '748023587461',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:748023587461:web:3cca41527ac324cfd1bfec',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInUserWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export function getGoogleAuthErrorMessage(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Bạn đã đóng cửa sổ đăng nhập Google.';
    case 'auth/cancelled-popup-request':
      return 'Yêu cầu đăng nhập trước đó đã bị hủy, hãy thử bấm lại nhé.';
    case 'auth/popup-blocked':
      return 'Trình duyệt đã chặn cửa sổ pop-up Google. Hãy cho phép mở pop-up hoặc vào bằng tên Khách nhé.';
    case 'auth/unauthorized-domain':
      return 'Tên miền hiện tại chưa được cấp phép đăng nhập Google trên Firebase (okecuawyn). Hãy vào bằng tên Khách hoặc thêm tên miền vào Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Đăng nhập Google chưa được bật trong Firebase Authentication của dự án.';
    case 'auth/network-request-failed':
      return 'Lỗi kết nối mạng khi đăng nhập Google. Vui lòng thử lại.';
    default:
      return 'Không thể đăng nhập bằng Google lúc này. Hãy thử lại hoặc vào bằng tên Khách nhé.';
  }
}

export interface GuestSignInResult {
  mode: 'firebase-anonymous' | 'local-guest';
  displayName: string;
  user?: User;
  anonymousProviderDisabled?: boolean;
}

export async function signInUserAsGuest(
  nickname?: string
): Promise<GuestSignInResult> {
  const cleanName = nickname?.trim().slice(0, 40) || 'Khách ghé ổ';
  try {
    const result = await signInAnonymously(auth);
    try {
      await updateProfile(result.user, { displayName: cleanName });
    } catch {
      // Ignore profile update error on anonymous account
    }
    return {
      mode: 'firebase-anonymous',
      displayName: cleanName,
      user: result.user,
    };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (
      code === 'auth/admin-restricted-operation' ||
      code === 'auth/operation-not-allowed' ||
      code === 'auth/configuration-not-found'
    ) {
      return {
        mode: 'local-guest',
        displayName: cleanName,
        anonymousProviderDisabled: true,
      };
    }
    throw err;
  }
}

export async function signOutAdmin() {
  await signOut(auth);
}

export async function signOutCurrentUser() {
  if (auth.currentUser) {
    await signOut(auth);
  }
}

export function isAuthorizedAdminEmail(email?: string | null, emailVerified?: boolean): boolean {
  return Boolean(
    emailVerified &&
      email &&
      email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
