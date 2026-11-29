import { FormEvent, useEffect, useState } from 'react';
import { User, updateProfile } from 'firebase/auth';
import {
  Candy,
  CheckCircle2,
  LogIn,
  LogOut,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import {
  getGoogleAuthErrorMessage,
  signInUserAsGuest,
  signInUserWithGoogle,
  signOutCurrentUser,
} from '../firebase';
import { GuestProfile } from '../utils/siteStorage';

interface UserAuthModalProps {
  isOpen: boolean;
  firebaseUser: User | null;
  guestProfile: GuestProfile | null;
  onGuestChange: (next: GuestProfile | null) => void;
  onClose: () => void;
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.93-1.78 3.04-4.4 3.04-7.5 0-.72-.06-1.41-.19-2.08H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.97-3.45.97-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64C4.57 19.72 8.01 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.3 13.74A5.99 5.99 0 0 1 5.98 12c0-.61.11-1.2.32-1.74V7.62H2.89A9.99 9.99 0 0 0 2 12c0 1.61.39 3.13 1.09 4.38l3.21-2.64z"
      />
      <path
        fill="#4285F4"
        d="M12 6.06c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 3.02 14.75 2 12 2 8.01 2 4.57 4.28 2.89 7.62l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2z"
      />
    </svg>
  );
}

export function UserAuthModal({
  isOpen,
  firebaseUser,
  guestProfile,
  onGuestChange,
  onClose,
}: UserAuthModalProps) {
  const isGoogleUser = Boolean(firebaseUser && !firebaseUser.isAnonymous);
  const isFirebaseGuest = Boolean(firebaseUser && firebaseUser.isAnonymous);
  const isGuestSession = isFirebaseGuest || Boolean(guestProfile?.active);

  const currentGuestName =
    (isFirebaseGuest ? firebaseUser?.displayName : '') ||
    guestProfile?.displayName ||
    'Khách ghé ổ';

  const [guestNickname, setGuestNickname] = useState(currentGuestName);
  const [busyMode, setBusyMode] = useState<'google' | 'guest' | 'logout' | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setSuccessMsg('');
    setGuestNickname(
      guestProfile?.displayName ||
        (firebaseUser?.isAnonymous ? firebaseUser.displayName || '' : '') ||
        ''
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, firebaseUser, guestProfile, onClose]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setBusyMode('google');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await signInUserWithGoogle();
      onGuestChange(null);
      onClose();
    } catch (err: unknown) {
      setErrorMsg(getGoogleAuthErrorMessage(err));
    } finally {
      setBusyMode(null);
    }
  };

  const handleGuestLogin = async (e: FormEvent) => {
    e.preventDefault();
    setBusyMode('guest');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await signInUserAsGuest(guestNickname);
      onGuestChange({
        active: true,
        displayName: res.displayName,
        avatarUrl: guestProfile?.avatarUrl || '',
        bio: guestProfile?.bio || '',
        mode: res.mode === 'firebase-anonymous' ? 'firebase' : 'local',
        updatedAt: Date.now(),
      });
      onClose();
    } catch {
      setErrorMsg('Không thể vào chế độ Khách lúc này. Hãy thử lại nhé.');
    } finally {
      setBusyMode(null);
    }
  };

  const handleUpdateGuestNickname = async (e: FormEvent) => {
    e.preventDefault();
    const clean = guestNickname.trim().slice(0, 40) || 'Khách ghé ổ';
    setBusyMode('guest');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (firebaseUser?.isAnonymous) {
        try {
          await updateProfile(firebaseUser, { displayName: clean });
        } catch {
          // Ignore updateProfile error
        }
      }
      onGuestChange({
        active: true,
        displayName: clean,
        avatarUrl: guestProfile?.avatarUrl || '',
        bio: guestProfile?.bio || '',
        mode: isFirebaseGuest ? 'firebase' : 'local',
        updatedAt: Date.now(),
      });
      setSuccessMsg(`Đã cập nhật tên hiển thị thành "${clean}".`);
    } finally {
      setBusyMode(null);
    }
  };

  const handleLogout = async () => {
    setBusyMode('logout');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await signOutCurrentUser();
      onGuestChange(null);
      onClose();
    } catch {
      setErrorMsg('Có lỗi khi đăng xuất, vui lòng thử lại.');
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181311]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Đăng nhập tài khoản"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#EED9DE] bg-[#FFFDFE] p-6 shadow-2xl dark:border-[#49354D] dark:bg-[#1E1722]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FCEEF2] text-[#A80D47] dark:bg-[#312036] dark:text-[#FF8EB8]">
              <Candy className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                {isGoogleUser
                  ? 'Tài khoản Google'
                  : isGuestSession
                    ? 'Đang ghé thăm với tư cách Khách'
                    : 'Đăng nhập Ổ kẹo'}
              </h2>
              <p className="text-xs text-[#7A636A] dark:text-[#BBA4B2]">
                {isGoogleUser || isGuestSession
                  ? 'Thông tin tài khoản hiện tại của bạn'
                  : 'Chọn đăng nhập bằng Google hoặc tiếp tục với Khách'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#6E5960] hover:bg-[#FCEEF2] dark:text-[#C8B2BF] dark:hover:bg-[#2F2435]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isGoogleUser && firebaseUser && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl border border-[#EED9DE] bg-[#FDF9FA] p-4 dark:border-[#3E2E42] dark:bg-[#241B29]">
              {firebaseUser.photoURL ? (
                <img
                  src={firebaseUser.photoURL}
                  alt={firebaseUser.displayName || 'Avatar'}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-full border border-[#E7C6CE] object-cover dark:border-[#523D58]"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCEEF2] text-[#A80D47] dark:bg-[#362238] dark:text-[#FDA4AF]">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                  {firebaseUser.displayName || 'Người dùng Google'}
                </p>
                {firebaseUser.email && (
                  <p className="truncate text-xs text-[#7A636A] dark:text-[#BBA4B2]">
                    {firebaseUser.email}
                  </p>
                )}
                <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#EBF8F1] px-2 py-0.5 text-[10px] font-semibold text-[#186A42] dark:bg-[#1B3328] dark:text-[#5EE09F]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Đã đăng nhập Google
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
              Tên của bạn sẽ được điền sẵn khi gửi nhận xét ở mục Nơi gửi lời yêu cho chồng.
            </p>

            <button
              type="button"
              disabled={busyMode !== null}
              onClick={() => void handleLogout()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E7C6CE] bg-white px-4 py-2.5 text-xs font-bold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] disabled:opacity-60 dark:border-[#49364E] dark:bg-[#241B29] dark:text-[#FDA4AF] dark:hover:bg-[#332438]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{busyMode === 'logout' ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
            </button>
          </div>
        )}

        {!isGoogleUser && isGuestSession && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[#EED9DE] bg-[#FDF9FA] p-4 dark:border-[#3E2E42] dark:bg-[#241B29]">
              {guestProfile?.avatarUrl ? (
                <img
                  src={guestProfile.avatarUrl}
                  alt={currentGuestName}
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 shrink-0 rounded-full border border-[#E7C6CE] object-cover dark:border-[#523D58]"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FCEEF2] text-[#A80D47] dark:bg-[#362238] dark:text-[#FDA4AF]">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                  {currentGuestName}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#FCEEF2] px-2 py-0.5 text-[10px] font-semibold text-[#A80D47] dark:bg-[#362238] dark:text-[#FDA4AF]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Tài khoản Khách
                </span>
              </div>
            </div>

            <form
              onSubmit={(e) => void handleUpdateGuestNickname(e)}
              className="space-y-2"
            >
              <label
                htmlFor="wyn-guest-rename"
                className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
              >
                Đổi tên hiển thị của Khách
              </label>
              <div className="flex gap-2">
                <input
                  id="wyn-guest-rename"
                  type="text"
                  maxLength={40}
                  value={guestNickname}
                  onChange={(e) => setGuestNickname(e.target.value)}
                  placeholder="Khách ghé ổ"
                  className="min-w-0 flex-1 rounded-xl border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                />
                <button
                  type="submit"
                  disabled={busyMode !== null}
                  className="rounded-xl bg-[#A80D47] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] disabled:opacity-60 dark:bg-[#C72462]"
                >
                  Lưu tên
                </button>
              </div>
            </form>

            {successMsg && (
              <p className="text-xs font-medium text-[#186A42] dark:text-[#5EE09F]">
                {successMsg}
              </p>
            )}

            <div className="border-t border-[#F2DFE3] pt-3 space-y-2 dark:border-[#3A2B3E]">
              <button
                type="button"
                disabled={busyMode !== null}
                onClick={() => void handleGoogleLogin()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E7C6CE] bg-white px-4 py-2.5 text-xs font-bold text-[#241B1E] transition-colors hover:bg-[#FDF6F7] disabled:opacity-60 dark:border-[#49364E] dark:bg-[#241B29] dark:text-[#F5ECF0] dark:hover:bg-[#312438]"
              >
                <GoogleIcon />
                <span>
                  {busyMode === 'google'
                    ? 'Đang kết nối Google...'
                    : 'Liên kết / Đăng nhập bằng Google'}
                </span>
              </button>

              <button
                type="button"
                disabled={busyMode !== null}
                onClick={() => void handleLogout()}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#7A636A] transition-colors hover:bg-[#FCEEF2] hover:text-[#A80D47] disabled:opacity-60 dark:text-[#BBA4B2] dark:hover:bg-[#2E2133] dark:hover:text-[#FDA4AF]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thoát chế độ Khách</span>
              </button>
            </div>
          </div>
        )}

        {!isGoogleUser && !isGuestSession && (
          <div className="mt-5 space-y-4">
            <button
              type="button"
              disabled={busyMode !== null}
              onClick={() => void handleGoogleLogin()}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#DFC7DF] bg-white px-4 py-3 text-xs font-bold text-[#241B1E] shadow-xs transition-all hover:border-[#A80D47] hover:bg-[#FFF8FA] disabled:opacity-60 dark:border-[#49364E] dark:bg-[#261D2C] dark:text-[#F5ECF0] dark:hover:border-[#FF8EB8] dark:hover:bg-[#312438]"
            >
              <GoogleIcon />
              <span>
                {busyMode === 'google'
                  ? 'Đang mở cửa sổ Google...'
                  : 'Đăng nhập bằng Google'}
              </span>
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#F0DCE1] dark:bg-[#3A2B3E]" />
              <span className="text-[11px] font-medium text-[#9E888F] dark:text-[#8E7786]">
                hoặc
              </span>
              <div className="h-px flex-1 bg-[#F0DCE1] dark:bg-[#3A2B3E]" />
            </div>

            <form
              onSubmit={(e) => void handleGuestLogin(e)}
              className="space-y-3 rounded-2xl border border-[#F2DFE3] bg-[#FDF9FA] p-4 dark:border-[#3E2E42] dark:bg-[#19131D]"
            >
              <div>
                <label
                  htmlFor="wyn-guest-nickname"
                  className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                >
                  Tên gọi khi vào với tư cách Khách (tùy chọn)
                </label>
                <input
                  id="wyn-guest-nickname"
                  type="text"
                  maxLength={40}
                  value={guestNickname}
                  onChange={(e) => setGuestNickname(e.target.value)}
                  placeholder="Ví dụ: Kẹo dâu, Nàng ghé thăm..."
                  className="mt-1.5 w-full rounded-xl border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#241B29] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786]"
                />
              </div>

              <button
                type="submit"
                disabled={busyMode !== null}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A80D47] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#8E0A3B] disabled:opacity-60 dark:bg-[#C72462] dark:hover:bg-[#E03576]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>
                  {busyMode === 'guest'
                    ? 'Đang vào chế độ Khách...'
                    : 'Đăng nhập bằng tài khoản Khách'}
                </span>
              </button>
            </form>
          </div>
        )}

        {errorMsg && (
          <p className="mt-3 text-xs font-medium text-[#B42318] dark:text-[#FF8980]">
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );
}
