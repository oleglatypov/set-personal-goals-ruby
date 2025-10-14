import { useState } from "react";

export default function StarRating({ value = 0, onChange, disabled = false, size = 20 }) {
  const [hover, setHover] = useState(null);
  const shown = hover ?? value;

  return (
    <div className="inline-flex gap-1 select-none">
      {[1,2,3,4,5].map((n) => {
        const filled = shown >= n;
        return (
          <button
            key={n}
            type="button"
            disabled={disabled}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(null)}
            onClick={() => onChange?.(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className={`inline-flex items-center ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
            style={{ fontSize: size, lineHeight: 1 }}
          >
            {filled ? "★" : "☆"}
          </button>
        );
      })}
    </div>
  );
}
