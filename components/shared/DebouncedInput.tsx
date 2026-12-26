import { useEffect, useState } from "react";

interface DebouncedInputProps {
  value: string;
  onChange: (value: string) => void;
  debounceTimeout?: number;
  placeholder?: string;
}

const DebouncedInput = ({
  value,
  onChange,
  debounceTimeout = 500,
  placeholder = "Search...",
}: DebouncedInputProps) => {
  const [localValue, setLocalValue] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);

  //   if (value !== previousValue) {
  //     setPreviousValue(value);
  //     setLocalValue(value);
  //   }

  useEffect(() => {
    // Search from 4 characters; anything shorter clears the search.
    const next = localValue.length > 3 ? localValue : "";
    if (next === value) return;

    const timeout = setTimeout(() => onChange(next), debounceTimeout);
    return () => clearTimeout(timeout);
  }, [localValue, value, onChange, debounceTimeout]);

  return (
    <input
      type="search"
      aria-label={placeholder}
      placeholder={placeholder}
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      className="h-8 w-full max-w-sm rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    />
  );
};

export default DebouncedInput;
