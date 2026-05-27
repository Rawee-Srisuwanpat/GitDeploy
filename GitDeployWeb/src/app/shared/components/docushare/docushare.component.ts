import { ChangeDetectorRef, Component, HostListener, Input, OnInit } from '@angular/core';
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
import { DocushareService } from 'src/app/core/services/docushare.service';
import { DocushareReqDataModel, DocushareReqModel } from 'src/app/core/model/DocushareReqModel';
import { DialogPdfComponent } from '../dialog-pdf/dialog-pdf.component';
import { ArReportService } from 'src/app/core/services/ar-report.service';
import { ArReportReqModel } from 'src/app/core/model/ArReportReqModel';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import { PDFDocumentProxy } from 'ng2-pdf-viewer';
import html2pdf from 'html2pdf.js';
import { SafeResourceUrl } from '@angular/platform-browser';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';


@Component({
  selector: 'app-docushare',
  templateUrl: './docushare.component.html',
  styleUrls: ['./docushare.component.css']
})
export class DocushareComponent implements OnInit {
  @Input() items: any = Object.assign({});

  constructor(
    public dialog: MatDialog,
    private followUpService: FollowUpService,
    private dialogService: DialogService,
    private router: Router,
    private loginService: LoginService,
    private _liveAnnouncer: LiveAnnouncer,
    private http: HttpClient,
    private docushareService: DocushareService,
    private arReportService: ArReportService,
    private cd: ChangeDetectorRef,
    private snack: MatSnackBar,
    private breakpointObserver: BreakpointObserver,
  ) { }



  doc_contract_photos: any
  doc_map_house: any
  doc_other: any
  doc_field_customer: any

  doc_ar: Blob

  private pdfViewer: PDFDocumentProxy;
  // pdfSrc : SafeResourceUrl;
   urlSafe: SafeResourceUrl;

  loading = false;
  IsSuccessLoadArReport = false
  isMobile = false;

  ELEMENT_DATA: DocushareResModel[] = [];
  displayedColumns: string[] = ['Preview', 'Row_no', 'File_Name'];
  dataSource = new MatTableDataSource(this.GetAllDataInTable());


  public innerWidth: any;
  height: string = '400px'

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
    this.cd.detectChanges();

    //console.log(this.doc_contract_photos)

    // console.log(this.doc_ar)

    this.breakpointObserver
    .observe([Breakpoints.Handset])
    .subscribe(result => {
       if ( navigator.maxTouchPoints > 0 &&
            /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
              this.isMobile = result.matches;
          }else{
            this.isMobile = false
          }
    });



  }

  ngAfterViewInit() {
    // if (this.doc_ar == undefined) {
    //   this.getArReport()
    // }
    this.IsSuccessLoadArReport = true


    if (this.doc_contract_photos == undefined)
      this.GetDocushareData()

    this.cd.detectChanges();

  }

  // getArReport() {

  //   const userLogin = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
  //   const req: ArReportReqModel = {
  //     user_name: userLogin, //'Payungsak.C',
  //     contract_no: this.items?.applicationid //'0500600361367'
  //   }

  //   setTimeout(() => {
  //     this.loading = true
  //   });

  //   this.arReportService.GetArReportDoc(req).subscribe({
  //     next: (res) => {
  //       console.log(res);

  //       if (res!.status != 500) {
  //         this.doc_ar = res;


  //         setTimeout(() => {
  //           this.IsSuccessLoadArReport = true
  //           //this.createURLForPrint()
  //         });
  //       }

  //     },
  //     error: (err) => {
  //       console.error(err);
  //     },
  //     complete: () => {
  //       this.loading = false;   // ปิด loading ตรงนี้ ปลอดภัยสุด
  //     }
  //   });
  // }

  async getArReport() {

    const userLogin =
      getSessionStorage('userSession')[environment?.queryStringParams?.key1];

    const req: ArReportReqModel = {
      user_name: userLogin,
      contract_no: this.items?.applicationid
    };

    this.loading = true;

    try {
      const res = await firstValueFrom(
        this.arReportService.GetArReportDoc(req)
      );

      console.log(res);

      if (res && res.status !== 500) {
        this.doc_ar = res;
        this.IsSuccessLoadArReport = true;
        // this.createURLForPrint();
      }

    } catch (err) {
      console.error(err);
    } finally {
      this.loading = false; // ปิด loading ปลอดภัยสุด
    }
  }


  GetDocushareData() {
    const data2: DocushareReqDataModel = {
      contract_no: this.items.applicationid //'0500200228181'
    }


    const userLogin = getSessionStorage('userSession')[environment?.queryStringParams?.key1]

    const req: DocushareReqModel = {
      //user_name : 'supachai.h|adminfx|G2iOJxmBmQPHhFhL/+7+C3JSQflDl8x+ev642DrGFdQ=',
      //user_name: 'FRS|adminfx|G2iOJxmBmQPHhFhL/+7+C3JSQflDl8x+ev642DrGFdQ=',

      user_name : userLogin,
      data: data2
    }

    // this.docushareService.test()
    // return 

    this.docushareService.GetContractDoc(req).subscribe(res => {
      console.log(res)

      this.doc_contract_photos = res.result.contract.contract_photos
      this.doc_map_house = res.result.contract.map_house.map_photos
      this.doc_other = res.result.contract.other.other_photos
      this.doc_field_customer = res.result.contract.field_customer.field_photos

      //const myBuffer = this.base64ToArrayBuffer(res.result.contract.contract_photos[0].base64Img) 
      //const myBuffer = this.base64ToArrayBuffer(res.result.contract.map_house.map_photos[0].base64Img) 
      //const myBuffer = this.base64ToArrayBuffer(res.result.contract.other.other_photos[0].base64Img) 

      // const myBuffer = this.base64ToArrayBuffer(res.result.contract.field_customer.field_photos[0].base64Img) 

      //console.log(myBuffer)


      //const fileURL = window.URL.createObjectURL( new Blob([myBuffer] , { type: 'application/pdf'}));

      //window.open(fileURL , '_blank');
    })



  }

  GetAllDataInTable() {

    this.ELEMENT_DATA = [
      { preview: 'Hydrogen', file_name: 'cccc' },
      { preview: 'ccccccc', file_name: 'xxxx' },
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


  onClickPreview2(parameter: any) {
    let url = 'https://uatcbs.summitcapital.co.th/api/WelcomeKit/GetFileByContractId'


    const req = {
      "token": "36661863-ae99-435e-8a1b-4549c766ef10",
      "contractNo": "0502300368159",
      "contractDate": "2024-05-01"
    }

    this.downloadPDF2(url, req).subscribe(res => {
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


          const fileURL = window.URL.createObjectURL(new Blob([myBuffer], { type: 'application/pdf' }));

          window.open(fileURL, '_blank');
        })()



      } else {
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

  onClickPreview(parameter: any) {
    //alert(JSON.stringify(parameter))


    //let url = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'

    //window.open(url, '_blank');


    //let url = 'https://localhost:7084/api/FollowUp/GetFilePdf'

    //let url = 'https://frsmobileapi-uat.summitcapital.co.th/api/FollowUp/GetFilePdf'

    let url = `${environment.apiEndpoint}/FollowUp/GetFilePdf`


    this.downloadPDF(url).subscribe(res => {
      console.log(res)
      const fileURL = window.URL.createObjectURL(new Blob([res.body], { type: 'application/pdf' }));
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
    return this.http.post(url, null, { observe: 'response', responseType: 'arraybuffer' })
  }

  downloadPDF2(url, body): any {
    return this.http.post(url, body)
  }


  // version Ok
  onClickShowFile(type: string, file_name: string) {
    let item: any = []
    if (type == 'contract')
      item = this.doc_contract_photos.filter(z => z.name == file_name)
    else if (type == 'Other')
      item = this.doc_other.filter(z => z.name == file_name)
    else if (type == 'map')
      item = this.doc_map_house.filter(z => z.name == file_name)
    else if (type == 'xxx')
      item = this.doc_field_customer.filter(z => z.name == file_name)

    console.log(item)


    let el = document.getElementById('file1')
    console.log(el)
    // if (el instanceof HTMLEmbedElement) el.src = `data:application/pdf;base64,${item[0].base64Img}`;

    //if (el instanceof HTMLObjectElement) el.data = `data:application/pdf;base64,${item[0].base64Img}`;

    //if (el instanceof HTMLIFrameElement) el.src = `data:application/pdf;base64,${item[0].base64Img}`;

    //return

    const myBuffer = this.base64ToArrayBuffer(item[0].base64Img)

    //console.log(myBuffer)


    const fileURL = window.URL.createObjectURL(new Blob([myBuffer], { type: 'application/pdf' }));
    window.open(fileURL, '_blank');
    //window.open('https://docs.google.com/viewerng/viewer?url='+fileURL , '_self');
    // var redirectWindow = window.open(''fileURL);
    // redirectWindow.location;

  }


  openNewTab() {
    var win = window.open();

    let fileURL = 'http://docs.google.com/viewer?url=http://www.orimi.com/pdf-test.pdf&embedded=true'

    win.document.write('<iframe src="' + fileURL + '" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>')

  }

  onShowDialog(type: string, file_name: string) {

    let file_nameExport: string = '';
    let item: any = []
    if (type == 'contract') {
      item = this.doc_contract_photos.filter(z => z.name == file_name)

      file_nameExport = `${this.items?.applicationid}_App_${this.items?.data.fields.FN + ' ' + this.items?.data.fields.LN}`
    }
    else if (type == 'Other') {
      item = this.doc_other.filter(z => z.name == file_name)
      file_nameExport = `${this.items?.applicationid}_ID_${this.items?.data.fields.FN + ' ' + this.items?.data.fields.LN}`
    }
    else if (type == 'map') {
      item = this.doc_map_house.filter(z => z.name == file_name)
      file_nameExport = `${this.items?.applicationid}_Ho_${this.items?.data.fields.FN + ' ' + this.items?.data.fields.LN}`
    }
    else if (type == 'xxx') {
      item = this.doc_field_customer.filter(z => z.name == file_name)
      file_nameExport = `${this.items?.applicationid}_Oth_${this.items?.data.fields.FN + ' ' + this.items?.data.fields.LN}`
    }




    const myBuffer = this.base64ToArrayBuffer(item[0].base64Img)

    const fileURL = window.URL.createObjectURL(new Blob([myBuffer], { type: 'application/pdf' }));

    let dialogRef = this.dialog.open(DialogPdfComponent, {
      height: '100vh',
      width: '100vw',
      maxWidth: '100vw',
      data: { key: '', value: fileURL, type: '', payload: '', file_name: file_nameExport },
      autoFocus: false,
      //disableClose: false ,
      panelClass: 'no-scroll-dialog'
    });
  }

  async onShowDialogBlob(type: string, file_name: string) {

    console.log(this.doc_ar);


    const fileURL = window.URL.createObjectURL(this.doc_ar);

    let dialogRef = this.dialog.open(DialogPdfComponent, {
      height: '100vh',
      width: '100vw',
      maxWidth: '100vw',
      data: { key: '', value: fileURL, type: '', payload: '' },
      autoFocus: false,
      //disableClose: false ,
    });


  }


  openNewTab2(type: string, file_name: string) {
    let item: any = []
    if (type == 'contract')
      item = this.doc_contract_photos.filter(z => z.name == file_name)
    else if (type == 'Other')
      item = this.doc_other.filter(z => z.name == file_name)
    else if (type == 'map')
      item = this.doc_map_house.filter(z => z.name == file_name)
    else if (type == 'xxx')
      item = this.doc_field_customer.filter(z => z.name == file_name)



    const myBuffer = this.base64ToArrayBuffer(item[0].base64Img)

    const fileURL = window.URL.createObjectURL(new Blob([myBuffer], { type: 'application/pdf' }));


    var win = window.open();
    win.document.write('<object  type="application/pdf" data="' + fileURL + '" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></object>')

  }


  async onPrint() {
    console.log(this.doc_ar);
    if (this.doc_ar == undefined) {
      await this.getArReport()
      await this.createURLForPrint()
    } else {
      await this.createURLForPrint()
    }
  }

  async createURLForPrint() {
    console.log('createURLForPrint')
    const blobUrl = window.URL.createObjectURL(this.doc_ar);
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = blobUrl;
    document.body.appendChild(iframe);
    iframe.contentWindow.print();

  }

  async onDownload() {

    console.log('this.doc_ar' + this.doc_ar)
    if (this.doc_ar == undefined) {
      await this.getArReport()
      await this.createURLForDownload();
    } else {
      //await this.onDownloadViaPdfViewer();
       await this.createURLForDownload();
    }

  }


   onLoaded(pdf: PDFDocumentProxy) {
    this.pdfViewer = pdf;

    console.log('done');
    this.onDownloadViaPdfViewer();
  }


  
  async createURLForDownload() {

    console.log('createURLForDownload')
    console.log(this.doc_ar.size)
    this.urlSafe = window.URL.createObjectURL(new Blob([this.doc_ar], { type: 'application/pdf' }));

  }



  async onDownloadViaPdfViewer() {
  const u8 = await this.pdfViewer.getData();
  const blob = new Blob([u8.buffer], { type: 'application/pdf' });

  // ถ้า browser รองรับ Save As
  if ('showSaveFilePicker' in window) {
    const handle = await (window as any).showSaveFilePicker({
      suggestedName: `${this.items?.applicationid}_AR_${this.items?.data.fields.FN + '_' + this.items?.data.fields.LN}.pdf`,
      types: [
        {
          description: 'PDF Files',
          accept: { 'application/pdf': ['.pdf'] }
        }
      ]
    });

    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    this.snack.open('Save success!', 'OK', { duration: 2000 , horizontalPosition: 'right',verticalPosition: 'top', panelClass: ['snack-success'] });

  } else {
    // fallback (Safari / Firefox / iPhone)
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.items?.applicationid}_AR_${this.items?.data.fields.FN + '_' + this.items?.data.fields.LN}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
    this.snack.open('Save success!', 'OK', { duration: 2000 , horizontalPosition: 'right',verticalPosition: 'top', panelClass: ['snack-success'] });

  }
    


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