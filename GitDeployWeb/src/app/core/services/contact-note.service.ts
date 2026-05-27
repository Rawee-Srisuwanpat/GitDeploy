import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ContactNoteService {
    private contactNoteDetailData$ = new BehaviorSubject<any>(undefined);

    constructor(private apiservice: ApiService) {}

    get getcontactNoteDetailData$(): Observable<any> {return this.contactNoteDetailData$.asObservable()}
    set setcontactNoteDetailData$(data: any) {this.contactNoteDetailData$.next(data)}
}
