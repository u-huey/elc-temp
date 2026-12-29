"use client";

import Image from "next/image";
import { useState } from "react";

import {
  OPEN_KEYS,
  selectedCount,
  type FilterDraft,
  type FilterOption,
  type FilterRange,
  type FilterSection,
  type Range,
} from "@/modules/catalog/application/productFilter";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/shared/components/rex/ui/accordion";
import { Badge } from "@/shared/components/rex/ui/badge";
import { Checkbox } from "@/shared/components/rex/ui/checkbox";
import { FieldLegend, FieldSet } from "@/shared/components/rex/ui/field";
import { Label } from "@/shared/components/rex/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/rex/ui/toggle-group";

function Count({ value }: { value: number }) {
  return (
    <span className="font-normal text-muted-foreground tabular-nums">
      {value}
      <span className="sr-only"> sản phẩm</span>
    </span>
  );
}

function CheckList({ options, selected, onChange }: {
  options: FilterOption[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <ul className="flex flex-col">
      {options.map((option) => (
        <li key={option.value}>
          <Label className="min-h-11 cursor-pointer gap-3 font-normal">
            <Checkbox
              checked={selected.includes(option.value)}
              onCheckedChange={(checked) =>
                onChange(checked ? [...selected, option.value] : selected.filter((value) => value !== option.value))
              }
            />
            {option.logoUrl && <Image src={option.logoUrl} alt="" width={20} height={20} className="size-5 object-contain" />}
            <span className="min-w-0 flex-1">{option.label}</span>
            <Count value={option.count} />
          </Label>
        </li>
      ))}
    </ul>
  );
}

function RangeToggles({ ranges, selected, onChange }: {
  ranges: FilterRange[];
  selected: Range;
  onChange: (range: Range) => void;
}) {
  const id = (range: FilterRange) => `${range.min}-${range.max}`;
  const active = ranges.find((range) => Number(selected[0]) === range.min && Number(selected[1]) === range.max);
  return (
    <ToggleGroup
      variant="outline"
      className="w-full flex-wrap"
      value={active ? [id(active)] : []}
      onValueChange={(values) => {
        const next = ranges.find((range) => id(range) === values[0]);
        onChange(next ? [String(next.min), String(next.max)] : ["", ""]);
      }}
    >
      {ranges.map((range) => (
        <ToggleGroupItem
          key={id(range)}
          value={id(range)}
          size="lg"
          className="min-h-11 gap-2 font-normal aria-pressed:border-primary aria-pressed:bg-primary/10"
        >
          {range.label}
          <Count value={range.count} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function SectionControl({ section, draft, onChange }: {
  section: FilterSection;
  draft: FilterDraft;
  onChange: (draft: FilterDraft) => void;
}) {
  switch (section.kind) {
    case "brand":
      return <CheckList options={section.options} selected={draft.brandIds} onChange={(brandIds) => onChange({ ...draft, brandIds })} />;
    case "tokens":
      return (
        <CheckList
          options={section.options}
          selected={draft.tokens[section.code] ?? []}
          onChange={(values) => onChange({ ...draft, tokens: { ...draft.tokens, [section.code]: values } })}
        />
      );
    case "price":
      return <RangeToggles ranges={section.ranges} selected={draft.price} onChange={(price) => onChange({ ...draft, price })} />;
    case "range":
      return (
        <RangeToggles
          ranges={section.ranges}
          selected={draft.ranges[section.code] ?? ["", ""]}
          onChange={(range) => onChange({ ...draft, ranges: { ...draft.ranges, [section.code]: range } })}
        />
      );
  }
}

export function ProductFilterSections({ sections, draft, onChange }: {
  sections: FilterSection[];
  draft: FilterDraft;
  onChange: (draft: FilterDraft) => void;
}) {
  const [initiallyOpen] = useState(() =>
    sections
      .filter((section) => OPEN_KEYS.includes(section.key) || selectedCount(section, draft) > 0)
      .map((section) => section.key),
  );

  return (
    <Accordion multiple defaultValue={initiallyOpen}>
      {sections.map((section) => {
        const count = selectedCount(section, draft);
        return (
          <AccordionItem key={section.key} value={section.key}>
            <AccordionTrigger className="min-h-12 items-center gap-2 font-medium hover:no-underline">
              <span className="min-w-0">{section.title}</span>
              {count > 0 && (
                <Badge>
                  {count}
                  <span className="sr-only"> đã chọn</span>
                </Badge>
              )}
            </AccordionTrigger>
            <AccordionContent>
              <FieldSet className="p-1">
                <FieldLegend className="sr-only">{section.title}</FieldLegend>
                <SectionControl section={section} draft={draft} onChange={onChange} />
              </FieldSet>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
