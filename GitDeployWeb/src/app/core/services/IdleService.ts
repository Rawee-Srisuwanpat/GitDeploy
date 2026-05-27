import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { fromEvent, Subject } from "rxjs";
import { SystemCloseService } from "./systemClose.service";
import { DialogService } from "./dialog.service";
import { environment } from "src/environments/environment";
import { LayoutService } from "./layout.service";

@Injectable({
    providedIn: 'root',
})
export class IdleService {

  public idle$: Subject<boolean> = new Subject();
  public wake$: Subject<boolean> = new Subject();

  isIdle = false;
  //private idleAfterSeconds = 10;
  
  //private idleAfterSeconds = 900; // 15 min Use
  
  //private idleAfterSeconds = 300; // 5 min
  //private idleAfterSeconds = 60; // 1 min

  private idleAfterSeconds = 28800; // 8 hour
  private countDown;

  IsNotified = false;


  constructor(private router: Router 
    ,private systemCloseService : SystemCloseService
    ,private dialogService : DialogService
    ,public layoutService: LayoutService,
    ) {
    // Setup events
    fromEvent(document, 'mousemove').subscribe(() => this.onInteraction());
    fromEvent(document, 'touchstart').subscribe(() => this.onInteraction());
    fromEvent(document, 'keydown').subscribe(() => this.onInteraction());
  }

  onInteraction() {
    //console.log('onInteraction : ' ,new Date().toLocaleString())

    // Is idle and interacting, emit Wake
    if (this.isIdle) {
        console.log( new Date().toLocaleString() + ' : Not Idle')
      this.isIdle = false;
      this.wake$.next(true);
    }


    

    // User interaction, reset start-idle-timer
    clearTimeout(this.countDown);
    
    
    this.countDown = setTimeout(() => {
        // Countdown done without interaction - emit Idle
        this.isIdle = true;
        //this.idle$.next(true);
        
        console.log( new Date().toLocaleString() + ' : Idle')

        if (window.location.href.includes('/login')) {
          console.log( new Date().toLocaleString() + ' : You are at login page')
        }else{

          if (sessionStorage.getItem('IsLoginViaWeb') == '1') {

            console.log('do')
            sessionStorage.clear()
            localStorage.clear();

            this.layoutService.visibilityNav.next(false);
            this.router.navigate(['/login']);
          }else{

            sessionStorage.clear()
            localStorage.clear();

            window.location.assign ('/#closeWebview')
          } 

          

          
        }

        
    }, this.idleAfterSeconds * 1_000)
  }

  // onOneMinute() {
  //   console.log(new Date().toLocaleString() + ' : onOneMinute')
  //   if (this.systemCloseService.getIsSystemClose() == true)
  //   {
  //     if (this.IsNotified == false) {

  //       this.dialogService.showDialogMessage('แจ้งเตือน: ระบบจะปิดการส่งข้อมูลในอีก 10 นาที', { message: ' ' , message2 : ' ' 
  //       ,message3 :'เรียนผู้ใช้งาน,<BR />ขอแจ้งให้ทราบว่าระบบจะปิดการส่งข้อมูลในอีก 10 นาที และข้อมูลหลังจากนี้จะส่งอีกครั้งในวันถัดไป<BR />ขอแสดงความนับถือ,<BR /><BR />Subject: Notification: Data Transmission Will Cease in 10 Minutes <BR />Dear User,<BR />This is to inform you that data transmission will cease in 10 minutes, and data will be transmitted again on the next day.<BR />Best regards,' })
      
  //       this.IsNotified = true
  //     }

  //   }else{
  //     this.IsNotified = false
  //   }

  // }

  onFristTimeComein() {
    console.log(environment.configSystemClose.configWorkingdayHour)
    console.log(new Date().toLocaleString() + ' : Frist time')
    //setInterval(this.onOneMinute, 60000);
  }


}