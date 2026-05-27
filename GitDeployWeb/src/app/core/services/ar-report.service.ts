import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, of, tap } from "rxjs";
import { environment } from "src/environments/environment";
import { ArReportReqModel } from "../model/ArReportReqModel";


@Injectable({
    providedIn: 'root'
})
export class ArReportService {
    constructor(private http: HttpClient) {
    }


    GetArReportDoc(req: ArReportReqModel) {

        const url = `${environment.reportApiEndpoint}/Reports/getARCard_Report?contractNo=${req.contract_no}&isShow=True&PrintBy=${req.user_name}`;

        return this.http.get(url, {
            responseType: 'blob'
        })
            .pipe(
                tap(res => {
                    console.log('fetched GetArReportDoc Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )
    }

     GetContractNoteReportDoc(req: ArReportReqModel) {

        //req.contract_no = '0501600195111'

        const url = `${environment.reportApiEndpoint}/Reports/getContactnote_Report?contractNo=${req.contract_no}&PrintBy=${req.user_name}`;

        return this.http.get(url, {
            responseType: 'blob'
        })
            .pipe(
                tap(res => {
                    console.log('fetched GetContractNoteReportDoc Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )
    }

}