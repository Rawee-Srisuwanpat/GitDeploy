import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fileName',
  pure: true // default อยู่แล้ว
})
export class FileNamePipe implements PipeTransform {

  transform(value: string): string {
    if (!value) return '';

    return value.split(/[\\/]/).pop() ?? '';
  }

}