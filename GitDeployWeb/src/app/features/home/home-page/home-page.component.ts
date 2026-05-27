import { Component, OnInit } from '@angular/core';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css']
})
export class HomePageComponent implements OnInit {
  count_Dowork: any;

  constructor(public accInfoService: AccountinformationService) { }

  ngOnInit() {
    
    // this.accInfoService.loaddataFile$
    // .subscribe(data => {
    //   const dataFile = getSessionStorage('dataFile') ? getSessionStorage('dataFile')?.allocations : [];
    ////   const dataFile = sessionStorage.getItem('dataFile') ? JSON.parse(sessionStorage.getItem('dataFile'))?.allocations : [];
    //   this.count_Dowork = dataFile?.length || 0;
    // })

    console.log(environment.apiEndpoint)
    console.log('Is PROD : ' +environment.production)
    
  }

}
