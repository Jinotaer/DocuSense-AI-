import { forwardRef } from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99]',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs',
        secondary:
          'bg-secondary text-secondary-foreground shadow-xs hover:bg-accent hover:text-accent-foreground',
        outline:
          'border border-border bg-card text-foreground shadow-xs hover:bg-secondary/80',
        ghost:
          'text-muted-foreground hover:bg-secondary hover:text-foreground',
        destructive:
          'bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90',
        softDestructive:
          'bg-rose-50 text-rose-700 border border-rose-200/80 shadow-xs hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900',
      },
      size: {
        default: 'h-10 px-4 py-2 rounded-full',
        sm: 'h-8 px-3.5 text-xs rounded-full',
        lg: 'h-11 px-6 text-sm rounded-full',
        rect: 'h-10 px-4 py-2 rounded-xl',
        icon: 'h-10 w-10 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = forwardRef(({ className, variant, size, type = 'button', ...props }, ref) => (
  <button
    ref={ref}
    type={type}
    className={cn(buttonVariants({ variant, size, className }))}
    {...props}
  />
))
Button.displayName = 'Button'

export { Button, buttonVariants }
