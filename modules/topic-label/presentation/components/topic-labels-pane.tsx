"use client";

import { useQuery } from "@tanstack/react-query";
import { useController, type Control, type FieldValues, type Path } from "react-hook-form";

import { Pane } from "@/shared/components/rex/patterns/pane";
import { Checkbox } from "@/shared/components/rex/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/shared/components/rex/ui/field";
import { NativeSelect, NativeSelectOption } from "@/shared/components/rex/ui/native-select";

import { BRAND, SPACE, SYSTEM, TOPIC, type TopicLabelOption } from "../../domain";
import { getTopicLabelOptionsAction } from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

const GROUPS = { [SYSTEM]: "Hệ thống", [BRAND]: "Hãng", [SPACE]: "Không gian" };

export const ALL_GROUPS = [SYSTEM, BRAND, TOPIC, SPACE];

function Boxes({ legend, options, selected, onToggle }: { legend: string; options: TopicLabelOption[]; selected: string[]; onToggle: (value: string, on: boolean) => void }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-1 text-sm">{legend}</legend>
      <div className="grid grid-cols-1 gap-2 @xl:grid-cols-2">
        {options.map((o) => (
          <Field key={o.value} orientation="horizontal" className="w-auto">
            <Checkbox id={`nhan-${o.value}`} checked={selected.includes(o.value)} onCheckedChange={(on) => onToggle(o.value, !!on)} className={FOCUS} />
            <FieldLabel htmlFor={`nhan-${o.value}`} className="font-normal">
              {o.name}
            </FieldLabel>
          </Field>
        ))}
      </div>
    </fieldset>
  );
}

export function TopicLabelsPane<T extends FieldValues>({ control, groups = ALL_GROUPS, description }: { control: Control<T>; groups?: string[]; description: string }) {
  const { field } = useController({ control, name: "topicLabels" as Path<T> });
  const { data: options = [], isLoading } = useQuery({ queryKey: ["topic-labels"], queryFn: () => getTopicLabelOptionsAction() });
  const selected = (field.value ?? []) as string[];
  const of = (prefix: string) => options.filter((o) => o.value.startsWith(prefix));
  const toggle = (value: string, on: boolean) => field.onChange(on ? [...selected, value] : selected.filter((x) => x !== value));

  return (
    <Pane title="Nhãn gợi ý" description={description}>
      {options.length === 0 ? (
        <FieldDescription>{isLoading ? "Đang tải nhãn…" : "Chưa tải được danh sách nhãn."}</FieldDescription>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((prefix) =>
            prefix === TOPIC ? (
              <Field key={prefix}>
                <FieldLabel htmlFor="nhan-chu-de" className="font-normal">
                  Chủ đề
                </FieldLabel>
                <NativeSelect
                  id="nhan-chu-de"
                  value={selected.find((x) => x.startsWith(TOPIC)) ?? ""}
                  onChange={(e) => field.onChange([...selected.filter((x) => !x.startsWith(TOPIC)), ...(e.target.value ? [e.target.value] : [])])}
                >
                  <NativeSelectOption value="">Chưa chọn</NativeSelectOption>
                  {of(TOPIC).map((o) => (
                    <NativeSelectOption key={o.value} value={o.value}>
                      {o.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
            ) : (
              <Boxes key={prefix} legend={GROUPS[prefix as keyof typeof GROUPS]} options={of(prefix)} selected={selected} onToggle={toggle} />
            ),
          )}
        </div>
      )}
    </Pane>
  );
}
