import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { DialogService } from 'src/app/core/services/dialog.service';
import { LoginService } from 'src/app/core/services/login.service';
import { SystemCloseService } from 'src/app/core/services/systemClose.service';
import { getSessionStorage, setSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.css']
})
export class LoginPageComponent implements OnInit {
  count_Dowork: any;

  constructor(
    public accInfoService: AccountinformationService
    , private loginService: LoginService
    , private router: Router
    , private dialogService: DialogService
    , private systemCloseService: SystemCloseService

  ) { }

  ngOnInit() {
    console.log('ngOnInit')

     localStorage.clear()
     sessionStorage.clear()

    this.systemCloseService.getConfigFromApi().subscribe(z => {
      //   if (this.systemCloseService.getIsSystemClose() == true)
      //     window.location.assign ('/systemClose')
    })

    // console.log(environment.apiEndpoint)

  }

  onClickLogin(user: string, password: string) {

    // this.systemCloseService.getConfigFromApi().subscribe(z => {
    //   //   if (this.systemCloseService.getIsSystemClose() == true)
    //   //     window.location.assign ('/systemClose')
    // })


    if (user == '' || user == undefined) {
      this.dialogService.showDialogMessage('Warning', { message: `กรุณากรอก User Name` })
      return
    }

    if (password == '' || password == undefined) {
      this.dialogService.showDialogMessage('Warning', { message: `กรุณากรอก Password` })
      return
    }

    this.loginService.login2(user, password).subscribe(z => {
      if (z.status_code == '00') {
        let lat = '13.727174567474275'
        let long = '100.54029020092929'

        const queryParams = {
          user_id: user.toUpperCase(),
          latlong: lat + ',' + long,
          loginid: z.payload[0].id
        }

        setSessionStorage('userSession', queryParams);
        this.router.navigate(['deploySp']);
      } else {
        this.dialogService.showDialogMessage('Warning', { message: `${z.status_text}`, message2: `${z.status_description}` })
        return
      }
    })





    // this.loginService.login(user, password).subscribe(z => {

    //   // this.loginService.verifyuser(user, password, z.token_val).subscribe(x => {
    //   //   if (
    //   //     (x.messagecode == '200') && (x.messageEn == 'Save data successfully')
    //   //     || (x.messageEn == 'Log in by pass AD')

    //   //   ) {


    //   //     let username = x.usernamelogin

    //   //     username = username.toUpperCase()


    //   //     sessionStorage.setItem('IsLoginViaWeb', '1')

    //   //     let login_id = ''
    //   //     this.loginService.CheckAuthenUser(user, password, z.token_val).subscribe(x => {
    //   //       console.log(x)
    //   //       login_id = x.loginid

    //   //       console.log(login_id)

    //   //       if (user.toLowerCase() == 'admin')
    //   //         x.msgcode = '201'
    //   //       login_id = '1322B8B8-28ED-4E8E-B0BE-0008B773FD98'

    //   //       if (x.msgcode == '201') {
    //   //         sessionStorage.setItem('empcode', x.empcode)
    //   //         sessionStorage.setItem('empName', x.empfullname)


    //   //         let lat = '13.727174567474275'
    //   //         let long = '100.54029020092929'
    //   //         this.router.navigate([`/deploySp`], {
    //   //           queryParams: {
    //   //             user_id: username,
    //   //             latlong: lat + ',' + long,
    //   //             loginid: login_id
    //   //           }
    //   //         })


    //   //       } else {
    //   //         this.dialogService.showDialogMessage('Warning', { message: `${x.msgth}`, message2: `${x.msgen}` })

    //   //       }

    //   //     })




    //   //   } else {

    //   //     this.dialogService.showDialogMessage('Warning', { message: `${x.message}`, message2: `${x.messageEn}` })

    //   //   }
    //   // })




    // })
  }



}
