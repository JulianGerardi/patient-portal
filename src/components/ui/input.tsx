import * as React from 'react'
import { cn } from '@/lib/utils'

/* Input: el campo de texto base (shadcn). Ver Components / Forms and input / Input.

   Por qué así:
   - Es la base de ui/Field, que usan las pantallas de acceso (Login, Forgot
     password). Los formularios de la app usan los campos de
     patients/form.tsx (Components / Forms and input / Fields), con rótulo, ayuda y error
     incluidos. */

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-base shadow-sm transition-colors',
      'placeholder:text-muted-foreground',
      'focus:border-black focus:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none',
      'active:outline-none active:ring-0',
      'disabled:cursor-not-allowed disabled:opacity-40 md:text-sm',
      className,
    )}
    {...props}
  />
))
Input.displayName = 'Input'
