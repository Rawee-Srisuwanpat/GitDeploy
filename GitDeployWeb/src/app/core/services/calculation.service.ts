import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { getCalculatorSIISReqModel } from "../model/getCalculatorSIISReqModel";
import { environment } from "src/environments/environment";

import { catchError, delay, map, tap } from 'rxjs/operators';

import { of, EMPTY, Observable } from 'rxjs';



@Injectable({
    providedIn: 'root'
})

export class CalculationService {
    constructor(private http: HttpClient) { }

    getCalculatorSIIS(req: getCalculatorSIISReqModel) {
        const body = req
        //return this.http.post<any>(`${environment.summitApiEndpoint}/CollectionApi/GetCalculatorSIIS`, body)
        return this.http.post<any>(`${environment.summitApiEndpoint}/GetCalculatorSIIS`, body)
            .pipe(
                tap(res => {
                    console.log('fetched loginContactNoteCentralization Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )

    }

}