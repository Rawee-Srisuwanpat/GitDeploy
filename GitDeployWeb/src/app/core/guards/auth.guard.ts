import { Injectable } from '@angular/core';
import { Router, CanActivate, RouterStateSnapshot, ActivatedRouteSnapshot, ActivatedRoute, ParamMap } from '@angular/router';
import * as moment from 'moment';

import { AuthenticationService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { Observable, catchError, firstValueFrom, of, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { LayoutService } from '../services/layout.service';
import { getSessionStorage, removeSessionStorage, setSessionStorage } from '../utilities';

@Injectable()
export class AuthGuard implements CanActivate {
    envObj = environment?.queryStringParams || {};
    constructor(
        private router: Router,
        private notificationService: NotificationService,
        private authService: AuthenticationService,
        private layoutService: LayoutService) {
     }

    canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {
        return this.checkComplete(next, state).then((status) => {
            return status;
        });
    }

    async checkComplete(next, state) {
        let userSession = getSessionStorage('userSession')
        const url = next?.routeConfig?.path || state.url;

        const queryParams2 = this.getqueryParams(next.queryParams)
        if (queryParams2.latlong != undefined)
            sessionStorage.setItem("latlong", queryParams2.latlong)

        if (!userSession) {
            const queryParams = this.getqueryParams(next.queryParams)

            //console.log(queryParams)

            // if (!!this.checkParams(queryParams)) {
            //     this.router.navigate(['login']);
            //     //this.router.navigate(['404']);
            //     return false;
            // }

            // const verifyToken = await this.authen(queryParams);
            // if (!verifyToken) {
            //     this.router.navigate(['login']);
            //     return false;
            // }
            this.router.navigate(['404']);
        }   

        if (userSession && next?.routeConfig?.path === 'deploySp') {
            if (!!this.checkParams(userSession)) {
                //this.router.navigate(['404']);
                this.router.navigate(['login']);
                return false;
            }
        }

        if (!this.router.config.find(data => data.path == url?.replace('/', ''))) {
            //this.router.navigate(['404']);
            this.router.navigate(['login']);
            return false;
        }

        this.layoutService.visibilityNav.next(true);

        return true;
    }

    checkParams(queryParams) {
        return (Object.keys(queryParams).length !== Object.keys(this.envObj).length);
    }

    getqueryParams(params) {
        let mapObj = Object.assign({});
        Object.keys(this.envObj).forEach(field => {
            if (params[this.envObj[field]])
                mapObj[this.envObj[field]] = params[this.envObj[field]]
        });
        return mapObj;
    }
    
    async authen(param) {
        setSessionStorage('userSession', param);
        let response = await firstValueFrom(this.authService.verifyToken({
            loginid: param?.[environment?.queryStringParams?.key3], usrname: param?.[environment?.queryStringParams?.key1]
        }).pipe(catchError(_ => of(_)))) 
        
        if (response?.['statusCode'] !== "200") {
            removeSessionStorage('userSession');
            return false;
        }

        setSessionStorage('token', response?.data);

        console.log('token :'+ response?.data)

        return true
    }
}
