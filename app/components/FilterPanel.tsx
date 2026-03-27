import { useState } from "react";
import { BsChevronDown, BsChevronUp } from "react-icons/bs";

type SliderFilterProps = {
  label: [string, string];
  name: string;
  value: number;
  onChange: (value: number) => void;
};

function SliderFilter({ label, name, value, onChange }: SliderFilterProps) {
  return (
    <div className="grid gap-1">
      <div className="flex justify-between text-sm">
        <span>{label[0]}</span>
        <span>{label[1]}</span>
      </div>
      <input
        type="range"
        name={name}
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary-brown"
      />
    </div>
  );
}

type CheckboxGroupProps = {
  options: string[];
  name: string;
  selected: string[];
  onToggle: (value: string) => void;
};

function CheckboxGroup({
  options,
  name,
  selected,
  onToggle,
}: CheckboxGroupProps) {
  return (
    <div className="grid gap-2">
      {options.map((option) => (
        <label key={option} className="flex items-center gap-2">
          <input
            type="checkbox"
            name={name}
            value={option}
            checked={selected.includes(option)}
            onChange={() => onToggle(option)}
            className="accent-primary-brown"
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}

type AccordionProps = {
  title: string;
  children: React.ReactNode;
};

function Accordion({ title, children }: AccordionProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="py-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex justify-between items-center w-full"
      >
        <span>{title}</span>
        {open ? (
          <BsChevronUp size={18} aria-hidden="true" />
        ) : (
          <BsChevronDown size={18} aria-hidden="true" />
        )}
      </button>
      {open && <div className="pt-5 grid gap-4">{children}</div>}
    </div>
  );
}

type FilterPanelProps = {
  onSave: (filters: FilterValues) => void;
  onClear: () => void;
};

export type FilterValues = {
  emotionalTone: {
    happySad: number;
    funnySerious: number;
    optimisticUnusual: number;
  };
  contentIntensity: { safeDisturbing: number; gentleViolent: number };
  predictability: {
    expectedUnpredictable: number;
    conventionalUnusual: number;
    largerDownToEarth: number;
  };
  age: string[];
  sexuality: string[];
  gender: string[];
  plot: string[];
};

const defaultFilters: FilterValues = {
  emotionalTone: { happySad: 50, funnySerious: 50, optimisticUnusual: 50 },
  contentIntensity: { safeDisturbing: 50, gentleViolent: 50 },
  predictability: {
    expectedUnpredictable: 50,
    conventionalUnusual: 50,
    largerDownToEarth: 50,
  },
  age: [],
  sexuality: [],
  gender: [],
  plot: [],
};

export default function FilterPanel({ onSave, onClear }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterValues>(defaultFilters);

  function toggleArray(
    key: keyof Pick<FilterValues, "age" | "sexuality" | "gender" | "plot">,
    value: string,
  ) {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((v) => v !== value)
        : [...prev[key], value],
    }));
  }

  function updateSlider(
    category: keyof Pick<
      FilterValues,
      "emotionalTone" | "contentIntensity" | "predictability"
    >,
    key: string,
    value: number,
  ) {
    setFilters((prev) => ({
      ...prev,
      [category]: {
        ...(prev[category] as Record<string, number>),
        [key]: value,
      },
    }));
  }

  return (
    <div className="grid gap-2">
      {/* Mood & Emotions */}
      <Accordion title="Books by Mood & Emotions">
        <Accordion title="Emotional Tone">
          <SliderFilter
            label={["Happy", "Sad"]}
            name="happySad"
            value={filters.emotionalTone.happySad}
            onChange={(v) => updateSlider("emotionalTone", "happySad", v)}
          />
          <SliderFilter
            label={["Funny", "Serious"]}
            name="funnySerious"
            value={filters.emotionalTone.funnySerious}
            onChange={(v) => updateSlider("emotionalTone", "funnySerious", v)}
          />
          <SliderFilter
            label={["Optimistic", "Unusual"]}
            name="optimisticUnusual"
            value={filters.emotionalTone.optimisticUnusual}
            onChange={(v) =>
              updateSlider("emotionalTone", "optimisticUnusual", v)
            }
          />
        </Accordion>
        <Accordion title="Content Intensity">
          <SliderFilter
            label={["Safe", "Disturbing"]}
            name="safeDisturbing"
            value={filters.contentIntensity.safeDisturbing}
            onChange={(v) =>
              updateSlider("contentIntensity", "safeDisturbing", v)
            }
          />
          <SliderFilter
            label={["Gentle", "Violent"]}
            name="gentleViolent"
            value={filters.contentIntensity.gentleViolent}
            onChange={(v) =>
              updateSlider("contentIntensity", "gentleViolent", v)
            }
          />
        </Accordion>
        <Accordion title="Predictability & Style">
          <SliderFilter
            label={["Expected", "Unpredictable"]}
            name="expectedUnpredictable"
            value={filters.predictability.expectedUnpredictable}
            onChange={(v) =>
              updateSlider("predictability", "expectedUnpredictable", v)
            }
          />
          <SliderFilter
            label={["Conventional", "Unusual"]}
            name="conventionalUnusual"
            value={filters.predictability.conventionalUnusual}
            onChange={(v) =>
              updateSlider("predictability", "conventionalUnusual", v)
            }
          />
          <SliderFilter
            label={["Larger than Life", "Down to Earth"]}
            name="largerDownToEarth"
            value={filters.predictability.largerDownToEarth}
            onChange={(v) =>
              updateSlider("predictability", "largerDownToEarth", v)
            }
          />
        </Accordion>
      </Accordion>

      {/* Character & Plot */}
      <Accordion title="Books by Character & Plot">
        <Accordion title="Age">
          <CheckboxGroup
            options={["0-25", "26-50", "51-75", "76+"]}
            name="age"
            selected={filters.age}
            onToggle={(v) => toggleArray("age", v)}
          />
        </Accordion>
        <Accordion title="Sexuality">
          <CheckboxGroup
            options={["Straight", "Gay", "Pansexual"]}
            name="sexuality"
            selected={filters.sexuality}
            onToggle={(v) => toggleArray("sexuality", v)}
          />
        </Accordion>
        <Accordion title="Gender">
          <CheckboxGroup
            options={["Male", "Female", "Non-binary", "Transgender"]}
            name="gender"
            selected={filters.gender}
            onToggle={(v) => toggleArray("gender", v)}
          />
        </Accordion>
        <Accordion title="Plot">
          <CheckboxGroup
            options={[
              "Conflict",
              "Open",
              "Generations",
              "Lots of twists and turns",
              "Quest",
              "Revelation",
            ]}
            name="plot"
            selected={filters.plot}
            onToggle={(v) => toggleArray("plot", v)}
          />
        </Accordion>
      </Accordion>

      <div className="px-4 py-3 bg-secondary-white">
        <div className="grid grid-cols-2 gap-4 fixed left-1/2 -translate-x-1/2 bottom-24 z-20 w-100">
          <button
            type="button"
            onClick={() => onSave(filters)}
            className="w-full p-2.5 bg-primary-brown text-secondary-white rounded-[10px] cursor-pointer"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setFilters(defaultFilters);
              onClear();
            }}
            className="w-full p-2.5 bg-transparent border-[1.5px] border-primary-brown rounded-[10px] cursor-pointer"
          >
            Clear all
          </button>
        </div>
      </div>
    </div>
  );
}
