import { cn } from "@core/lib/cn";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";

export const Popover = PopoverPrimitive.Root;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;
export const PopoverTrigger = PopoverPrimitive.Trigger;

const DEFAULT_COLLISION_PADDING = {
  top: 84,
  right: 12,
  bottom: 12,
  left: 12,
} as const;

export const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(
  (
    {
      className,
      align = "start",
      side = "bottom",
      sideOffset = 6,
      collisionPadding = DEFAULT_COLLISION_PADDING,
      ...props
    },
    ref,
  ) => {
    return (
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          ref={ref}
          align={align}
          side={side}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          avoidCollisions
          className={cn(
            "z-50 max-h-[min(var(--radix-popover-content-available-height),30rem)] w-80 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-[var(--radius-container)] border border-border bg-popover p-4 text-popover-foreground shadow-[var(--shadow-overlay)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Portal>
    );
  },
);
PopoverContent.displayName = PopoverPrimitive.Content.displayName;
