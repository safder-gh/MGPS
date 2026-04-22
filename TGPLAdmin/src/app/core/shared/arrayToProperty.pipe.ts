import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'arrayToProperty' })
export class ArrayToPropertyPipe implements PipeTransform {
  transform(value: any[], prop: string = 'name'): string {
    if (Array.isArray(value)) {
      return value
        .map((x: any) => x?.[prop])
        .filter((v) => v != null)
        .join(', ');
    }
    return '';
  }
}
