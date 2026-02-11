import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'custTitlecase' })
export class CustTitlecasePipe implements PipeTransform {
  transform(value: string | any): string {
    if (!value) return '';
    // Replace underscores with spaces and split
    return value
      .replace(/_/g, ' ') // Replace underscores with spaces
      .split('-')
      .map((part: any) =>
        part
          .split(' ')
          .map(
            (word: any) =>
              word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
          )
          .join(' '),
      )
      .join('-');
  }
}
