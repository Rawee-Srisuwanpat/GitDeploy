import { AfterViewInit, Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { DialogVisitedComponent } from '../dialog-visited/dialog-visited.component';
import { MatDialog } from '@angular/material/dialog';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';
import { ArReportReqModel } from 'src/app/core/model/ArReportReqModel';
import { ArReportService } from 'src/app/core/services/ar-report.service';
import { DialogPdfComponent } from '../dialog-pdf/dialog-pdf.component';

@Component({
  selector: 'app-follow-up-history',
  templateUrl: './follow-up-history.component.html',
  styleUrls: ['./follow-up-history.component.css']
})

export class FollowUpHistoryComponent implements OnInit, AfterViewInit {
  @Input() items: any = [];
  @Input() fields: any = [];
  displayedColumns: string[] = ['AC', 'DTA', 'RCD', 'NA', 'DNA', 'RMK'];
  dataSource: any = [];

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true })
  sort: MatSort = new MatSort;
  regExdate = '/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/g';

  doc_ar: Blob
   loading = false;
   contract_no : string
   contract_name : string

  constructor(private dialog: MatDialog,
    private arReportService: ArReportService,
  ) { }

  ngOnInit() {
    console.log(this.items);
    console.log(this.fields);
    this.contract_no = this.fields.LANO
    this.contract_name = this.fields.FN + '_' + this.fields.LN 
    this.items = this.items?.filter(data => data?.id == 'followupgrid').map(data => {
      //this.contract_no = data?.fields.ICONTACTNO
      //this.contract_name = this.fields.FN + '_' + this.fields.LN 
      return {
        ...data?.fields,
        ...{
          DTA: this.tranformDate(data?.fields?.DTA) || null,
          DNA: this.tranformDate(data?.fields?.DNA) || null
        }
      }
    }).sort((o1, o2) => o2.DTA - o1.DTA);
    this.dataSource = new MatTableDataSource(this.items)

   

  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.dataSource.sort = this.sort;
      this.paginator.pageSize = 10;
      this.dataSource.paginator = this.paginator;
      // this.dataSource.sortingDataAccessor = (item: FollowUp, property) => {
      //   switch (property) {
      //     case 'DTA':
      //        return new Date(item.DTA); 
      //     default: return item[property];
      //   }
      // };
    }, 10);
  }

  tranformDate(date) {
    const splitData = date?.split('/');
    return new Date(splitData?.[2], splitData?.[1] - 1, splitData?.[0]).getTime()
  }

  onClickInfo(row: any) {
    //console.log('Info clicked:', row);
    // ทำอย่างอื่น เช่น เปิด modal แสดงรายละเอียด
    const dialogRef = this.dialog.open(DialogVisitedComponent, {
      width: '80vw',      // กว้างเต็ม viewport
      height: '100vh',     // สูงเต็ม viewport
      maxWidth: '100vw',   // ป้องกัน Angular Material จำกัด max-width
      panelClass: 'full-dialog',
      data: {
        message: 'นี่คือข้อความ popup ของคุณ',
        contractNo: row.ICONTACTNO,
        contractName: '',
        contractDate: '',
        Remarks: row.RMK,
      } // ส่งข้อมูลเข้า popup
    });

    // dialogRef.afterOpened().subscribe(() => {
    //   dialogRef.componentInstance.fixMap();
    // });
  }

  openMap(row: any) {
    console.log('Open map for:', row);
    // ตัวอย่าง: เปิด Google Maps ด้วย latitude/longitude
    const lat = row.latitude;
    const lng = row.longitude;
    //comgooglemaps://?q=13.7563,100.5018&zoom=14&views=traffic
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  }

  async onShowDialogBlob(type: string, file_name: string) {
    
    let fileURL = ''
    if (this.doc_ar == null)
      fileURL = null;
    else
      fileURL = window.URL.createObjectURL(this.doc_ar);
    
    console.log(this.doc_ar)

    let file_nameExport = `${this.contract_no}_Followup_${this.contract_name}`
    console.log('file_nameExport :' + file_nameExport)

    let dialogRef = this.dialog.open(DialogPdfComponent, {
      height: '100vh',
      width: '100vw',
      maxWidth: '100vw',
      data: { key: '', value: fileURL, type: '', payload: '', file_name :file_nameExport  },
      autoFocus: false,
      //disableClose: false ,
    });


  }

  async getContractNote() {
    const userLogin = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
    console.log(userLogin)
    //console.log(this.contract_no)
    const req: ArReportReqModel = {
      user_name: userLogin, //'Payungsak.C',
      contract_no: this.contract_no //this.items?.applicationid //'0500600361367'
    }
    this.loading = true
    this.arReportService.GetContractNoteReportDoc(req).subscribe({
      next: (res) => {
        console.log(res);
        if (res === null || res === undefined) {
          console.log('API ตอบ 204 No Content');
          this.onShowDialogBlob('', '')
        }else{
            this.doc_ar = res;
            this.onShowDialogBlob('', '')
        }
      },
      error: (err) => {
        console.error(err);
      },
      complete: () => {
         this.loading = false;   // ปิด loading ตรงนี้ ปลอดภัยสุด
      }
    });

  }

  async onPrint() {

    if (this.doc_ar == undefined)
       this.getContractNote();
    else
      this.onShowDialogBlob('', '')
  }

  async onDownload() {
    // const u8 = await this.pdfViewer.getData();
    // const blob = new Blob([u8.buffer], { type: 'application/pdf' });

    // // ถ้า browser รองรับ Save As
    // if ('showSaveFilePicker' in window) {
    //   const handle = await (window as any).showSaveFilePicker({
    //     suggestedName: 'document.pdf',
    //     types: [
    //       {
    //         description: 'PDF Files',
    //         accept: { 'application/pdf': ['.pdf'] }
    //       }
    //     ]
    //   });

    //   const writable = await handle.createWritable();
    //   await writable.write(blob);
    //   await writable.close();
    //   this.snack.open('Save success!', 'OK', { duration: 2000 });

    // } else {
    //   // fallback (Safari / Firefox / iPhone)
    //   const url = window.URL.createObjectURL(blob);
    //   const link = document.createElement('a');
    //   link.href = url;
    //   link.download = 'document.pdf';
    //   link.click();
    //   URL.revokeObjectURL(url);
    // }
  }
}
