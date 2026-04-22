import { TimeSlot } from './TimeSlot.model';

export interface WorkingHour {
  dayOfWeek: string; // e.g. "Monday"
  closed?: boolean; // if true, ignore slots
  timeSlots: TimeSlot[]; // one or more time slots
}
