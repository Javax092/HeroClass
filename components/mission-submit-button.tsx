"use client";

import { useFormStatus } from "react-dom";

export function MissionSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" className="button-primary w-full" disabled={pending}>
      {pending ? "Criando missão..." : "Criar missão"}
    </button>
  );
}
