import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, of, tap } from 'rxjs';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { environment } from 'src/environments/environment';


@Injectable({
    providedIn: 'root'
})

export class LoginService {

    constructor(private http: HttpClient) {
    }

    login(email: string, password: string) {
        const body = {
            JWTUsername: 'fielduser1',
            JWTPassword: 'field@@1'
        }

        let url: string = environment.apiFrsEndpoint + '/Token/authen'
        return this.http.post<any>(url, body)
            .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
            )

    }

    // ไม่ใช้
    verifyuser(username: string, password: string, token: string) {
        const body = {
            username: username,
            userpassword: password
        }

        let url: string = environment.apiFrsEndpoint + '/Security/verifyuser'
        return this.http.post<any>(url, body, { headers: { Authorization: 'Bearer ' + token } })
            .pipe(
                tap(res => {
                    //console.log('fetched verifyuser')
                    console.log(res)
                }),
                catchError(this.handleError<any>('verifyuser', []))
            )

    }

    //ใช้แทน
    CheckAuthenUser(username: string, password: string, token: string) {
        // const body = {
        //     username : username ,
        //     userpassword : password
        // }

        const d = new Date();

        const body = new FormData()
        body.append('UserName', username)
        body.append('UserPassword', password)
        body.append('lastSynDate', d.toISOString().split('T')[0])



        let url: string = environment.apiFrsEndpoint + '/mobile/CheckAuthenUser'
        return this.http.post<any>(url, body, { headers: { Authorization: 'Bearer ' + token } })
            .pipe(
                tap(res => {
                    //console.log('fetched verifyuser')
                    console.log(res)
                }),
                catchError(this.handleError<any>('CheckAuthenUser', []))
            )
    }

    /*getPosition(): Promise<any> {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
        (resp) => {
            resolve({
            lng: resp.coords.longitude,
            lat: resp.coords.latitude,
            });
        },
        (err) => {
            console.log('Error : ' + JSON.stringify(err));
            reject(err);
        },
        {
            enableHighAccuracy: true,
            maximumAge: 0,          // ไม่ใช้ cache
            timeout: 5000           // ป้องกันรอ GPS นานเกินไป
        }
        );
    });
    }*/

    /*, private LeaftletService: LeaftletService
    async getPosition(): Promise<any> {
        
        const pos = await this.LeaftletService.getSingleHybridLocation(); // หรือ geoService
        return {
            lng: pos.longitude,
            lat: pos.latitude
        };
    }*/

    getPosition(): Promise<any> {
        return new Promise((resolve, reject) => {

            navigator.geolocation.getCurrentPosition(
                resp => {
                    resolve({
                        lng: resp.coords.longitude,
                        lat: resp.coords.latitude
                    });
                },
                err => {
                    console.log(' Error : ' + JSON.stringify(err));
                    reject(err);
                }
            );
        });
    }


     login2(email: string, password: string) {
        const body = {
            user_name: email,
            password: password
        }

        let url: string = environment.gitApiEndpoint + '/authen/login'
        return this.http.post<any>(url, body)
            .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
            )

    }


    private handleError<T>(operation = 'operation', result?: T) {
        return (error: any): Observable<boolean> => {
            //return (error: any): Observable<T> => {

            // TODO: send the error to remote logging infrastructure
            console.error(error); // log to console instead

            // TODO: better job of transforming error for user consumption
            console.log(`${operation} failed: ${error.message}`);

            // Let the app keep running by returning an empty result.
            //return of(result as T);
            return of(false)
        };
    }
}
