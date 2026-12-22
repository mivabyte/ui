import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "./button"
import { Calendar } from "./calendar"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { cn } from "@/lib/utils"

export interface DatePickerProps {
  className?: string
  date?: Date
  defaultDate?: Date
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  formatDate?: (date: Date) => string
  disabled?: boolean
  align?: "start" | "center" | "end"
}

export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      date: controlledDate,
      defaultDate,
      onDateChange,
      placeholder = "Pick a date",
      formatDate,
      disabled = false,
      className,
      align = "start",
    },
    ref
  ) {
    const [open, setOpen] = React.useState(false)
    const [uncontrolledDate, setUncontrolledDate] = React.useState<
      Date | undefined
    >(defaultDate)

    const date =
      controlledDate !== undefined ? controlledDate : uncontrolledDate

    const handleSelect = (selected: Date | undefined) => {
      if (controlledDate === undefined) {
        setUncontrolledDate(selected)
      }
      onDateChange?.(selected)
      setOpen(false)
    }

    const formattedDate = date
      ? formatDate
        ? formatDate(date)
        : date.toLocaleDateString()
      : null

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-[240px] justify-start text-left font-normal",
              !date && "text-muted-foreground",
              className
            )}
          >
            <CalendarIcon className="mr-2 size-4" />
            {formattedDate ? (
              <span>{formattedDate}</span>
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          data-slot="date-picker-content"
          className="w-auto p-0"
          align={align}
        >
          <Calendar mode="single" selected={date} onSelect={handleSelect} />
        </PopoverContent>
      </Popover>
    )
  }
)
DatePicker.displayName = "DatePicker"
