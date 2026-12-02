import { FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  LogIn,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { sanitizeImageSrc } from '../types/character';
import { GuestProfile, compressImageFile } from '../utils/siteStorage';

interface UserProfileSectionProps {
  firebaseUser: User | null;
  guestProfile: GuestProfile | null;
  onGuestChange: (next: GuestProfile | null) => void;
  onOpenAuthModal: () => void;
  onBackHome: () => void;
  onGoToCharacters: () => void;
}

export function UserProfileSection({
  firebaseUser,
  guestProfile,
  onGuestChange,
  onOpenAuthModal,
  onBackHome,
  onGoToCharacters,
}: UserProfileSectionProps) {
  const isGoogleUser = Boolean(firebaseUser && !firebaseUser.isAnonymous);
  const isGuestSession =
    Boolean(firebaseUser && firebaseUser.isAnonymous) ||
    Boolean(guestProfile?.active);

  const initialName =
    (isGuestSession ? guestProfile?.displayName : '') ||
    (isGoogleUser ? firebaseUser?.displayName : '') ||
    firebaseUser?.displayName ||
    'Khách ghé ổ';

  const initialAvatar =
    guestProfile?.avatarUrl ||
    (isGoogleUser ? firebaseUser?.photoURL : '') ||
    '';

  const [displayName, setDisplayName] = useState(initialName);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar);
  const [bio, setBio] = useState(guestProfile?.bio || '');
  const [isCompressing, setIsCompressing] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setDisplayName(initialName);
    setAvatarUrl(initialAvatar);
    setBio(guestProfile?.bio || '');
  }, [initialName, initialAvatar, guestProfile?.bio]);

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUrl]);

  const handleImageFile = async (file: File) => {
    setIsCompressing(true);
    setNote(null);
    try {
      const res = await compressImageFile(file, 'balanced', 'avatar', 380_000);
      setAvatarUrl(res.url);
      setNote({ ok: true, text: res.note });
    } catch (err) {
      setNote({
        ok: false,
        text: err instanceof Error ? err.message : 'Không thể xử lý ảnh đại diện.',
      });
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim().slice(0, 40) || 'Khách ghé ổ';
    const rawAvatar = avatarUrl.trim();
    const safeAvatar = rawAvatar ? sanitizeImageSrc(rawAvatar) : '';
    if (rawAvatar && !safeAvatar) {
      setNote({
        ok: false,
        text: 'Link ảnh đại diện không hợp lệ (hãy dùng link https://... hoặc tải ảnh từ máy).',
      });
      return;
    }
    const profile: GuestProfile = {
      active: true,
      displayName: cleanName,
      avatarUrl: safeAvatar || '',
      bio: bio.trim().slice(0, 200),
      mode: firebaseUser ? 'firebase' : 'local',
      updatedAt: Date.now(),
    };
    onGuestChange(profile);
    setNote({
      ok: true,
      text: 'Đã lưu thông tin hồ sơ cá nhân thành công!',
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="border-b border-[#F0DCE1] pb-6 dark:border-[#352632]">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FB7185]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quay lại Trang chủ</span>
        </button>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCEEF2] to-[#EAF2FE] text-[#A80D47] ring-1 ring-[#EED9DE] dark:from-[#331F31] dark:to-[#20273D] dark:text-[#FB7185] dark:ring-[#4E3652]">
              <UserRound className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#241B1E] sm:text-3xl dark:text-[#F5ECF0]">
                Hồ sơ cá nhân
              </h1>
              <p className="mt-1 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
                Tùy chỉnh tên hiển thị, ảnh đại diện và lời giới thiệu của bạn trong ổ kẹo.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C6CE] bg-[#FDF6F7] px-4 py-2 text-xs font-semibold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] dark:border-[#49364E] dark:bg-[#2A1F2D] dark:text-[#FDA4AF]"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đổi tài khoản / Google</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-12">
        {/* Profile Card Preview */}
        <div className="md:col-span-4">
          <div className="rounded-3xl border border-[#EED9DE] bg-white p-6 text-center shadow-xs dark:border-[#3E2E42] dark:bg-[#1E1721]">
            <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#A80D47] bg-[#FCEEF2] shadow-sm dark:border-[#FF8EB8] dark:bg-[#2B1F2E]">
              {avatarUrl && !avatarError ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#A80D47] dark:text-[#FF8EB8]">
                  <UserRound className="h-10 w-10" aria-hidden="true" />
                </div>
              )}
            </div>

            <h2 className="mt-4 text-base font-bold text-[#241B1E] dark:text-[#F5ECF0]">
              {displayName.trim() || 'Khách ghé ổ'}
            </h2>

            <div className="mt-1 flex items-center justify-center gap-1.5">
              {isGoogleUser ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#EBF8F1] px-2.5 py-0.5 text-[10px] font-semibold text-[#186A42] dark:bg-[#1B3328] dark:text-[#5EE09F]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Tài khoản Google
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FCEEF2] px-2.5 py-0.5 text-[10px] font-semibold text-[#A80D47] dark:bg-[#362238] dark:text-[#FDA4AF]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Tài khoản Khách
                </span>
              )}
            </div>

            {bio ? (
              <p className="mt-3 text-xs italic leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
                &ldquo;{bio}&rdquo;
              </p>
            ) : (
              <p className="mt-3 text-xs text-[#9E888F] dark:text-[#8E7786]">
                Chưa có lời giới thiệu bản thân.
              </p>
            )}

            <div className="mt-6 border-t border-[#F2DFE3] pt-5 dark:border-[#3A2B3E]">
              <button
                type="button"
                onClick={onGoToCharacters}
                className="site-accent-btn w-full rounded-xl py-2.5 text-xs font-semibold text-white shadow-xs"
              >
                Khám phá Ổ chứa kẹo
              </button>
            </div>
          </div>
        </div>

        {/* Profile Edit Form */}
        <div className="md:col-span-8">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-[#EED9DE] bg-white p-6 space-y-5 shadow-xs dark:border-[#3E2E42] dark:bg-[#1E1721]"
          >
            <h3 className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
              Cập nhật thông tin cá nhân
            </h3>

            <div>
              <label
                htmlFor="user-profile-name"
                className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
              >
                Tên hiển thị
              </label>
              <input
                id="user-profile-name"
                type="text"
                required
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nhập tên của bạn..."
                className="mt-1.5 w-full rounded-xl border border-[#E7C6CE] bg-white px-3.5 py-2.5 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]">
                Ảnh đại diện (Avatar)
              </label>
              <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) void handleImageFile(f);
                  }}
                  className="flex flex-1 items-center gap-3 rounded-xl border-2 border-dashed border-[#DEC3CB] bg-[#FDF9FA] p-3 dark:border-[#4B3850] dark:bg-[#1B141F]"
                >
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#A80D47] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] shrink-0 dark:bg-[#C72462]">
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isCompressing ? 'Đang nén...' : 'Chọn ảnh từ máy'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleImageFile(f);
                      }}
                    />
                  </label>
                  <span className="text-[11px] text-[#7A636A] dark:text-[#BBA4B2]">
                    {isCompressing ? 'Đang nén ảnh gọn nhẹ...' : 'Hoặc kéo thả ảnh vào đây'}
                  </span>
                </div>
              </div>
              <input
                type="text"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="Hoặc dán link ảnh đại diện (https://...)"
                className="mt-2.5 w-full rounded-xl border border-[#E7C6CE] bg-white px-3.5 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
              />
            </div>

            <div>
              <label
                htmlFor="user-profile-bio"
                className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
              >
                Lời giới thiệu bản thân / Status (tối đa 200 ký tự)
              </label>
              <textarea
                id="user-profile-bio"
                rows={3}
                maxLength={200}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Viết đôi dòng về sở thích đọc truyện hoặc vị kẹo yêu thích của bạn..."
                className="mt-1.5 w-full rounded-xl border border-[#E7C6CE] bg-white px-3.5 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
              />
            </div>

            {note && (
              <p
                className={`text-xs font-medium ${
                  note.ok
                    ? 'text-[#186A42] dark:text-[#5EE09F]'
                    : 'text-[#B42318] dark:text-[#FF8980]'
                }`}
              >
                {note.text}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="site-accent-btn inline-flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-semibold text-white shadow-xs"
              >
                Lưu thay đổi hồ sơ
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
