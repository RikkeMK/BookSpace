type PrimaryButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
};

export default function PrimaryButton({
  children,
  onClick,
  type = "button",
  className,
}: PrimaryButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`w-full py-3 px-18 bg-primary-brown text-white rounded-[10px] ${className}`}
    >
      {children}
    </button>
  );
}
