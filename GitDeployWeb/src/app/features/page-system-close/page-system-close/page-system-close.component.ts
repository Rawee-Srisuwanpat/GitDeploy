import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, mergeMap, of, takeUntil } from 'rxjs';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { LayoutService } from 'src/app/core/services/layout.service';
import { SystemCloseService } from 'src/app/core/services/systemClose.service';

@Component({
  selector: 'app-page-system-close',
  templateUrl: './page-system-close.component.html',
  styleUrls: ['./page-system-close.component.scss']
})
export class PageSystemCloseComponent implements OnInit {

  constructor(
    private router: Router
    , private layoutService: LayoutService
    , public systemCloseService: SystemCloseService) {
    this.layoutService.visibilityNav.next(false);
  }


  message : string = ''

  ngOnInit() {

    const config = JSON.parse(sessionStorage.getItem('config'))
    this.message = config[0].message_close_system

    

    //this.layoutService.visibilityNav.next(false);

  }

  navigate() {

    sessionStorage.clear()
    localStorage.clear()
    window.location.assign ('/login')
    // if (this.systemCloseService.getIsSystemClose()) {
    //   this.router.navigate(['./systemClose']);

    // } else{


    //   const isWebView = navigator.userAgent.includes ('wv')

    //   if (!isWebView){
    //     window.location.assign ('/login')
    //   }else {
    //       window.location.assign ('/collections#closeWebview')
    //   }


    //   // this.router.navigate(['./collections'], {
    //   //   skipLocationChange: false,
    //   // });

    // }


  }
}
