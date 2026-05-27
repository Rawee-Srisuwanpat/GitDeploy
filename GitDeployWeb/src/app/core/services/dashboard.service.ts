import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, delay, map, tap } from 'rxjs/operators';

import { of, EMPTY, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

import { GetDashboardSummaryReqModel } from '../model/GetDashboardSummaryReqModel';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {

   

    constructor(private http: HttpClient) {
    }

    GetDashboardSummary(req: GetDashboardSummaryReqModel) {
        const body = req

        return this.http.post<any>(`${environment.apiEndpoint}/Dashboard/GetDashboardSummary`, body) 
            .pipe(
                tap(res => {
                    console.log('fetched GetDashboardSummary Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )
    }


   


}
