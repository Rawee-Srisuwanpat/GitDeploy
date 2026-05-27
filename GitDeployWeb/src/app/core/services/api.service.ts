import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, Subject, TimeoutError, empty, of, throwError } from 'rxjs';
import { catchError, delay, map, takeUntil } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { clearSessionStorage } from '../utilities';
import { DialogService } from './dialog.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService  {
  //private transaction = new Subject<any>();
  constructor(
    private http: HttpClient, 
    private dialogService: DialogService,
    private router: Router
    ) { 
    
    // this.transaction
    // .pipe(
    //   switchMap((data: any) => {
    //     return this.http
    //     .get(`${data.useapiConfig ? environment.apiEndpoint : ''}${data.path}`, {
    //       headers: this.setHeaders(),
    //       params: data.params
    //     }).pipe(
    //     map((res: any) => {
    //       return res
    //     }),
    //     catchError(this.formatErrors))
    //   })
    // ).subscribe(res => res)
  }

  public get(
    path: string,
    params: HttpParams = new HttpParams(),
    useapiConfig = true
  ) :Observable<any> {
    // return new Observable((subscriber) => {
    //   this.transaction
    //   .pipe(
    //     switchMap((data: any) => {
    //       return this.http
    //       .get(`${data.useapiConfig ? environment.apiEndpoint : ''}${data.path}`, {
    //         headers: this.setHeaders(),
    //         params: data.params
    //       }).pipe(
    //       map((res: any) => {
    //         return res
    //       }),
    //       catchError(this.formatErrors))
    //     })
    //   ).subscribe(res => {
    //     return subscriber.next(res)
    //   })
    //   this.transaction.next({path, params, useapiConfig})
    // })

    return this.http
    .get(`${useapiConfig ? environment.apiEndpoint : ''}${path}`, {
      headers: useapiConfig ? this.setHeaders() : {},
      params,
    })
    .pipe(
      map((res: any) => {
        return res
      }),
      catchError(this.formatErrors)
    );
  }

  public put(path: string, body: any = {}):
    Observable<any> {
    return this.http
      .put(`${environment.apiEndpoint}${path}`, JSON.stringify(body), {
        headers: this.setHeaders(),
      })
      .pipe(
        map((res: any) => {
          return res.json()}),
        catchError(this.formatErrors)
      );
  }

  input(param: any) {
    return param;
  }

  output(result: any) {
    return result;
  }

  connector(param: any, path: any) {
    const url = `${environment.apiEndpoint}${path}`;
    const body = this.input(param);
    return this.http.post(url, body, this.httpClientOptions());
  }

  postV2(path: any, param: any) {
    const self = this;
    return new Promise(function (resolve, reject) {
      self.connector(param, path).subscribe(
        (res: any) => {
          resolve(self.output(res['body']));
        },
        err => {
          resolve(err);
        }
      );
    });
  }

  public post(path: string, body: any = {}): Observable<any> {
    return this.http
      .post(`${environment.apiEndpoint}${path}`, JSON.stringify(body), {
        headers: this.setHeaders(),
      })
      .pipe(
        map((res: any) => {
          return res
        }),
        catchError(this.formatErrors)
      );
  }

  public postFile(path: string, body: any = {}): Observable<any> {
    return this.http
      .post(`${environment.apiEndpoint}${path}`, body) // {headers: this.setHeaders2()}
      .pipe(
        map((res: any) => {
          return res
        }),
        catchError(this.formatErrors)
      );
  }

  private setHeaders(): HttpHeaders {
    const headersConfig = {
      "Content-Type": 'application/json',
      "Accept": 'application/json',
      //"Access-Control-Allow-Origin": "*"
    };

    return new HttpHeaders(headersConfig);
  }

  private setHeaders2(): HttpHeaders {
    const headersConfig = {
      'Content-Type': 'multipart/form-data'
    };

    return new HttpHeaders(headersConfig);
  }

  httpClientOptions() {
    const httpClientOptions = {
      headers: {
        'Content-Type': 'application/json',
      },
      observe: 'response' as 'body'
    };

    return httpClientOptions;
  }

  formatErrors = (error: HttpErrorResponse) => {
    // let errorMessage = 'An error occurred: ' + error.message;
    // if (error.error && error.error instanceof ErrorEvent) {
    //   errorMessage = `${error.error.message}`;
    // } else if (error.error && error.error instanceof Object) {
    //   errorMessage = `${error.error.message}`;
    // }
    let Error = Object.assign({});
    Error.statusCode = error?.status || '201';
    console.log('error', error);
    if (error instanceof TimeoutError) {
      Error.message = 'เกิดข้อผิดพลาด Service Timeout';
    } else if (error instanceof ErrorEvent) {
      Error.message = error?.['message'];
    } else if (error?.status === 401) {
      clearSessionStorage();
      this.router.navigate(['404'])
      this.dialogService.showDialogMessage('!Waring', {message: `Unauthorize: access deneid`})
    } else if (error?.status === 400) {
      Error.message = error?.error?.message || error?.['message'];
      this.dialogService.showDialogMessage('!Warning', {
        message: Error.message || 'Bad Request: Can not access API',
        disableDismiss: true
      })
    } else {
      Error.message = error?.['message'] || error?.error?.['message']//'Error ' + error?.['status'] + ' ' + error?.['message'];
    }

    return throwError(() => Error);
  }

}


