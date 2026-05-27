import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-dailog-list-item',
  templateUrl: './dailog-list-item.component.html',
  styleUrls: ['./dailog-list-item.component.scss']
})
export class DialogListItemComponent implements OnInit {
  @ViewChild('dialogElem') dialogElem: ElementRef;
  lists: any = [];
  templists: any = [];
  selected: any;

  productInfo:any = []
  constructor(
    private dialogRef: MatDialogRef<DialogListItemComponent>,
    @Inject(MAT_DIALOG_DATA) private data: any
  ) { }

  ngOnInit() {
    if (this.data){
      this.lists = this.data;
      this.templists = this.lists;
    }
  }

  onClose() {
    this.dialogRef.close({value: null});
  }

  clickOutside(event) {
    if (!this.dialogElem.nativeElement.contains(event.target)) {
      this.dialogRef.close(null);
    }
  }

  selectedVal(item) {
    this.dialogRef.close(item);
  }

  filter(event) {
    if (event.target.value)
      this.templists = this.lists.filter(data => data.text.indexOf(event.target.value) !== -1 )
    else
      this.templists = this.lists
  }
}
