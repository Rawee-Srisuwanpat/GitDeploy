import { Injectable } from '@angular/core';
import { BehaviorSubject, debounceTime } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SpinnerService {
  visibility = new BehaviorSubject<any>(false);

  constructor() {}

  // show() {
  //   this.visibility.next(true);
  // }

  // hide() {
  //   this.visibility.next(false);
  // }
}
