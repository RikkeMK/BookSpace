import type { IconType } from "react-icons";
import { BsArrowThroughHeart, BsBookHalf } from "react-icons/bs";
import { FaTheaterMasks, FaUserSecret } from "react-icons/fa";
import {
  GiCompass,
  GiInkSwirl,
  GiScrollQuill,
  GiScrollUnfurled,
  GiSpikedDragonHead,
} from "react-icons/gi";
import { HiOutlineBookOpen } from "react-icons/hi";
import { PiStudentFill } from "react-icons/pi";
import { RiAliensLine, RiKnifeBloodLine } from "react-icons/ri";
import { TbGhost2, TbStar } from "react-icons/tb";

type BookStatsProps = {
  rating?: number | null;
  genres?: string[];
  pageCount?: number | null;
};

const genreIcons: Record<string, IconType> = {
  Drama: FaTheaterMasks,
  Romance: BsArrowThroughHeart,
  Fantasy: GiSpikedDragonHead,
  Thriller: RiKnifeBloodLine,
  Fiction: GiInkSwirl,
  Classics: GiScrollUnfurled,
  Mystery: FaUserSecret,
  "Science fiction": RiAliensLine,
  Horror: TbGhost2,
  Adventure: GiCompass,
  "Young Adult": PiStudentFill,
  "Historical Fiction": GiScrollQuill,
};

function GenreIcon({ genres }: { genres?: string[] }) {
  if (!genres || genres.length === 0) return null;

  const matchedGenre =
    genres.find((genre) => {
      return genreIcons[genre];
    }) ?? genres.find((genre) => genreIcons[genre]);

  const Icon = matchedGenre ? genreIcons[matchedGenre] : BsBookHalf;

  return <Icon size={22} />;
}

export default function BookStats({
  rating,
  genres,
  pageCount,
}: BookStatsProps) {
  return (
    <div className="flex justify-center items-center gap-8 py-5">
      {rating && (
        <>
          <div className="flex items-center gap-2">
            <TbStar size={22} />
            <span>{rating.toFixed(1)}</span>
          </div>
          {/* Change span color */}
          <span>|</span>
        </>
      )}
      {genres && genres.length > 0 && (
        <>
          <div className="flex items-center gap-2">
            <GenreIcon genres={genres} />
            <span>{genres[0]}</span>
          </div>
          {/* Change span color */}
          <span>|</span>
        </>
      )}
      {pageCount && (
        <div className="flex items-center gap-2">
          <HiOutlineBookOpen size={22} />
          <span>{pageCount}</span>
        </div>
      )}
    </div>
  );
}
