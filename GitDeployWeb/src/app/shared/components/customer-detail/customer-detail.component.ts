import { Component, Input, OnInit } from '@angular/core';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { LoginService } from 'src/app/core/services/login.service';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-customer-detail',
  templateUrl: './customer-detail.component.html',
  styleUrls: ['./customer-detail.component.css']
})
export class CustomerDetailComponent implements OnInit {
  @Input() items: any = Object.assign({});
  constructor(private loginService: LoginService, private leaftletService: LeaftletService,) { }

  ngOnInit() {
    //console.log('xxx')
    // if (sessionStorage.getItem('IsLoginViaWeb') == '1') {

    //   const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
    //   this.loginService.getPosition().then(pos => {
    //     let lat = pos.lat  //+ 0.001000
    //     let long = pos.lng //+ 0.001000
    //     this.leaftletService.addLocationTracking({
    //       username: param, lat: lat
    //       , lng: long, token: 'eyJ1bmlxdWVfbmFtZSI6ImZpZWxkdXNlcjEiLCJuYmYiOjE3MDQ5NDExOTYsImV4cCI6MTcwNDk0NDc5NiwiaWF0IjoxNzA0OTQxMTk2fQ'
    //     })
    //       .subscribe(x => {

    //         console.log(x)

    //         console.log('location from google: ', lat + ',' + long)
    //         sessionStorage.setItem("latlong", lat + ',' + long)
    //         //this.loadMap();

    //       })
    //   })
    // }

  }

}
