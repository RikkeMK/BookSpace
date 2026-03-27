import { Link, useLocation } from "react-router";
import { HiHome, HiOutlineHome } from "react-icons/hi";
import { TbMessageCircle, TbMessageCircleFilled } from "react-icons/tb";
import { RiBarChart2Line, RiBarChart2Fill } from "react-icons/ri";
import { PiUserFill, PiUserBold } from "react-icons/pi";

export default function NavBar() {
  const { pathname } = useLocation();

  const links = [
    {
      to: "/",
      icon: <HiOutlineHome size={28} />,
      activeIcon: <HiHome size={28} />,
    },
    {
      to: "/community",
      icon: <TbMessageCircle size={28} />,
      activeIcon: <TbMessageCircleFilled size={28} />,
    },
    {
      to: "/stats",
      icon: <RiBarChart2Line size={28} />,
      activeIcon: <RiBarChart2Fill size={28} />,
    },
    {
      to: "/profile",
      icon: <PiUserBold size={28} />,
      activeIcon: <PiUserFill size={28} />,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-secondary-white border-t border-secondary-gray">
      <div className="flex justify-around items-center py-3">
        {links.map((link) => {
          const isActive = pathname === link.to;
          return (
            <Link key={link.to} to={link.to}>
              {isActive ? link.activeIcon : link.icon}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
