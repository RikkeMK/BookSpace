import React, { useEffect, useRef, useState } from "react";
import { IoSearchOutline } from "react-icons/io5";
import { Form, useNavigation, useSubmit } from "react-router";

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
  const submit = useSubmit();
  const [value, setValue] = useState(defaultValue);
  const navigation = useNavigation();
  const formRef = useRef<HTMLFormElement>(null);

  const isSearching =
    navigation.state === "loading" &&
    navigation.location?.search.includes(`${name}=`);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(defaultValue);
    if (defaultValue) {
      inputRef.current?.focus();
    }
  }, [defaultValue]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const newValue = event.target.value;
    setValue(newValue);

    if (formRef.current) {
      const isFirstSearch = !new URLSearchParams(window.location.search).has(
        name,
      );
      submit(formRef.current, {
        preventScrollReset: true,
        replace: !isFirstSearch,
      });
    }
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  }

  return (
    <Form ref={formRef} method="get" action={action}>
      <label
        htmlFor="search-input"
        className="flex items-center relative w-full border-[1.5px] border-primary-brown rounded-[10px] pl-6"
      >
        <input
          type="text"
          name={name}
          value={value}
          placeholder={placeholder}
          onChange={handleChange}
          ref={inputRef}
          className="w-full h-10 outline-none"
        />

        <IoSearchOutline
          size={18}
          aria-hidden="true"
          className="absolute right-3"
        />
      </label>
    </Form>
  );
}
