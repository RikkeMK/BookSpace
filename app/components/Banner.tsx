import { useEffect, useState } from "react";
import { Link } from "react-router";

type Promotion = {
  title: string;
  imageUrl: string;
  link: string;
};

type BannerProps = {
  promotions: Promotion[];
};

export default function Banner({ promotions }: BannerProps) {
  const [currentPromotion, setCurrentPromotion] = useState(0);

  useEffect(() => {
    setCurrentPromotion(0);
  }, [promotions.length]);

  useEffect(() => {
    if (promotions.length === 0) return;

    const interval = setInterval(() => {
      setCurrentPromotion((prev) => (prev + 1) % promotions.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [promotions]);

  if (promotions.length === 0) return null;

  const activePromotion = promotions[currentPromotion];

  return (
    <div>
      <h1 className="pb-2 font-sans text-lg font-semibold pt-4">Discover</h1>
      <Link to={activePromotion.link}>
        <img src={activePromotion.imageUrl} alt={activePromotion.title} />
      </Link>
    </div>
  );
}
