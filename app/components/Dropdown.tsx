import { useState } from "react";
import { BsChevronDown, BsChevronUp } from "react-icons/bs";

type DropdownProps = {
  options: string[];
  value: string;
  onChange: (value: string) => void;
};

export default function Dropdown({ options, value, onChange }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative justify-self-center">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between w-28 border-[0.5px] border-black/20 rounded-[10px] p-2.5"
      >
        {value}
        {isOpen ? (
          <BsChevronUp size={18} aria-hidden="true" />
        ) : (
          <BsChevronDown size={18} aria-hidden="true" />
        )}
      </button>
      {isOpen && (
        <div className="absolute w-full bg-gray-200">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
              className="p-2.5 w-full text-left hover:border-l hover:border-black"
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
