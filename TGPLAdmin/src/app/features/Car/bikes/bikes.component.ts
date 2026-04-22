import { Component } from '@angular/core';
import { CarsListComponent } from '../Cars-list/Cars-list.component';
import { CarStatus } from '../car-status.enum';
import { EngineType } from '../car-enginetype.enum';

@Component({
  selector: 'app-bikes',
  imports: [CarsListComponent],
  templateUrl: './bikes.component.html',
  styleUrl: './bikes.component.css',
})
export class BikesComponent {
  getStatus(): CarStatus {
    return CarStatus.New;
  }
  getEngineType(): EngineType {
    return EngineType.Bike;
  }
}
