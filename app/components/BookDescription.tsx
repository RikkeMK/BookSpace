import { useState } from "react";
import { BsChevronDown, BsChevronUp } from "react-icons/bs";

type BookDescriptionProps = {
  description: string | null | undefined;
  previewLength?: number;
};

export default function BookDescription({
  description,
  previewLength = 100,
}: BookDescriptionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!description) return null;

  const preview = description.slice(0, previewLength) + "...";
  const fullPreview = description.length > previewLength;

  return (
    <div
      aria-label="Toggle description"
      onClick={() => setIsExpanded(!isExpanded)}
      className="cursor-pointer grid gap-1"
    >
      <div className="flex justify-between w-full">
        <h2 className="font-sans text-md font-semibold">Description</h2>
        {fullPreview &&
          (isExpanded ? (
            <BsChevronUp size={18} />
          ) : (
            <BsChevronDown size={18} />
          ))}
      </div>
      <p className="font-sans text-sm leading-6">
        {isExpanded ? description : preview}
      </p>
    </div>
  );
}
