import { Component } from '@angular/core';
import { CarsListComponent } from '../Cars-list/Cars-list.component';
import { CarStatus } from '../car-status.enum';
import { EngineType } from '../car-enginetype.enum';

@Component({
  selector: 'app-oldcars',
  imports: [CarsListComponent],
  templateUrl: './oldcars.component.html',
  styleUrl: './oldcars.component.css',
})
export class OldcarsComponent {
  getStatus(): CarStatus {
    return CarStatus.Used;
  }
  getEngineType(): EngineType {
    return EngineType.Car;
  }
}
