import { FormEvent, useState } from 'react';
import { Candy, Sparkles } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  getGoogleAuthErrorMessage,
  signInUserAsGuest,
  signInUserWithGoogle,
} from '../firebase';
import { GuestProfile, saveGuestProfile } from '../utils/siteStorage';

interface VisitorWelcomeModalProps {
  isOpen: boolean;
  onSuccess: (profile: GuestProfile, user?: User | null) => void;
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

export function VisitorWelcomeModal({
  isOpen,
  onSuccess,
}: VisitorWelcomeModalProps) {
  const [nickname, setNickname] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleGoogle = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const user = await signInUserWithGoogle();
      const profile: GuestProfile = {
        active: true,
        displayName:
          user.displayName || user.email?.split('@')[0] || 'Nàng thơ Google',
        avatarUrl: user.photoURL || '',
        mode: 'firebase',
        updatedAt: Date.now(),
      };
      saveGuestProfile(profile);
      onSuccess(profile, user);
    } catch (err: unknown) {
      setErrorMsg(getGoogleAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGuest = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await signInUserAsGuest(nickname);
      const profile: GuestProfile = {
        active: true,
        displayName: res.displayName,
        mode: res.mode === 'firebase-anonymous' ? 'firebase' : 'local',
        updatedAt: Date.now(),
      };
      saveGuestProfile(profile);
      onSuccess(profile, res.user);
    } catch {
      setErrorMsg('Không thể vào ổ lúc này. Hãy thử lại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181311]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Chào mừng ghé thăm Ổ kẹo"
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#EED9DE] bg-[#FFFDFE] p-7 shadow-2xl dark:border-[#4A3652] dark:bg-[#1E1722]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCEEF2] to-[#F3E2E7] text-[#A80D47] shadow-sm dark:from-[#362038] dark:to-[#221727] dark:text-[#FF8EB8]">
            <Candy className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-[#241B1E] dark:text-[#F5ECF0]">
            Chào mừng bạn đến với Ổ kẹo của Wyn!
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
            Mỗi vị khách ghé thăm đều có không gian riêng tư. Vui lòng đăng nhập Google hoặc nhập tên riêng của bạn để bắt đầu.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleGoogle()}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[#DFC7DF] bg-white px-4 py-3 text-xs font-bold text-[#241B1E] shadow-xs transition-all hover:border-[#A80D47] hover:bg-[#FFF8FA] disabled:opacity-60 dark:border-[#49364E] dark:bg-[#261D2C] dark:text-[#F5ECF0] dark:hover:border-[#FF8EB8]"
          >
            <GoogleIcon />
            <span>{busy ? 'Đang kết nối...' : 'Đăng nhập riêng tư bằng Google'}</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#F0DCE1] dark:bg-[#3A2B3E]" />
            <span className="text-[11px] font-medium text-[#9E888F] dark:text-[#8E7786]">
              hoặc vào với tên riêng
            </span>
            <div className="h-px flex-1 bg-[#F0DCE1] dark:bg-[#3A2B3E]" />
          </div>

          <form onSubmit={handleGuest} className="space-y-3">
            <div>
              <label
                htmlFor="visitor-name-input"
                className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
              >
                Tên hiển thị của bạn
              </label>
              <input
                id="visitor-name-input"
                type="text"
                required
                maxLength={40}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Ví dụ: Nàng thơ, Mây hồng, Kẹo ngọt..."
                className="mt-1.5 w-full rounded-xl border border-[#E7C6CE] bg-[#FFFDFE] px-3.5 py-2.5 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#151018] dark:text-[#F5ECF0]"
              />
            </div>

            <button
              type="submit"
              disabled={busy || !nickname.trim()}
              className="site-accent-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold text-white shadow-xs disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? 'Đang vào ổ...' : 'Vào ổ kẹo riêng tư'}</span>
            </button>
          </form>

          {errorMsg && (
            <p className="text-center text-xs font-medium text-[#B42318] dark:text-[#FF8980]">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
