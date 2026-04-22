// working-hours-form.component.ts
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { WorkingHour } from './working-hour.model';
import { TimeSlot } from './TimeSlot.model';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-working-hours-form',
  templateUrl: './working-hours-form.component.html',
  imports: [ReactiveFormsModule, NgIf, NgFor],
})
export class WorkingHoursFormComponent implements OnInit {
  @Input() workingHours: WorkingHour[] = [];
  @Output() save = new EventEmitter<WorkingHour[]>();

  form!: FormGroup;

  readonly days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      hours: this.fb.array(
        this.days.map((day) => {
          const wh = this.workingHours.find((w) => w.dayOfWeek === day);
          return this.fb.group({
            dayOfWeek: [day],
            closed: [wh?.closed ?? false],
            timeSlots: this.fb.array(
              (wh?.timeSlots?.length
                ? wh.timeSlots
                : [{ start: '09:00', end: '17:00' }]
              ).map((ts) => this.createTimeSlot(ts))
            ),
          });
        })
      ),
    });
  }

  get hoursArray(): FormArray {
    return this.form.get('hours') as FormArray;
  }

  timeSlotsArray(i: number): FormArray {
    return this.hoursArray.at(i).get('timeSlots') as FormArray;
  }

  createTimeSlot(slot?: TimeSlot): FormGroup {
    return this.fb.group({
      start: [slot?.start || '09:00'],
      end: [slot?.end || '17:00'],
    });
  }

  addTimeSlot(i: number): void {
    this.timeSlotsArray(i).push(this.createTimeSlot());
  }

  removeTimeSlot(i: number, j: number): void {
    this.timeSlotsArray(i).removeAt(j);
  }

  onSave(): void {
    this.save.emit(this.form.value.hours);
  }
}
