import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Holiday } from '../../../features/holiday-calendar/holiday.model';

@Component({
  selector: 'app-generic-calendar',
  imports: [CommonModule],
  templateUrl: './generic-calendar.component.html',
  styleUrl: './generic-calendar.component.css',
})
export class GenericCalendarComponent implements OnInit, OnChanges {
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['holidays']) {
      this.weeks = this.generateCalendar(this.currentYear, this.currentMonth);
      this.nextWeeks = this.generateCalendar(
        new Date(this.currentYear, this.currentMonth + 1).getFullYear(),
        new Date(this.currentYear, this.currentMonth + 1).getMonth()
      );
    }
  }
  ngOnInit(): void {
    const today = new Date();
    this.currentMonth = today.getMonth();
    this.currentYear = today.getFullYear();
    this.nextYear = new Date(
      today.setMonth(this.currentMonth + 1)
    ).getFullYear();
    //this.nextYear = this.currentMonth === 11 ? 0 : this.currentYear + 1;
    this.weeks = this.generateCalendar(this.currentYear, this.currentMonth);
    this.nextWeeks = this.generateCalendar(
      new Date(this.currentYear, this.currentMonth + 1).getFullYear(),
      new Date(this.currentYear, this.currentMonth + 1).getMonth()
    );
  }
  @Output() onDateSelection = new EventEmitter<Date>();
  currentYear!: number;
  nextYear!: number;
  currentMonth!: number;
  weeks: { day: number; date: Date }[][] = [];
  nextWeeks: { day: number; date: Date }[][] = [];
  @Input() holidays: Holiday[] = [];
  /** Month navigation */
  backPrevMonth(): void {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // Only go back if we’re not already at the current month/year
    if (
      this.currentYear > currentYear ||
      (this.currentYear === currentYear && this.currentMonth > currentMonth)
    ) {
      if (this.currentMonth === 0) {
        this.currentMonth = 11;
        this.currentYear--;
        this.nextYear--;
      } else {
        this.currentMonth--;
      }
      this.nextYear = new Date(today.setMonth(this.currentMonth)).getFullYear();
      this.weeks = this.generateCalendar(this.currentYear, this.currentMonth);
      this.nextWeeks = this.generateCalendar(
        new Date(this.currentYear, this.currentMonth + 1).getFullYear(),
        new Date(this.currentYear, this.currentMonth + 1).getMonth()
      );
    }
  }
  emitDate(date: Date) {
    this.onDateSelection.emit(date);
  }
  moveNextMonth(): void {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = new Date(
      today.setMonth(currentMonth + 12)
    ).getFullYear();

    // Only go forward if we are before the current month/year
    if (
      this.currentYear < currentYear ||
      (this.currentYear === currentYear && this.currentMonth < currentMonth)
    ) {
      if (this.currentMonth === 11) {
        this.currentMonth = 0;
        this.currentYear++;
        this.nextYear++;
      } else {
        this.currentMonth++;
      }
      this.nextYear = new Date(today.setMonth(this.currentMonth)).getFullYear();
      this.weeks = this.generateCalendar(this.currentYear, this.currentMonth);
      this.nextWeeks = this.generateCalendar(
        new Date(this.currentYear, this.currentMonth + 1).getFullYear(),
        new Date(this.currentYear, this.currentMonth + 1).getMonth()
      );
    }
  }
  generateCalendar(
    year: number,
    month: number
  ): { day: number; date: Date }[][] {
    let weeks: { day: number; date: Date }[][] = [];

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstWeekday = firstDay.getDay();
    const totalDays = lastDay.getDate();

    let currentWeek: { day: number; date: Date }[] = [];

    // Empty cells before month starts
    for (let i = 0; i < firstWeekday; i++) {
      currentWeek.push({ day: 0, date: new Date() });
    }

    // Fill calendar with days
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month, day);
      currentWeek.push({ day, date });

      if (currentWeek.length === 7 || day === totalDays) {
        while (currentWeek.length < 7)
          currentWeek.push({ day: 0, date: new Date() });
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    return weeks;
  }
  get monthName(): string {
    return new Date(this.currentYear, this.currentMonth).toLocaleString(
      'default',
      { month: 'long' }
    );
  }
  get nextMonthName(): string {
    return new Date(this.currentYear, this.currentMonth + 1).toLocaleString(
      'default',
      { month: 'long' }
    );
  }
  /** Check if a date is a holiday */
  isHoliday(date: Date): boolean {
    //const dateStr = date.toISOString().split('T')[0];
    return this.holidays.some((h) => {
      return (
        new Date(h.onDated).toISOString() === new Date(date).toISOString() ||
        (new Date(h.onDated).getDate() === new Date(date).getDate() &&
          new Date(h.onDated).getMonth() === new Date(date).getMonth() &&
          h.isRecurring === true)
      );
    });
  }
  isBackDate(date: Date | null): boolean {
    if (!date) return false;
    //const dateStr = date.toISOString().split('T')[0];
    return date <= new Date();
  }

  getHolidayName(date: Date): string | null {
    const found = this.holidays.find(
      (h) =>
        new Date(h.onDated).toISOString() === new Date(date).toISOString() ||
        (new Date(h.onDated).getDate() === new Date(date).getDate() &&
          new Date(h.onDated).getMonth() === new Date(date).getMonth() &&
          h.isRecurring === true)
    );
    return found?.name || null;
  }
}
