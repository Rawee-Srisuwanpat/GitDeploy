import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-dailog-show-img',
  templateUrl: './dailog-show-img.component.html',
  styleUrls: ['./dailog-show-img.component.scss']
})
export class DialogShowImageComponent implements OnInit {
  @ViewChild('dialogElem') dialogElem: ElementRef;

  constructor(
    private dialogRef: MatDialogRef<DialogShowImageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
  }

  clickOutside(event) {
    if (!this.dialogElem.nativeElement.contains(event.target)) {
      this.dialogRef.close();
    }
  }
}
