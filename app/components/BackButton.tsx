import { BsChevronLeft } from "react-icons/bs";
import { Link } from "react-router";

type BackButtonProps = {
  to: string;
};

export default function BackButton({ to }: BackButtonProps) {
  return (
    <Link to={to}>
      <BsChevronLeft size={34} />
    </Link>
  );
}
