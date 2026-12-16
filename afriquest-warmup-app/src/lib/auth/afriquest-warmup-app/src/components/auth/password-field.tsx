"use client";

import { useState } from "react";

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  placeholder: string;
}

export default function PasswordField({
  id,
  name,
  label,
  autoComplete,
  placeholder,
}: PasswordFieldProps) {
  const [show, setShow] = useState(false);

  return (
    <div className="aq-field">
      <label htmlFor={id}>{label}</label>
      <div className="aq-password">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="aq-toggle"
          onClick={() => setShow((value) => !value)}
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
