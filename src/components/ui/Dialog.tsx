import * as DialogPrimitive from "@radix-ui/react-dialog";
import React from "react";

type DialogProps = {
  trigger: React.ReactNode;
  title: string;
  children: React.ReactNode;
};

export const Dialog: React.FC<DialogProps> = ({
  trigger,
  title,
  children,
}) => {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>
        {trigger}
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-black/40" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
          <DialogPrimitive.Title className="mb-4 text-lg font-semibold">
            {title}
          </DialogPrimitive.Title>

          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
