type SecondaryButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
};

export default function SecondaryButton({
  children,
  onClick,
  type = "button",
  className,
}: SecondaryButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`w-full py-3 px-18 bg-transparent text-black border-[1.5px] border-black rounded-[10px] ${className}`}
    >
      {children}
    </button>
  );
}
