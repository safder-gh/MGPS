import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  HostListener,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { SettingsService } from '../../services/settings.service';
import { ICustomSettings } from '../../models/CustomSettings';
export enum DayOfWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6,
}

export interface TimeRange {
  start: string; // "09:00"
  end: string; // "13:00"
}

export type DayRanges = {
  [day: number]: TimeRange[];
};

@Component({
  selector: 'app-working-hours',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './working-hours.component.html',
  styleUrls: ['./working-hours.component.css'],
})
export class WorkingHoursComponent implements OnInit, OnChanges {
  constructor(private settings: SettingsService) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['preload']) {
      this.applyPreload();
      this.emitRanges();
    }
  }
  // Configurable inputs
  private customSetting!: ICustomSettings;
  slotIntervalMinutes = 30; // 15 | 30 | 60
  startTime = '06:00';
  endTime = '22:00';

  // Preload: example [{ day: 'Mon', start: '09:00', end: '13:00' }, ... ]
  @Input() preload: { day: DayOfWeek; start: string; end: string }[] = [];

  // Optional disabled times array e.g. [{ day:'Mon', start:'12:00', end:'13:00'}]
  @Input() disabled: { day: DayOfWeek; start: string; end: string }[] = [];

  @Output() rangesChange = new EventEmitter<DayRanges>();
  DayOfWeek = DayOfWeek;
  days: DayOfWeek[] = [
    DayOfWeek.Sunday,
    DayOfWeek.Monday,
    DayOfWeek.Tuesday,
    DayOfWeek.Wednesday,
    DayOfWeek.Thursday,
    DayOfWeek.Friday,
    DayOfWeek.Saturday,
  ];

  // slots is an array of timestamps like "06:00","06:30",...
  slots: string[] = [];

  // selectedSlots[day] = Set of slot strings that are selected
  selectedSlots: Record<DayOfWeek, Set<string>> = {} as Record<
    DayOfWeek,
    Set<string>
  >;

  // disabledSlots[day] = Set of slot strings not selectable
  disabledSlots: Record<DayOfWeek, Set<string>> = {} as Record<
    DayOfWeek,
    Set<string>
  >;

  // mouse selection state
  private isMouseDown = false;
  private isSelecting = true; // true = adding, false = removing while dragging

  async ngOnInit(): Promise<void> {
    this.customSetting = await this.settings.getSettings();
    this.startTime = this.customSetting.workingHourStartTime;
    this.endTime = this.customSetting.workingHourEndTime;
    this.slotIntervalMinutes = this.customSetting.slotsDuration;
    this.generateSlots();
    this.initDaySets();
    this.applyDisabled();
    this.applyPreload();
    this.emitRanges();
  }

  // generate time slots between startTime and endTime
  private generateSlots() {
    this.slots = [];
    const [sH, sM] = this.startTime.split(':').map(Number);
    const [eH, eM] = this.endTime.split(':').map(Number);

    const start = new Date(1970, 0, 1, sH, sM, 0);
    const end = new Date(1970, 0, 1, eH, eM, 0);

    const step = this.slotIntervalMinutes;

    const cur = new Date(start);
    while (cur < end) {
      const hh = String(cur.getHours()).padStart(2, '0');
      const mm = String(cur.getMinutes()).padStart(2, '0');
      this.slots.push(`${hh}:${mm}`);
      cur.setMinutes(cur.getMinutes() + step);
    }
  }

  private initDaySets() {
    for (const d of this.days) {
      this.selectedSlots[d] = new Set<string>();
      this.disabledSlots[d] = new Set<string>();
    }
  }

  private applyDisabled() {
    if (!this.disabled || !this.disabled.length) return;
    for (const def of this.disabled) {
      const day = def.day;
      let cur = this.parseTime(def.start);
      const end = this.parseTime(def.end);
      while (cur < end) {
        this.disabledSlots[day].add(this.formatTime(cur));
        cur.setMinutes(cur.getMinutes() + this.slotIntervalMinutes);
      }
    }
  }

  private applyPreload() {
    if (!this.preload || !this.preload.length) return;
    for (const p of this.preload) {
      const day = p.day;
      if (!this.selectedSlots[day]) this.selectedSlots[day] = new Set<string>();
      let cur = this.parseTime(p.start);
      const end = this.parseTime(p.end);
      while (cur < end) {
        const slot = this.formatTime(cur);
        // only add if slot exists in the grid and not disabled
        if (
          this.slots.indexOf(slot) !== -1 &&
          !this.disabledSlots[day].has(slot)
        ) {
          this.selectedSlots[day].add(slot);
        }
        cur.setMinutes(cur.getMinutes() + this.slotIntervalMinutes);
      }
    }
  }

  // Helpers to parse/format time
  private parseTime(t: string): Date {
    const [h, m] = t.split(':').map(Number);
    return new Date(1970, 0, 1, h, m, 0);
  }
  private formatTime(d: Date) {
    return `${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  }

  // UI interactions
  onSlotMouseDown(day: DayOfWeek, slot: string, $event: MouseEvent) {
    if (this.disabledSlots[day].has(slot)) return;
    this.isMouseDown = true;
    // determine if we are selecting or deselecting based on current value
    this.isSelecting = !this.selectedSlots[day].has(slot);
    this.toggleSlot(day, slot, this.isSelecting);
    // prevent text selection
    $event.preventDefault();
  }

  onSlotMouseEnter(day: DayOfWeek, slot: string) {
    if (!this.isMouseDown) return;
    if (this.disabledSlots[day].has(slot)) return;
    this.toggleSlot(day, slot, this.isSelecting);
  }

  @HostListener('document:mouseup')
  onDocumentMouseUp() {
    if (this.isMouseDown) {
      this.isMouseDown = false;
      this.emitRanges();
    }
  }

  private toggleSlot(day: DayOfWeek, slot: string, add: boolean) {
    if (add) this.selectedSlots[day].add(slot);
    else this.selectedSlots[day].delete(slot);
  }

  clearDay(day: DayOfWeek) {
    this.selectedSlots[day].clear();
    this.emitRanges();
  }

  selectAllDay(day: DayOfWeek) {
    for (const s of this.slots) {
      if (!this.disabledSlots[day].has(s)) this.selectedSlots[day].add(s);
    }
    this.emitRanges();
  }

  // Convert selectedSlots into ranges per day and emit
  private buildRangesForDay(day: DayOfWeek): TimeRange[] {
    const arr = Array.from(this.selectedSlots[day]).sort();
    if (!arr.length) return [];

    const ranges: TimeRange[] = [];
    let rangeStart = arr[0];
    let prev = arr[0];

    for (let i = 1; i < arr.length; i++) {
      const cur = arr[i];
      const prevDate = this.parseTime(prev);
      const curDate = this.parseTime(cur);
      const diff = (curDate.getTime() - prevDate.getTime()) / 60000;

      if (diff > this.slotIntervalMinutes + 1) {
        // gap larger than one slot -> end range
        ranges.push({
          start: rangeStart,
          end: this.addMinutes(prev, this.slotIntervalMinutes),
        });
        rangeStart = cur;
      }
      prev = cur;
    }

    // final
    ranges.push({
      start: rangeStart,
      end: this.addMinutes(prev, this.slotIntervalMinutes),
    });

    return ranges;
  }

  private addMinutes(slot: string, min: number): string {
    const d = this.parseTime(slot);
    d.setMinutes(d.getMinutes() + min);
    return this.formatTime(d);
  }

  // Emit grouped result
  private emitRanges() {
    const output: DayRanges = {};
    for (const d of this.days) {
      output[d] = this.buildRangesForDay(d);
    }
    this.rangesChange.emit(output);
  }

  // Public method to get current ranges synchronously
  public getRanges(): { [day: number]: TimeRange[] } {
    const output: { [day: number]: TimeRange[] } = {};

    for (const d of this.days) {
      output[d] = this.buildRangesForDay(d);
    }

    return output;
  }
  onClearDays() {
    this.days.forEach((d) => this.clearDay(d));
    this.emitRanges();
  }
  onSelectDays() {
    this.days.forEach((d) => this.clearDay(d));
    this.emitRanges();
  }
  // getRangesForDay(day: DayOfWeek) {
  //   return this.getRanges().filter((r) => r.day === day);
  // }
}
