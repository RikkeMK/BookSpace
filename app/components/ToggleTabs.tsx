import { Form } from "react-router";

type ToggleTabProps = {
  tabs: { label: string; value: string }[];
  selected?: string;
  name?: string;
  action?: string;
};

export default function ToggleTabs({
  tabs,
  selected,
  name = "tab",
  action = "/search",
}: ToggleTabProps) {
  const activeTab = selected ?? tabs[0]?.value;

  return (
    <Form method="get" action={action}>
      <div className="flex bg-blue-500 rounded p-0.5">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="submit"
            name={name}
            value={tab.value}
            className={`rounded w-full px-2.5 py-0.75 ${
              activeTab === tab.value
                ? "bg-white text-blue-500"
                : "bg-transparent"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </Form>
  );
}
