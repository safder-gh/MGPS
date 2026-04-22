import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Holiday } from './holiday.model';
import { GenericCalendarComponent } from '../../core/shared/generic-calendar/generic-calendar.component';



@Component({
  selector: 'app-holiday-calendar',
  templateUrl: './holiday-calendar.component.html',
  styleUrl :'./holiday-calendar.component.css',
  imports:[NgClass,NgFor,NgIf,CommonModule,ReactiveFormsModule,GenericCalendarComponent]
})
export class HolidayCalendarComponent implements OnInit {
  holidayForm!: FormGroup;
  holidays: Holiday[] = [];

  
 
  daysInMonth: number[] = [];
 

  editMode = false;
  currentId: number | null = null;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
   

    this.holidayForm = this.fb.group({
      date: ['', Validators.required],
      name: ['', Validators.required],
      description: ['']
    });

    //this.generateCalendar();
  }

  /** Generate days grid for the current month */
  




  /** Add / Update */
  save(): void {
    if (this.holidayForm.invalid) return;

    const formValue = this.holidayForm.value;
    if (this.editMode && this.currentId != null) {
      const index = this.holidays.findIndex(h => h.id === this.currentId);
      this.holidays[index] = { id: this.currentId, ...formValue };
      this.editMode = false;
      this.currentId = null;
    } else {
      const newId = this.holidays.length ? Math.max(...this.holidays.map(h => h.id || 0)) + 1 : 1;
      this.holidays.push({ id: newId, ...formValue });
    }

    this.holidayForm.reset();
    //this.generateCalendar();
  }

  edit(holiday: Holiday): void {
    this.holidayForm.patchValue(holiday);
    this.editMode = true;
    this.currentId = holiday.id ?? null;
  }

  delete(id: number | undefined): void {
    if (!id) return;
    this.holidays = this.holidays.filter(h => h.id !== id);
    //this.generateCalendar();
  }



  
}
