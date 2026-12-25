"use client";

import { useState } from "react";
import { SidePanel } from "@/shared/components/rex/patterns/side-panel";
import { Button } from "@/shared/components/rex/ui/button";
import { Switch } from "@/shared/components/rex/ui/switch";
import type { ConsentState } from "@/shared/lib/consent";

const CATEGORIES = [
  { key: "analytics", label: "Phân tích và đo lường lượt truy cập" },
  { key: "ads", label: "Quảng cáo phù hợp với bạn" },
] as const;

interface PreferencesProps {
  choice: ConsentState;
  onSave: (state: ConsentState) => void;
}

function PreferencesForm({ choice, onSave }: PreferencesProps) {
  const [draft, setDraft] = useState(choice);
  return (
    <>
      {CATEGORIES.map(({ key, label }) => (
        <label key={key} className="flex items-center justify-between gap-3 text-sm">
          {label}
          <Switch
            checked={draft[key] === "granted"}
            onCheckedChange={(on) => setDraft((d) => ({ ...d, [key]: on ? "granted" : "denied" }))}
          />
        </label>
      ))}
      <Button size="lg" onClick={() => onSave(draft)}>
        Lưu lựa chọn
      </Button>
    </>
  );
}

export function ConsentPreferences({ open, onOpenChange, ...form }: PreferencesProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <SidePanel open={open} onOpenChange={onOpenChange} title="Cài đặt cookie">
      <PreferencesForm {...form} />
    </SidePanel>
  );
}
