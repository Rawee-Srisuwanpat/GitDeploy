import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, delay, map, tap } from 'rxjs/operators';

import { of, EMPTY, Observable } from 'rxjs';
import { GetDropDownListMasterReqModel } from '../model/getDropDownListMasterReqModel';
import { environment } from 'src/environments/environment';
import { FollowUpReqModel } from '../model/FollowUpReqModel';
import { ContactNoteCentralizationModel } from '../model/contactNoteCentralization';
import { ContactNoteCentralizationLoginModel, Login } from '../model/ContactNoteCentralizationLoginModel';
import { DocushareReqModel } from '../model/DocushareReqModel';

@Injectable({
    providedIn: 'root'
})
export class DocushareService {

   

    constructor(private http: HttpClient) {
    }

    GetContractDoc(req: DocushareReqModel) {
        const body = req

        // const headers= new HttpHeaders()
        // .set('content-type', 'application/json')
        // .set('Access-Control-Allow-Origin', '*')
        // .set('Referrer-Policy', 'same-origin');;
        //, { 'headers' : headers }


        //return this.http.post<any>(`${environment.docushareEndpoint}/CollectionApi/GetContractDoc`, body) 
        return this.http.post<any>(`${environment.docushareEndpoint}/GetContractDoc`, body) 
            .pipe(
                tap(res => {
                    console.log('fetched GetContractDoc Api')
                    //console.log(res)
                }),
                catchError(error => {
                    console.error(error);
                    return of(error)
                })
            )
    }


    test() {
            const myHeaders = new Headers();
            myHeaders.append("Content-Type", "application/json");

            const raw = JSON.stringify({
            "user_name": "supachai.h|adminfx|G2iOJxmBmQPHhFhL/+7+C3JSQflDl8x+ev642DrGFdQ=",
            "data": {
                "contract_no": "0500200228181"
            }
            });

            // const requestOptions = {
            // method: "POST",
            // headers: myHeaders,
            // body: raw,
            // redirect: "follow"
            // };

            fetch("https://summitapi.summitcapital.co.th:444/api/CollectionApi/GetContractDoc", {
                method: "POST",
            headers: myHeaders,
            body: raw,
            redirect: "follow"
            })
            .then((response) => response.text())
            .then((result) => console.log(result))
            .catch((error) => console.error(error));
    }


    


   




}
