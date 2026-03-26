type SelectableTagProps = {
  label: string;
  selected: boolean;
  onToggle: () => void;
};

export default function SelectableTag({
  label,
  selected,
  onToggle,
}: SelectableTagProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`px-4 py-2.5 rounded-[10px] border border-black text-black ${selected ? "bg-primary-brown text-white" : "bg-transparent text-black"}`}
    >
      {label}
    </button>
  );
}
