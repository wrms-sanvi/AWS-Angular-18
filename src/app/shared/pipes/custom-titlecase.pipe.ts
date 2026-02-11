import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'customTitlecase' })
export class CustomTitlecasePipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    return value
      .split('-')
      .map(part =>
        part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
      )
      .join('-');
  }
}