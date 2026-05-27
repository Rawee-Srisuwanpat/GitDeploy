import { Injectable } from '@angular/core';
import { map, retry, switchMap } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Subject, from, of } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class MasterDataService {
    //private transaction = new Subject<any>();
    constructor(private apiservice: ApiService) {}

    getMasterData() {
        return this.apiservice.get(`/MasterData/getDropdownMaster`).pipe(
            map((data: any) => {
                return data;
            })
        );
        // const subject = new Subject();
        // subject.next(null)
        // subject.pipe(
        //     switchMap(() => {
        //         return this.apiservice.get(`/MasterData/getDropdownMaster`)
        //     })
        // )
        // .pipe(
        //     map((data: any) => {
        //         return data;
        //     })
        // )
        // this.transaction.next(`/MasterData/getDropdownMaster`);
        // return this.transaction
        // .pipe(
        //     switchMap((url) => {
        //         return this.apiservice.get(url)
        //     })
        // )
        
        // this.apiservice.get(`/MasterData/getDropdownMaster`).pipe(
        //     map((data: any) => {
        //         return data;
        //     })
        // );
    }
}
