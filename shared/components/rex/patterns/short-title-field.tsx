"use client";

import { type Control, type FieldValues, type Path, useController, useWatch } from "react-hook-form";

import { CharCounter } from "@/shared/components/rex/patterns/char-counter";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/components/rex/ui/field";
import { Input } from "@/shared/components/rex/ui/input";
import { SHORT_TITLE_MAX } from "@/shared/lib/short-title";

export function ShortTitleField<T extends FieldValues>({ control, shorten }: { control: Control<T>; shorten?: (title: string) => string }) {
  const { field, fieldState } = useController({ control, name: "shortTitle" as Path<T> });
  const title = String(useWatch({ control, name: "title" as Path<T> }) ?? "");
  const value = String(field.value ?? "");
  return (
    <Field data-invalid={fieldState.invalid || undefined}>
      <div className="flex items-baseline justify-between gap-2">
        <FieldLabel htmlFor="ten-ngan" className="font-normal text-muted-foreground">
          Tên ngắn (không bắt buộc)
        </FieldLabel>
        <CharCounter text={value.trim()} max={SHORT_TITLE_MAX} />
      </div>
      <Input
        id="ten-ngan"
        {...field}
        value={value}
        placeholder={shorten ? shorten(title) : title}
        aria-invalid={fieldState.invalid || undefined}
        className="focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus"
      />
      {fieldState.error ? <FieldError>{fieldState.error.message}</FieldError> : <FieldDescription>Hiện ở sidebar. Bỏ trống thì {shorten ? "web tự rút gọn" : "dùng tiêu đề"}.</FieldDescription>}
    </Field>
  );
}
