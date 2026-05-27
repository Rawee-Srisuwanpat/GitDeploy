import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, ElementRef, Inject, Input, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PDFDocumentProxy } from 'ng2-pdf-viewer';




export interface DialogPdfData {
  key: string;
  value: string;
  type: string;
  payload: any;

  file_name : string;

}

@Component({
  selector: 'app-dialog-pdf',
  templateUrl: './dialog-pdf.component.html',
  styleUrls: ['./dialog-pdf.component.css']
})


export class DialogPdfComponent implements OnInit {


  private pdfViewer: PDFDocumentProxy;
  isPdfLoaded = false;

  @ViewChild("pdf") pdf: ElementRef

  @Input() items: any = Object.assign({});

  private _originalClose: Function;

  dataList: DialogPdfData[] = []


  urlSafe: SafeResourceUrl;
  isMobile = false;


  constructor(
    public dialogRef: MatDialogRef<DialogPdfComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogPdfData,
    private elementRef: ElementRef<HTMLElement>,
    public sanitizer: DomSanitizer ,
    private snack: MatSnackBar,
    private breakpointObserver: BreakpointObserver,


  ) {
    this._originalClose = this.dialogRef.close
    this.dialogRef.close = this.onCloseDialog.bind(this);
  }


  onLoaded(pdf: PDFDocumentProxy) {
    this.pdfViewer = pdf;
    this.isPdfLoaded = true;
  }



  ngOnInit() {

    let url2 = 'http://frsmobile-uat.summitcapital.co.th/assets/pdf/dummy.pdf'
    let url = `http://docs.google.com/viewer?url=${url2}&embedded=true`
    //this.urlSafe= this.sanitizer.bypassSecurityTrustResourceUrl('http://docs.google.com/viewer?url=https://frsmobile-uat.summitcapital.co.th/assets/pdf/dummy.pdf&embedded=true');

    this.urlSafe = this.sanitizer.bypassSecurityTrustResourceUrl('https://frsmobile-uat.summitcapital.co.th/assets/pdf/dummy.pdf');

    //this.urlSafe= 'https://vadimdez.github.io/ng2-pdf-viewer/assets/pdf-test.pdf'

    this.urlSafe = this.data.value
    //this.urlSafe= this.sanitizer.bypassSecurityTrustResourceUrl(this.data.value);
    //alert(this.data.value)
    console.log('aaaa : ' + this.data.value)
    if (this.data.value != null)
      this.isPdfLoaded = true

    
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

    // let doc = this.pdf.nativeElement.contentDocument  || this.pdf.nativeElement.contentWindow 

    // doc.open();
    // //doc.write(content);
    // doc.close();

    // alert(this.data.value)


  }



  onCloseDialog() {
    this._originalClose.bind(this.dialogRef)();
  }

  onPrint() {
    // window.print();

    this.pdfViewer.getData().then((u8) => {
      let blob = new Blob([u8.buffer], {
        type: 'application/pdf'
      });

      const blobUrl = window.URL.createObjectURL((blob));
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = blobUrl;
      document.body.appendChild(iframe);
      iframe.contentWindow.print();
    });

  }

  async onDownload() {
  const u8 = await this.pdfViewer.getData();
  const blob = new Blob([u8.buffer], { type: 'application/pdf' });

  // ถ้า browser รองรับ Save As
  if ('showSaveFilePicker' in window) {
    const handle = await (window as any).showSaveFilePicker({
      suggestedName: `${this.data.file_name}.pdf`,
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
    link.download = `${this.data.file_name}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
    this.snack.open('Save success!', 'OK', { duration: 2000 , horizontalPosition: 'right',verticalPosition: 'top', panelClass: ['snack-success'] });

  }
}







  returnValue(key: string, value: string, type: string) {


    const data: DialogPdfData = { key: key, value: value, type: type, payload: '' , file_name:''}

    //this.userSelected = data


    //this.dialogRef.close({data: data});
    this._originalClose.bind(this.dialogRef)({ data: data });
  }




}
