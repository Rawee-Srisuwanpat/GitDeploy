import { Component, OnInit, ChangeDetectorRef, OnDestroy, AfterViewInit } from '@angular/core';
import { MediaMatcher } from '@angular/cdk/layout';
import { Subject, filter, firstValueFrom, lastValueFrom, switchMap, take, takeUntil, timer } from 'rxjs';
import { Subscription } from 'rxjs';
import { SpinnerService } from '../../core/services/spinner.service';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { ActivatedRoute, NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { DialogService } from 'src/app/core/services/dialog.service';
import { MasterDataService } from 'src/app/core/services/masterdata.service';
import { CollectionsService } from 'src/app/core/services/collections.service';
import { environment } from 'src/environments/environment';
import { LayoutService } from 'src/app/core/services/layout.service';
import { getSessionStorage, setSessionStorage } from 'src/app/core/utilities';
import { SystemCloseService } from 'src/app/core/services/systemClose.service';
import { IdleService } from 'src/app/core/services/IdleService';
import { LoginService } from 'src/app/core/services/login.service';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { ConfirmationService } from 'primeng/api';

@Component({
    selector: 'app-layout',
    templateUrl: './layout.component.html',
    styleUrls: ['./layout.component.css']
})
export class LayoutComponent implements OnInit, OnDestroy, AfterViewInit {
    private _mobileQueryListener: () => void;
    mobileQuery: MediaQueryList;
    userName: string = "";
    isAdmin: boolean = false;
    showNavbar: any;
    private autoLogoutSubscription: Subscription = new Subscription;
    destroyed$ = new Subject<void>();

    u_name: string = ''

    is_show_logout: boolean = false

    messageClose: string = ''

    visible: boolean = false;

    items = [
        {
            label: 'Publish',
            icon: 'pi pi-home',
            command: () => this.goto('deploySp')
        },
        {
            label: 'Setting',
            icon: 'pi pi-cog',
            items: [
                {
                    label: 'Add User',
                    icon: 'pi pi-user-plus',
                    command: () => this.goto('UserList')
                },
                {
                    label: 'view history',
                    icon: 'pi pi-history',
                    command: () => this.goto('HistoryPublishedLog')
                },
            ]
        },
        {
            label: 'Batch',
            icon: 'pi pi-wrench',
            items: [
                {
                    label: 'Batch Setting',
                    icon: 'pi pi-sliders-h',
                    command: () => this.goto('BatchProcess')
                }
            ]
        },
        // {
        //     label: 'Path Config',
        //     icon: 'pi pi-wrench',
        //     items: [
        //         {
        //             label: 'Path Config',
        //             icon: 'pi pi-sliders-h',
        //             command: () => this.goto('PathConfig')
        //         }
        //     ]
        // }
    ];



    constructor(private changeDetectorRef: ChangeDetectorRef,
        private media: MediaMatcher,
        public spinnerService: SpinnerService,
        private accInfoService: AccountinformationService,
        private Activatedroute: ActivatedRoute,
        private router: Router,
        private dialogService: DialogService,
        public layoutService: LayoutService,
        public systemCloseService: SystemCloseService,
        public idleService: IdleService,
        private loginService: LoginService,
        private leaftletService: LeaftletService,
        private confirmationService: ConfirmationService
    ) {

        this.mobileQuery = this.media.matchMedia('(min-width: 320px) and (max-width: 480px)');//this.media.matchMedia('(max-heigth: 1440px)');
        this._mobileQueryListener = () => changeDetectorRef.detectChanges();
        this.mobileQuery.addListener(this._mobileQueryListener);


    }

    ngOnInit() {


        this.accInfoService.sideNavAction$.subscribe(val => {
            this.visible = val;
        });


        // if (sessionStorage.getItem('IsLoginViaWeb') == '1')
        this.is_show_logout = true

        if (window.location.href.includes('systemClose'))
            return

        if (!window.location.href.includes('login')) {

            try {
                this.u_name = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
            } catch (error) {

                this.showNavbar = false
                this.router.navigate(['/login'])
                return

            }
        }
        this.showNavbar = this.router.url === '/infomation'

        this.router.events.pipe(
            takeUntil(this.destroyed$),
            filter((e) => e instanceof NavigationStart && e?.url === '/infomation'),
            switchMap(() => this.router.events.pipe(
                filter(e => e instanceof NavigationEnd
                    || e instanceof NavigationCancel
                    || e instanceof NavigationError
                ),
                take(1),
                filter(e => e instanceof NavigationEnd)
            ))
        ).subscribe(val => {
            this.showNavbar = true

        });


    }

    ngOnDestroy() {
        this.mobileQuery.removeListener(this._mobileQueryListener);
        this.autoLogoutSubscription.unsubscribe();
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    ngAfterViewInit(): void {
        this.changeDetectorRef.detectChanges();
    }


    showSideNav() {
        this.visible = true
    }

    goto(path: string) {
        if (this.spinnerService.visibility.value)
            return;

        this.router.navigate([path])
    }

    getHistoryPublishedLog() {


        this.router.navigate(['/HistoryPublishedLog'])

    }

    onClose() {

    }

    logout() {

        this.confirmationService.confirm({
            header: 'Confirm Logout',
            message: 'Do you want to logout?',
            icon: 'pi pi-exclamation-triangle',

            acceptLabel: 'Yes',
            rejectLabel: 'Cancel',

            accept: () => {

                localStorage.clear()
                sessionStorage.clear()
                //window.location.assign ('/login')

                this.layoutService.visibilityNav.next(false);

                this.router.navigate(['/login'])
            },

            reject: () => {
                console.log('cancel');
            }
        });

    }


    onClickHome() {
        this.router.navigate(['/deploySp'])
    }


}
