import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { HttpParams } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class CollectionsService {

    constructor(private apiservice: ApiService) {}

    getsyncDataFile(param) {
        let httpParam = new HttpParams();
        Object.keys(param).forEach(key => {
          httpParam = httpParam.set(key, param[key])
        })
        return this.apiservice.get(`/AccountDetail/SyncDataFile`, httpParam).pipe(
            map((data: any) => {
                return data;
            })
        );
    }

    getCollections(param) {
        let httpParam = new HttpParams();
        Object.keys(param).forEach(key => {
          httpParam = httpParam.set(key, param[key])
        })

        let IsLoginViaWeb =sessionStorage.getItem('IsLoginViaWeb')

        if (IsLoginViaWeb == '1'){
            return this.apiservice.get(`/AccountDetail/GetCollectionsNew`, httpParam).pipe(
                map((data: any) => {
                    return data;
                })
            );

        }

        return this.apiservice.get(`/AccountDetail/GetCollections`, httpParam).pipe(
            map((data: any) => {
                return data;
            })
        );
    }

    searchCollections(param) {
        let httpParam = new HttpParams();
        Object.keys(param).forEach(key => {
          httpParam = httpParam.set(key, param[key])
        })

        let IsLoginViaWeb =sessionStorage.getItem('IsLoginViaWeb')

        if (IsLoginViaWeb == '1'){
            return this.apiservice.get(`/AccountDetail/SearchCollectionsNew`, httpParam).pipe(
                map((data: any) => {
                    return data;
                })
            );
        }
        return this.apiservice.get(`/AccountDetail/SearchCollections`, httpParam).pipe(
            map((data: any) => {
                return data;
            })
        );

    }
}
