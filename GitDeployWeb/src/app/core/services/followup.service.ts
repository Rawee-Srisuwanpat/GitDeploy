import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, delay, map, tap } from 'rxjs/operators';

import { of, EMPTY, Observable } from 'rxjs';
import { GetDropDownListMasterReqModel } from '../model/getDropDownListMasterReqModel';
import { environment } from 'src/environments/environment';
import { FollowUpReqModel } from '../model/FollowUpReqModel';
import { ContactNoteCentralizationModel } from '../model/contactNoteCentralization';
import { ContactNoteCentralizationLoginModel, Login } from '../model/ContactNoteCentralizationLoginModel';

@Injectable({
    providedIn: 'root'
})
export class FollowUpService {

    username: string = 'hirun_s'
    password: string = 'Summit2027'
    authen_type: string = 'System'

    constructor(private http: HttpClient) {
    }

    getDropDownListMaster(req: GetDropDownListMasterReqModel) {
        const body = req
        return this.http.post<any>(`${environment.apiEndpoint}/FollowUp/GetDropDownListMaster`, body)
            .pipe(
                tap(res => {
                    console.log('fetched GetDropDownListMaster Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )
    }


    saveFollowUp(req: FollowUpReqModel) {
        const body = req
        return this.http.post<any>(`${environment.apiEndpoint}/FollowUp/SaveFollowUp`, body)
            .pipe(
                tap(res => {
                    console.log('fetched SaveFollowUp Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )

    }



    getTransaction_id() {
        var d = new Date()

        let month = '' + (d.getMonth() + 1)
        let day = '' + d.getDate()
        let hours = '' + d.getHours()
        let minutes = '' + d.getMinutes()

        if (month.length < 2)
            month = '0' + month

        if (day.length < 2)
            day = '0' + day;

        if (hours.length < 2)
            hours = '0' + hours;

        if (minutes.length < 2)
            minutes = '0' + minutes;




        let transaction_id = d.getFullYear().toString() + month + day
            + hours + minutes + d.getMilliseconds().toString()
        return transaction_id

    }

    ConvertDateFormat(date: string) {
        let time = ' ' + new Date().toISOString().split('T')[1]
        //time = time.split('.')[0]
        time = ' 00:00:00'
        return (date != '' && date != undefined) ? date.split("/").reverse().join("-") + time : date

    }


    loginContactNoteCentralization(req: ContactNoteCentralizationLoginModel) {

        const login: Login = {
            username: this.username,
            password: this.password,
            authen_type: this.authen_type
        }

        req.data = login

        const body = req
        return this.http.post<any>(`${environment.contactNoteCentralizationEndpoint}/Authentication/Login`, body)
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

    callContactNoteCentralizationFollowUp(req: ContactNoteCentralizationModel) {
        const body = req
        return this.http.post<any>(`${environment.contactNoteCentralizationEndpoint}/FollowUp/Add`, body)
            .pipe(
                tap(res => {
                    console.log('fetched callContactNoteCentralizationFollowUp Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )
    }








}
