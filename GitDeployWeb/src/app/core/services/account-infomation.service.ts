import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, map, finalize } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
    providedIn: 'root'
})
export class AccountinformationService {
    private accountInfoData$ = new BehaviorSubject<any>(undefined);
    //public loaddataFile$ = new BehaviorSubject<any>(false);
    private menuAction$ = new BehaviorSubject<any>(false);
    public sideNavAction$ = new BehaviorSubject<any>(undefined);

    constructor(private apiservice: ApiService) {}

    setAccountInfoData(data) {
        this.accountInfoData$.next(data);
    }

    getAccountInfoData(): Observable<any> {
        return this.accountInfoData$.asObservable();
    }

    setDataSync(data) {
        this.menuAction$.next(data);
    }

    getDataSync(): Observable<any> {
        return this.menuAction$.asObservable()
        .pipe(finalize(() => {
            this.menuAction$ = new BehaviorSubject<any>(false)
        }));
    }

    getAccoutDetailData(param) {
        let httpParam = new HttpParams();
        Object.keys(param).forEach(key => {
          httpParam = httpParam.set(key, param[key])
        })

        let IsLoginViaWeb =sessionStorage.getItem('IsLoginViaWeb')

        if (IsLoginViaWeb == '1'){
            return this.apiservice.get(`/AccountDetail/GetAccountDetailDataNew`, httpParam).pipe(
                map((data: any) => {
                    return data;
                })
            );
        }
        return this.apiservice.get(`/AccountDetail/GetAccountDetailData`, httpParam).pipe(
            map((data: any) => {
                return data;
            })
        );
    }

    saveAccountDetailData(param) {
        const formData: FormData = new FormData();
        const fileToUpload = param.inputFile as Array<File>;

        formData.append('contract_no', param.contract_no);
        formData.append('user_name', param.user_name);
        formData.append('action', param.action);
        formData.append('result', param.result);
        formData.append('contact_number', param.contact_number);
        formData.append('remark', param.remark);
        Object.keys(param.address).forEach(key => {
            formData.append(key, param.address[key]);
        })
        fileToUpload.map(file => {
            formData.append('inputFile', file, file.name);
        })
        return this.apiservice.postFile(`/AccountDetail/saveAccountDetailData`, formData).pipe(
            map((data: any) => {
                return data;
            })
        );
    }

    getCoordinates(latlong) {
        return this.apiservice.get(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latlong.split(',')[0]}&lon=${latlong.split(',')[1]}`, null ,false).pipe(
            map((data: any) => {
                return data;
            })
        );
    }

    getAddressGoogle(latlong) {
        return this.apiservice.get(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latlong}&sensor=true&key=AIzaSyCweuP7YbDMrUPuBT5mIOMjvFUfQhR6R7g`, null ,false).pipe(
            map((data: any) => {
                return data;
            })
        );
    }
}
