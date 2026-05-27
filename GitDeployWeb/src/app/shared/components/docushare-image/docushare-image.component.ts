import { Component, HostListener, Input, OnInit } from '@angular/core';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { LoginService } from 'src/app/core/services/login.service';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';
import { DialogComponent, DialogData } from '../dialog/dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { FollowUpService } from 'src/app/core/services/followup.service';
import { FollowUpReqModel } from 'src/app/core/model/FollowUpReqModel';
import { DialogService } from 'src/app/core/services/dialog.service';
import { Router } from '@angular/router';
import { ContactNoteCentralizationLoginModel, Login } from 'src/app/core/model/ContactNoteCentralizationLoginModel';
import { MatTableDataSource } from '@angular/material/table';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { DocushareResModel } from 'src/app/core/model/DocushareResModel';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';



@Component({
  selector: 'app-docushare-image',
  templateUrl: './docushare-image.component.html',
  styleUrls: ['./docushare-image.component.css']
})
export class DocushareImageComponent implements OnInit {
  @Input() items: any = Object.assign({});

  constructor(
    public dialog: MatDialog,
    private followUpService : FollowUpService ,
    private dialogService: DialogService,
    private router: Router,
    private loginService: LoginService ,
    private _liveAnnouncer: LiveAnnouncer ,
    private http: HttpClient
    ) { }


  


  ELEMENT_DATA: DocushareResModel[] = [];
  displayedColumns: string[] = ['Preview', 'Row_no', 'File_Name'];
  dataSource = new MatTableDataSource(this.GetAllDataInTable());



  isShow_Promise_to_pay : boolean = false

  resultCode_toShowPTP : any = []

  public innerWidth: any;
  height : string = '400px'

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.innerWidth = window.innerWidth;

    if (this.innerWidth >= 640)
        this.height = '600px'
    else
        this.height = '400px'

  }


  ngOnInit() {

    this.innerWidth = window.innerWidth;
   
  }

  GetAllDataInTable() {
    
    this.ELEMENT_DATA = [
      {preview: 'Hydrogen', file_name: 'cccc'},
      {preview: 'ccccccc', file_name: 'xxxx'},
    ]
    
    return this.ELEMENT_DATA
  }

  announceSortChange(sortState: any) {
    if (sortState.direction) {
      this._liveAnnouncer.announce(`Sorted ${sortState.direction}ending`);
    } else {
      this._liveAnnouncer.announce('Sorting cleared');
    }
  }


   onClickPreview2(parameter : any) {
    let url = 'https://uatcbs.summitcapital.co.th/api/WelcomeKit/GetFileByContractId'


    const req = {
      "token" : "36661863-ae99-435e-8a1b-4549c766ef10" ,
    "contractNo" : "0502300368159" ,
    "contractDate" : "2024-05-01" 
    }

    this.downloadPDF2(url,req).subscribe(res =>  {
      console.log(res)
      //const fileURL = window.URL.createObjectURL( new Blob([res.body] , { type: 'application/pdf'}));
      //window.open(fileURL, '_blank');

      if (res.msgCode == '200' && res.msgName == 'Success') {
        //console.log('else0')

        // const myBuffer =  this.base64ToArrayBuffer(res.contracts[0].base64Data) 

        // console.log(myBuffer)

        // const fileURL = window.URL.createObjectURL( new Blob([myBuffer] , { type: 'application/pdf'}));

        // window.open(fileURL , '_blank');

        (async () => {



            const myBuffer = await this.base64ToArrayBuffer(res.contracts[0].base64Data) 

            console.log(myBuffer)


            const fileURL = window.URL.createObjectURL( new Blob([myBuffer] , { type: 'application/pdf'}));

            window.open(fileURL , '_blank');
        })() 

        
        
      }else{
          console.log('else')

      }

    
    });

  }

   base64ToArrayBuffer(base64) {
    var binaryString = atob(base64);
    var bytes = new Uint8Array(binaryString.length);
    for (var i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}

  onClickPreview(parameter : any) {
    //alert(JSON.stringify(parameter))


    //let url = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'

    //window.open(url, '_blank');


    //let url = 'https://localhost:7084/api/FollowUp/GetFilePdf'

    //let url = 'https://frsmobileapi-uat.summitcapital.co.th/api/FollowUp/GetFilePdf'

    let url =  `${environment.apiEndpoint}/FollowUp/GetFilePdf`


    this.downloadPDF(url).subscribe(res => {
      console.log(res)
      const fileURL = window.URL.createObjectURL( new Blob([res.body] , { type: 'application/pdf'}));
      window.open(fileURL, '_blank');

      //alert(fileURL)

      // const link = document.createElement('a');
      // link.href = fileURL;
      // link.setAttribute('open', 'test.pdf'); //or any other extension
      // document.body.appendChild(link);
      // link.click();
    });


    // this.dataService.downloadPDF(url).subscribe(res => {
    //   const fileURL = URL.createObjectURL(res);
    //   window.open(fileURL, '_blank');
    // });

    // this.http.post(url,{responseType: 'blob'}).subscribe((res : Blob) => {
    //   const fileURL = window.URL.createObjectURL( res);
    //   window.open(fileURL, '_blank');
    // } )

  }


  downloadPDF(url): any {
    return this.http.post(url ,null, { observe :  'response', responseType: 'arraybuffer'  })
  }

  downloadPDF2(url,body): any {
    return this.http.post(url ,body)
  }

 

 

}

/**
 * 
 * 
 * 
 * function downloadPDF(pdf) {
const linkSource = `data:application/pdf;base64,${pdf}`;
const downloadLink = document.createElement("a");
const fileName = "abc.pdf";
downloadLink.href = linkSource;
downloadLink.download = fileName;
downloadLink.click();}

window.open("data:application/pdf;base64," + Base64.encode(out));
*/