import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
declare const $: any;

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './dialog-confirm.component.html',
  styleUrls: ['./dialog-confirm.component.scss']
})
export class DiaLogComfirmComponent {
  @ViewChild('dialogElem') dialogElem: ElementRef;
  title: string;
  message: string;

  constructor(public dialogRef: MatDialogRef<DiaLogComfirmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogModel) {
    this.title = data.title;
    this.message = data.message;
  }

  clickOutside(event) {
    if (!this.dialogElem.nativeElement.contains(event.target)) {
      this.dialogRef.close(null);
    }
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onDismiss(): void {
    this.dialogRef.close(false);
  }
}

/**
 * Class to represent confirm dialog model.
 *
 * It has been kept here to keep it as part of shared component.
 */
export class ConfirmDialogModel {

  constructor(public title: string, public message: string) {
  }
}
