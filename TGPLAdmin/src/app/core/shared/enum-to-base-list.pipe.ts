// enum-to-base-list.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';
import { Base } from './base.model';

@Pipe({
  name: 'enumToBaseList',
  standalone: true,
})
export class EnumToBaseListPipe implements PipeTransform {
  transform<T extends object, U extends Base = Base>(
    enumObj: T,
    ctor?: new (id: string | number, name: string) => U
  ): U[] {
    // filter out numeric reverse mappings for numeric enums
    return Object.entries(enumObj)
      .filter(([key, value]) => isNaN(Number(key)))
      .map(([key, value]) =>
        ctor ? new ctor(value as string, key) : ({ id: value, name: key } as U)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }
}
