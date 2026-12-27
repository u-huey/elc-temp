"use client";

import { createContext, useContext, useEffect, useState } from "react";

import type { ServiceLine } from "@/modules/service/domain/line";

export type AskSubjectValue =
  | { kind: "service"; id: string; name: string; slug: string; line: ServiceLine; briefPrompts: string[] }
  | { kind: "project"; id: string; name: string };

const Subject = createContext<AskSubjectValue | null>(null);
const SetSubject = createContext<(value: AskSubjectValue | null) => void>(() => {});

export function AskSubjectProvider({ children }: { children: React.ReactNode }) {
  const [subject, setSubject] = useState<AskSubjectValue | null>(null);
  return (
    <SetSubject.Provider value={setSubject}>
      <Subject.Provider value={subject}>{children}</Subject.Provider>
    </SetSubject.Provider>
  );
}

export function AskSubject({ value }: { value: AskSubjectValue }) {
  const set = useContext(SetSubject);
  useEffect(() => {
    set(value);
    return () => set(null);
  }, [set, value]);
  return null;
}

export function useAskSubject() {
  return useContext(Subject);
}
