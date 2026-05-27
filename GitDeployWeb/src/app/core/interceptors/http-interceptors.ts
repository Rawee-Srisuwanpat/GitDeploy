import { HTTP_INTERCEPTORS, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpResponse } from '@angular/common/http';
import { finalize, map, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { EMPTY, of, throwError } from 'rxjs';
import { getSessionStorage } from '../utilities';
import { DialogService } from '../services/dialog.service';
import { SystemCloseService } from '../services/systemClose.service';

@Injectable()
export class EncryptInterceptor implements HttpInterceptor {
  reqCaech = new Map();

  constructor(
    public router: Router
    , private dialogService: DialogService
    , private systemCloseService: SystemCloseService
  ) { }

  // canCaech(req: HttpRequest<any>): boolean {
  //   return req.urlWithParams.includes(req.url);
  // }

  intercept(req: HttpRequest<any>, next: HttpHandler) {

    //console.log('intercept')

    if (this.systemCloseService.getIsSystemClose() && !req.url.includes('getConfigCloseSystem')) {

      if (req.url.includes('getDropdownMaster')) {
        const dialog = this.dialogService.showDialogMessage('Warning', { message: this.systemCloseService.message_close_system })
        dialog.afterClosed().subscribe(_ => {
          //window.location.assign('/systemClose')
        })
        return EMPTY;
      }

      if (req.url.includes('saveAccountDetailData')) {
        const dialog = this.dialogService.showDialogMessage('Warning', { message: this.systemCloseService.message_save_after_closed })

        dialog.afterClosed().subscribe(_ => {
          window.location.assign('/infomation')
        })
        return EMPTY;
      }
    }

    const caech = this.reqCaech.get(req.urlWithParams);
    if (caech)
      return of(caech);

    this.reqCaech.set(req.urlWithParams, {});

    let bodyData: any = null;
    let data = req.body;

    let headers: any = {}

    if (req.url.includes('api/FollowUp/Add')) {
      headers.Authorization = 'Bearer ' + sessionStorage.getItem("ContactNoteCentralization")

    } else {
      if (getSessionStorage('token') && req?.urlWithParams?.indexOf('nominatim') == -1)
        headers.Authorization = 'Bearer ' + getSessionStorage('token')

    }


    // if (req.url.includes('api/Reports/getARCard_Report')) {
    //   headers.Authorization = 'Bearer ' + sessionStorage.getItem("ArReport")

    // }




    let payload: HttpRequest<any>;
    payload = req.clone({ body: data, setHeaders: { ...headers } })

    return next.handle(payload).pipe(
      map(
        (event: any) => {
          if (event instanceof HttpResponse) {
            bodyData = event.body;
            bodyData = this.tranformResponse(bodyData);
            event = event.clone({
              body: bodyData
            });
            return event;
          }
        },
        (error) => error
      ),
      finalize(() => {
        this.reqCaech.delete(req.urlWithParams);
      }), catchError(d => this.handleError(d))
    );
  }

  private handleError(error: HttpErrorResponse) {
    // if (error == null) {
    //   error = Object.assign({});
    //   this.reqCaech.clear();
    // } else
    //   this.reqCaech.delete(error?.['url']);

    error = error || Object.assign({});
    return throwError(() => error); //error?.error
  }

  tranformResponse(bodyData: any) {
    return bodyData;
  }
}
export const httpInterceptorProviders = [
  { provide: HTTP_INTERCEPTORS, useClass: EncryptInterceptor, multi: true }
];