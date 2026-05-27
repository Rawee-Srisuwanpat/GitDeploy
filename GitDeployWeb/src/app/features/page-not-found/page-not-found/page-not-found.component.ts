import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, mergeMap, of, takeUntil } from 'rxjs';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { LayoutService } from 'src/app/core/services/layout.service';

@Component({
  selector: 'app-page-not-found',
  templateUrl: './page-not-found.component.html',
  styleUrls: ['./page-not-found.component.scss']
})
export class PageNotFoundComponent {

  constructor(private router: Router, private layoutService: LayoutService) {
    this.layoutService.visibilityNav.next(false);
   }

  navigate() {

    console.log('sss')

    const isWebView = navigator.userAgent.includes ('wv')

    if (!isWebView){
      //window.location.assign ('/login')

      this.router.navigate(['/login'])


      
    }else {
        //window.location.assign ('/collections#closeWebview')
        window.location.assign ('/#closeWebview')

    }

    // this.router.navigate(['./collections'], {
    //   //skipLocationChange: false,
    // });

   
   
  }
}
