import { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Heart,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react';
import { Character } from '../types/character';
import { mergeUniqueGenres, parseGenreList } from '../utils/siteStorage';
import { CharacterCard } from './CharacterCard';
import { CharacterImage } from './CharacterImage';

interface GenresSectionProps {
  characters: Character[];
  likedIds: string[];
  selectedGenre: string;
  effectsEnabled?: boolean;
  onSelectGenre: (genre: string) => void;
  onSelectCharacter: (char: Character) => void;
  onToggleLike: (char: Character) => void;
  onGoToCharacters: () => void;
  onBackHome: () => void;
}

interface GenreSummary {
  name: string;
  characters: Character[];
  totalLikes: number;
}

export function GenresSection({
  characters,
  likedIds,
  selectedGenre,
  effectsEnabled = true,
  onSelectGenre,
  onSelectCharacter,
  onToggleLike,
  onGoToCharacters,
  onBackHome,
}: GenresSectionProps) {
  const [genreSearch, setGenreSearch] = useState('');

  const genreSummaries = useMemo<GenreSummary[]>(() => {
    const allNames: string[] = [];
    for (const char of characters) {
      allNames.push(...parseGenreList(char.genre));
    }
    const sortedNames = mergeUniqueGenres(allNames);

    return sortedNames.map((name) => {
      const matching = characters.filter((char) =>
        parseGenreList(char.genre).some(
          (g) => g.toLowerCase() === name.toLowerCase()
        )
      );
      const totalLikes = matching.reduce(
        (sum, c) => sum + (c.likesCount || 0),
        0
      );
      return {
        name,
        characters: matching,
        totalLikes,
      };
    });
  }, [characters]);

  const filteredSummaries = useMemo(() => {
    const q = genreSearch.trim().toLowerCase();
    if (!q) return genreSummaries;
    return genreSummaries.filter((item) =>
      item.name.toLowerCase().includes(q)
    );
  }, [genreSummaries, genreSearch]);

  const displayedCharacters = useMemo(() => {
    if (selectedGenre === 'Tất cả') {
      return characters;
    }
    return characters.filter((char) =>
      parseGenreList(char.genre).some(
        (g) => g.toLowerCase() === selectedGenre.toLowerCase()
      )
    );
  }, [characters, selectedGenre]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#F0DCE1] pb-6 sm:flex-row sm:items-end dark:border-[#352632]">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FB7185]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quay lại Trang chủ</span>
          </button>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCEEF2] text-[#A80D47] dark:bg-[#2E1F31] dark:text-[#FB7185]">
              <Tag className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[#241B1E] sm:text-3xl dark:text-[#F5ECF0]">
              Thể loại nhân vật
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
            Khám phá toàn bộ thể loại đang có trong Ổ kẹo ({genreSummaries.length} thể loại · {characters.length} nhân vật).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {genreSummaries.length > 0 && (
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9E888F]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={genreSearch}
                onChange={(e) => setGenreSearch(e.target.value)}
                placeholder="Tìm thể loại..."
                aria-label="Tìm thể loại"
                className="w-full rounded-xl border border-[#EAD4DA] bg-white py-2 pr-3.5 pl-9 text-sm text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none sm:w-52 dark:border-[#3E2D3A] dark:bg-[#1E1721] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7883]"
              />
            </div>
          )}
          <button
            type="button"
            onClick={onGoToCharacters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C6CE] bg-[#FDF6F7] px-3.5 py-2 text-xs font-semibold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] dark:border-[#423040] dark:bg-[#2A1F2D] dark:text-[#FDA4AF] dark:hover:bg-[#362839]"
          >
            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mở Ổ chứa kẹo</span>
          </button>
        </div>
      </div>

      {genreSummaries.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E6C9D1] bg-white px-6 py-16 text-center dark:border-[#443140] dark:bg-[#1E1721]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCEEF2] text-[#A80D47] dark:bg-[#2B1F2E] dark:text-[#FB7185]">
            <Tag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-[#241B1E] dark:text-[#F5ECF0]">
            Chưa có thể loại nào được viết
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
            Khi có nhân vật mới kèm thể loại, danh sách các thể loại và thẻ nhân vật thuộc từng thể loại sẽ hiện rõ tại trang này.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 rounded-xl border border-[#E7C6CE] bg-[#FDF6F7] px-5 py-2.5 text-xs font-semibold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] dark:border-[#423040] dark:bg-[#2A1F2D] dark:text-[#FDA4AF]"
          >
            Quay lại Trang chủ
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {/* Quick filter bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectGenre('Tất cả')}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                  selectedGenre === 'Tất cả'
                    ? 'border-[#A80D47] bg-[#A80D47] text-white dark:border-[#E11D48] dark:bg-[#E11D48]'
                    : 'border-[#EAD4DA] bg-white text-[#5E4A50] hover:border-[#D9A7B5] dark:border-[#3E2D3A] dark:bg-[#1E1721] dark:text-[#C5B2BA]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tất cả thể loại ({characters.length})</span>
              </button>
              {selectedGenre !== 'Tất cả' && (
                <span className="text-xs font-medium text-[#7A636A] dark:text-[#BBA7B0]">
                  Đang xem thể loại: <strong className="text-[#A80D47] dark:text-[#FDA4AF]">{selectedGenre}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Genre Directory Cards */}
          {filteredSummaries.length === 0 ? (
            <div className="rounded-2xl border border-[#EED9DE] bg-white px-6 py-10 text-center dark:border-[#392935] dark:bg-[#1E1721]">
              <p className="text-sm font-semibold text-[#241B1E] dark:text-[#F5ECF0]">
                Không tìm thấy thể loại phù hợp với &ldquo;{genreSearch}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setGenreSearch('')}
                className="mt-3 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FDA4AF]"
              >
                Xóa từ khóa tìm kiếm
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSummaries.map((item) => {
                const isActive =
                  selectedGenre.toLowerCase() === item.name.toLowerCase();
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() =>
                      onSelectGenre(isActive ? 'Tất cả' : item.name)
                    }
                    className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[#A80D47] bg-[#FFF4F7] shadow-sm ring-1 ring-[#A80D47]/20 dark:border-[#FF8EB8] dark:bg-[#2C1C2E] dark:ring-[#FF8EB8]/25'
                        : 'border-[#EED9DE] bg-white hover:-translate-y-0.5 hover:border-[#D9A7B5] hover:shadow-sm dark:border-[#392935] dark:bg-[#1E1721] dark:hover:border-[#62435A]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
                            isActive
                              ? 'bg-[#A80D47] text-white dark:bg-[#E11D48]'
                              : 'bg-[#FCEEF2] text-[#A80D47] dark:bg-[#2F2134] dark:text-[#FDA4AF]'
                          }`}
                        >
                          <Tag className="h-3 w-3" aria-hidden="true" />
                          <span>{item.name}</span>
                        </span>

                        <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#9E888F] dark:text-[#BBA7B0]">
                          <Heart
                            className="h-3 w-3 fill-[#F472B6]/40 text-[#C81E4B] dark:text-[#FDA4AF]"
                            aria-hidden="true"
                          />
                          {item.totalLikes}
                        </span>
                      </div>

                      <p className="mt-3 text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                        {item.characters.length} nhân vật
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#7A636A] dark:text-[#BBA7B0]">
                        {item.characters.map((c) => c.name).join(', ')}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#F4E6E9] pt-3 dark:border-[#312333]">
                      <div className="flex -space-x-2">
                        {item.characters.slice(0, 4).map((char) => (
                          <div
                            key={char.id}
                            className="h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-[#FCEEF2] dark:border-[#1E1721] dark:bg-[#2B1F2E]"
                          >
                            <CharacterImage
                              src={char.imageUrl}
                              name={char.name}
                              className="h-full w-full"
                            />
                          </div>
                        ))}
                        {item.characters.length > 4 && (
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#FCEEF2] text-[10px] font-bold text-[#A80D47] dark:border-[#1E1721] dark:bg-[#2B1F2E] dark:text-[#FDA4AF]">
                            +{item.characters.length - 4}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A80D47] transition-transform duration-200 group-hover:translate-x-0.5 dark:text-[#FDA4AF]">
                        <span>{isActive ? 'Đang chọn' : 'Xem nhân vật'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Characters in selected genre */}
          <section className="border-t border-[#F0DCE1] pt-7 dark:border-[#352632]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                  {selectedGenre === 'Tất cả'
                    ? `Tất cả nhân vật (${displayedCharacters.length})`
                    : `Nhân vật thuộc thể loại "${selectedGenre}" (${displayedCharacters.length})`}
                </h2>
                <p className="mt-0.5 text-xs text-[#7A636A] dark:text-[#BBA7B0]">
                  Nhấp vào từng thẻ để xem hồ sơ chi tiết của nhân vật.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToCharacters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FDA4AF]"
              >
                <span>Tìm kiếm & lọc thêm trong Ổ chứa kẹo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-7">
              {displayedCharacters.map((character, index) => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  index={index}
                  isLiked={likedIds.includes(character.id)}
                  effectsEnabled={effectsEnabled}
                  onToggleLike={onToggleLike}
                  onSelect={onSelectCharacter}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
