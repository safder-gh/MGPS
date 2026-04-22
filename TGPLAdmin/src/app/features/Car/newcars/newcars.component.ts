import { Component } from '@angular/core';
import { CarsListComponent } from '../Cars-list/Cars-list.component';
import { CarStatus } from '../car-status.enum';
import { EngineType } from '../car-enginetype.enum';

@Component({
  selector: 'app-newcars',
  imports: [CarsListComponent],
  templateUrl: './newcars.component.html',
  styleUrl: './newcars.component.css',
})
export class NewcarsComponent {
  getStatus(): CarStatus {
    return CarStatus.New;
  }
  getEngineType(): EngineType {
    return EngineType.Car;
  }
}
