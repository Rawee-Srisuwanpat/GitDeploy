import { MediaMatcher } from '@angular/cdk/layout';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatTabGroup } from '@angular/material/tabs';
import { BehaviorSubject, Subject, mergeMap, of, takeUntil } from 'rxjs';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { DialogService } from 'src/app/core/services/dialog.service';
import { SystemCloseService } from 'src/app/core/services/systemClose.service';
import { getSessionStorage, setSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-account-infomation-page',
  templateUrl: './account-infomation-page.component.html',
  styleUrls: ['./account-infomation-page.component.scss'],
})
export class AccountInfomationPageComponent implements OnInit, OnDestroy {
  @ViewChild(MatTabGroup) tabGroup!: MatTabGroup; 
  page$ = new BehaviorSubject<any>(0);
  destroyed$ = new Subject<void>();
  accountInfoData: any = Object.assign({});
  tabActive: any = 0;
  isExpanded = true;
  mobileQuery: MediaQueryList;
  tempcurrentTab1;

  constructor(
    private media: MediaMatcher,
    private accountinfoService: AccountinformationService,
    private dialogService: DialogService ,
    public systemCloseService : SystemCloseService
  ) { 
    this.mobileQuery = this.media.matchMedia('(min-width: 320px) and (max-width: 480px)');
    this.mobileQuery.addEventListener('change', this.checkscreen)
    this.checkscreen(this.mobileQuery)
  }

  ngOnInit() {

      
    // this.systemCloseService.getConfigFromApi().subscribe(z => {
    //   if (this.systemCloseService.getIsSystemClose() == true)
    //     window.location.assign ('/systemClose')
    // })

    
      this.getCollectionData();
      this.tabNavigateCustom(0);
      // this.tabActive = 1;
      // this.page$.next(0);
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  refreshData() {
    this.getCollectionData(() => this.tabNavigateCustom(4));
  }

  getCollectionData(callback = null) {
    this.accountinfoService.getAccountInfoData()
    .pipe(
      takeUntil(this.destroyed$),
      mergeMap(info => {
        const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1];//JSON.parse(sessionStorage.getItem('userSession'))[environment?.queryStringParams?.key1]//"WITTAYA.P" ** fortest
        if (info?.applicationid) {
          setSessionStorage('contract_no', info.applicationid)
          //sessionStorage.setItem('contract_no', info.applicationid)
          return this.accountinfoService.getAccoutDetailData({user_name: param, contract_no: info?.applicationid});
        } else {
          return this.accountinfoService.getAccoutDetailData({user_name: param, contract_no: getSessionStorage('contract_no') || ''});// Api ที่ 2 sessionStorage.getItem('contract_no')
        }
      }),
      mergeMap(res => {
        return of(res);
      })
    ).subscribe(res => {
      if (res?.['statusCode'] !== "200") {   
        this.dialogService.showDialogMessage('Waring!', {message: res?.['message']})
        return;
      }

      this.accountInfoData = res.data;

      if (callback) 
        callback();
    })

    this.accountinfoService.sideNavAction$
    .pipe(takeUntil(this.destroyed$))
    .subscribe(res => {
      if (res)
        this.toggleMenu()
    })
  }

  checkscreen = (media) => {
    this.isExpanded = !media.matches;
  }

  tabChanged(event) {
    // console.log('tabChanged :' , event)

    // console.log('tabChanged :' , event.tab)

    // console.log('tabChanged :' , event.index)

    // console.log('tabChanged :' , this.tabActive)

    if ((this.tabActive == '5') && (event.index) == 0)
      this.page$.next(10);
    else if((this.tabActive == '5') && (event.index) == 1)
      this.page$.next(11);
    else 
      this.page$.next(event.index);
  }

 
  toggleMenu() {
    this.isExpanded = !this.isExpanded;
  }

  tabNavigate(event) {
    this.tabActive = event?.navid;
    if (this.tabGroup?.['_tabs']?.length > 1)
      this.tempcurrentTab1 = this.tabGroup?.['selectedIndex']

      //console.log(this.tabGroup)

      console.log(event?.navid)

       //console.log(this.tabGroup._tabs.toArray())
      // this.tabGroup._tabs.toArray()[2].disabled = true
    
    setTimeout(() => {

      //this.page$.next(event?.navid === 1 ? this.tempcurrentTab1 || 0 : 7);
      if (event?.navid == 1) {
        this.page$.next(this.tempcurrentTab1 || 0);
      }
      else if (event?.navid == 2) {

          this.systemCloseService.getConfigFromApi().subscribe(z => {
          if (this.systemCloseService.getIsSystemClose() == true){
            const dialog = this.dialogService.showDialogMessage('Warning', { message: this.systemCloseService.message_close_system })
              //window.location.assign ('/systemClose')
          } else
              //window.location.assign ('/systemClose')
              this.page$.next(7);
          })
        //this.page$.next(7);
      }
      else if (event?.navid == 3)
        this.page$.next(8);
      else if (event?.navid == 4)
        this.page$.next(9);
      else if (event?.navid == 5) {
        this.page$.next(10);
        //this.page$.next(11);
      }


      if (event?.navid == 1)
        this.tabGroup.selectedIndex = this.tempcurrentTab1;
    }, 50);
  }

  tabNavigateCustom = (pageNo) => {
    this.tabActive = 1;
    setTimeout(() => {
      this.page$.next(pageNo);
      this.tabGroup.selectedIndex = pageNo;
    }, 10);
  }

  closebackdrop() {
    if (this.isExpanded && this.mobileQuery?.matches)
      this.toggleMenu()
  }


isDragging = false;
startX = 0;
scrollLeft = 0;

startDrag(ev: MouseEvent) {
  const header = document.querySelector('.mat-tab-header') as HTMLElement;

  this.isDragging = true;
  this.startX = ev.pageX - header.offsetLeft;
  this.scrollLeft = header.scrollLeft;
}

onDrag(ev: MouseEvent) {
  if (!this.isDragging) return;
  const header = document.querySelector('.mat-tab-header') as HTMLElement;

  const x = ev.pageX - header.offsetLeft;
  const walk = x - this.startX;
  header.scrollLeft = this.scrollLeft - walk;
}

stopDrag() {
  this.isDragging = false;
}


}
