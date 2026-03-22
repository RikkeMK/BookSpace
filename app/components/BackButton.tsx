import { HiChevronLeft } from "react-icons/hi";
import { Link } from "react-router";

type BackButtonProps = {
  to: string;
};

export default function BackButton({ to }: BackButtonProps) {
  return (
    <Link to={to}>
      <HiChevronLeft size={40} />
    </Link>
  );
}
