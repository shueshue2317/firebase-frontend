"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface IconInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactElement;
  label: string;
  unit?: string;
}

export function IconInput({
  icon,
  label,
  id,
  unit,
  className,
  ...props
}: IconInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-foreground">
        {icon && React.cloneElement(icon, {
          className: cn("text-accent", icon.props.className),
        })}
        <span>{label}</span>
      </Label>
      <div className="relative flex items-center">
        <Input
          id={id}
          className={cn(unit ? "pr-12" : "", className)}
          type="number"
          min="0"
          step="any"
          {...props}
        />
        {unit && (
          <span className="absolute right-3 text-sm text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
