import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpResponse } from '@angular/common/http';
import { HttpRequest } from '@angular/common/http';
import { HttpHandler } from '@angular/common/http';
import { HttpEvent } from '@angular/common/http';
import { debounceTime, finalize, tap } from 'rxjs/operators';

import { SpinnerService } from './../services/spinner.service';

@Injectable()
export class SpinnerInterceptor implements HttpInterceptor {
    reqCaech = new Map();
    constructor(private spinnerService: SpinnerService) { }

    // canCaech(req: HttpRequest<any>): boolean {
    //     return req.urlWithParams.includes(req.url);
    // }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const caech = this.reqCaech.get(req.urlWithParams);
        if (caech)
          return of(caech);
    
        this.reqCaech.set(req.urlWithParams, {});

        this.spinnerService.visibility.next(true);

        return next
            .handle(req)
            .pipe(
                tap((event: HttpEvent<any>) => {
                    if (event instanceof HttpResponse) {
                        this.spinnerService.visibility.next(false);
                    }
                },
                () => {
                    this.spinnerService.visibility.next(false);
                }),
                finalize(() => {
                    this.reqCaech.delete(req.urlWithParams);
                    if (this.reqCaech.size == 0)
                        this.spinnerService.visibility.next(false);;
                })
            );
    }
}
