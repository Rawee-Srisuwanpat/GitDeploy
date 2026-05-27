import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'dateformat'
})
export class DateformatPipe implements PipeTransform {
  transform(date: any): any {
    const splitData = date?.split('/');
    return new Date(splitData?.[2], splitData?.[1], splitData?.[0]).getTime()

    // return items.filter( it => {
    //   return it.applicationid.toLowerCase().includes(searchText) || it.NM.toLowerCase().includes(searchText);
    // });
   }
}