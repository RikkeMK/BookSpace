type SelectableCardProps = {
  title: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
};

export default function SelectableCard({
  title,
  description,
  selected,
  onSelect,
}: SelectableCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full px-3 py-1.5 rounded-[10px] justify-items-start border ${selected ? "border-black bg-black text-white" : "border-black bg-transparent"}`}
    >
      <h3>{title}</h3>
      <p>{description}</p>
    </button>
  );
}
