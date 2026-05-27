import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { Router } from '@angular/router';
import { CollectionsService } from 'src/app/core/services/collections.service';
import { Subject, iif, mergeMap, of, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import { DialogService } from 'src/app/core/services/dialog.service';
import { SpinnerService } from 'src/app/core/services/spinner.service';
import { getSessionStorage, setSessionStorage } from 'src/app/core/utilities';
import { IdleService } from 'src/app/core/services/IdleService';
import { SystemCloseService } from 'src/app/core/services/systemClose.service';

@Component({
  selector: 'app-collection-page',
  templateUrl: './collection-page.component.html',
  styleUrls: ['./collection-page.component.scss']
})
export class CollectionPageComponent implements OnInit, OnDestroy {
  @ViewChild('searchbar') searchbar: ElementRef;
  searchText = '';
  timeout = null;

  toggleSearch: boolean = false;
  collections = new Array<any>();
  destroyed$ = new Subject<void>();

  param2: string = ''
  timer: any;

  constructor(
    private router: Router,
    private accInfoService: AccountinformationService,
    private collectionsService: CollectionsService,
    private dialogService: DialogService,
    public spinnerService: SpinnerService,
    private cdr: ChangeDetectorRef ,
    private idleService : IdleService,
    private systemCloseService : SystemCloseService

  ) { }

  ngOnInit() {

    // if (this.systemCloseService.getIsSystemClose()) {
    //   window.location.assign ('/systemClose')
    // }

    this.idleService.onFristTimeComein()
    this.accInfoService.getDataSync()
      .pipe(
        takeUntil(this.destroyed$),
        mergeMap(isSync => {
          // if (getSessionStorage('IsSyncData') !== 'true') sessionStorage.getItem('IsSyncData')//
          //   return of(null); 

          // console.log(this.router.parseUrl(this.router.url).queryParams['user_id'] || '')
          // const param =  this.router.parseUrl(this.router.url).queryParams['user_id'] || ''

          //this.param2 =  this.router.parseUrl(this.router.url).queryParams['latlong'] || ''

          //if (this.param2 != undefined)
          //setSessionStorage('latlong', this.param2);

          //console.log(getSessionStorage('latlong')[environment?.queryStringParams?.key2])

          const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
          return this.collectionsService?.[isSync ? 'getsyncDataFile' : 'getCollections']({ user_name: param })

          //return this.collectionsService?.searchCollections({user_name: param , searchText : '0505400072966'})
        }),
        mergeMap(res => {
          return of(res);
        })
      ).subscribe(res => {
        //this.toggleSearch = false;
        this.toggleSearch = true;
        if (!res)
          return;

        // if (getSessionStorage('IsSyncData') !== 'true' && res?.['statusCode'] !== "200") //sessionStorage.getItem('IsSyncData')
        //   return;

        if (res?.['statusCode'] !== "200") {
          this.dialogService.showDialogMessage('Waring!', { message: res?.['message'] })
          return;
        }

        // setSessionStorage('IsSyncData', 'true')//sessionStorage.setItem('IsSyncData', 'true')
        this.collections = res?.['data'];
        this.toggleSearch = true;
      })

    // this.timer = setInterval(() => {
    //   window.location.assign('/#homeWebview')
    //   // }, 60000 *5);
    // }, 1800000); // 30 นาที



  }

  ngAfterViewChecked() {

  }

  ngDoCheck() {
    this.cdr.detectChanges();


  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
    clearInterval(this.timer);
  }

  showAccountInfo(data) {
    if (this.spinnerService.visibility.value)
      return;

    console.log('showAccountInfo', data)
    this.accInfoService.setAccountInfoData(data);
    this.router.navigate(['/infomation'])
  }

  searchClick() {
    //console.log('searchClick :' + this.searchText)
    //console.log(this.collections)


    const tmp = this.collections.filter(z => {
      return z.applicationid.includes(this.searchText) || z.NM.includes(this.searchText)
    })

    if (tmp.length == 0 || this.searchText == '') {
      const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
      this.collectionsService.searchCollections({ user_name: param, searchText: this.searchText }).subscribe(z => {
        console.log(z)
        this.collections = z.data
      })
    }else {
      this.collections  = tmp
    }

  }

  onSearchChange(event: Event): void {
    let searchValue = (event.target as HTMLInputElement).value;
    console.log(searchValue);

    clearTimeout(this.timeout)

    this.timeout = setTimeout(() => {
      this.searchClick()
    }, 2000);



  }

 
}
