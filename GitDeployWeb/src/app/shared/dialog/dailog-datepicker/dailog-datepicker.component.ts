import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
declare const $: any;

@Component({
  selector: 'app-dailog-datepicker',
  templateUrl: './dailog-datepicker.component.html',
  styleUrls: ['./dailog-datepicker.component.scss']
})
export class DialogDatepickerComponent implements OnInit, AfterViewInit {
  @ViewChild('dialogElem') dialogElem: ElementRef;
  date_data: any = null 
  show = false
  Isshowcalendar = false;

  constructor(
    private dialogRef: MatDialogRef<DialogDatepickerComponent>,
    @Inject(MAT_DIALOG_DATA) private data: any
  ) { }

  ngOnInit() {}

  ngAfterViewInit() {
    setTimeout(() => {
      this.show = true
    }, 50);
  }

  onSelect(event) {
    this.date_data = event
    this.Isshowcalendar = false;
  }

  showCalendar() {
    this.Isshowcalendar = true;
  }

  clickOutside(event) {
    if (!this.dialogElem?.nativeElement?.contains(event.target)) {
      this.dialogRef.close(this.date_data || null);
    }
  }
}
