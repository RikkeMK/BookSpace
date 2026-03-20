import { useState } from "react";
import { IoSearchOutline } from "react-icons/io5";
import { Form, useNavigate } from "react-router";

type SearchBarProps = {
  defaultValue?: string;
  placeholder?: string;
  action?: string;
  name?: string;
};

export default function SearchBar({
  defaultValue = "",
  placeholder = "Search...",
  action = "/search",
  name = "q",
}: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);
  const navigate = useNavigate();

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const newValue = event.target.value;
    setValue(newValue);
    navigate(`${action}?${name}=${encodeURIComponent(newValue)}`);
  }
  return (
    <Form method="get" action={action}>
      <input
        type="text"
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={handleChange}
      />

      <button type="submit">
        <IoSearchOutline size={18} aria-hidden="true" />
      </button>
    </Form>
  );
}
