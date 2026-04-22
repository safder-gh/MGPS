import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MapCommandService {
  private invalidateSubject = new Subject<void>();

  invalidateMap() {
    this.invalidateSubject.next();
  }

  onInvalidate() {
    return this.invalidateSubject.asObservable();
  }
}
