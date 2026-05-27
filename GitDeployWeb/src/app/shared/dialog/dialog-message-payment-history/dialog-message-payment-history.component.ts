import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-dialog-message-payment-history.component',
  templateUrl: './dialog-message-payment-history.component.html',
  styleUrls: ['./dialog-message-payment-history.component.scss']
})
export class DiaLogMessagePaymentHistoryComponent implements OnInit {
  @ViewChild('dialogElem') dialogElem: ElementRef;
  action:string = 'alert';
  title: string = this.data.title;
  description: string = this.data.message;

  description2: string = this.data.message2;

  description3: string = this.data.message3;
  btnText: string = "Ok";
  btnCancel:string = 'Cancel';
  btnConfirm:string = this.btnText;
  IsdisableDismiss = false

  constructor(
    public dialogRef: MatDialogRef<DiaLogMessagePaymentHistoryComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit(): void {
    if (this.data?.option?.disableDismiss)
      this.IsdisableDismiss = true;
  }

  // onConfirm(): void {
  //   this.dialogRef.close(true);
  // }

  onDismiss(): void {
    this.dialogRef.close(false);
  }

  // onClose(status:boolean =true) {
  //   this.dialogRef.close(false);
  // }

  clickOutside(event) {
    // if (!this.dialogElem.nativeElement.contains(event.target)) {
    //   this.dialogRef.close(null);
    // }
  }
}
