import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-dialog-add-connection-db-config',
  templateUrl: './dialog-addConnectionDbConfig.component.html',
  styleUrls: ['./dialog-addConnectionDbConfig.component.scss']
})
export class DiaLogAddConnectionDbConfigComponent implements OnInit {
  @ViewChild('dialogElem') dialogElem: ElementRef;

  title :string = 'เพิ่มข้อมูล'

  formData = {
    name: '',
    detail: ''
  };

  name: string = ''
  detail: string = 'Server=128.1.5.xxx;Database=SCAL_SIISxxx;TrustServerCertificate=True;Persist Security Info=True;User ID=sa_upd;Password=12345678'
  constructor(
    public dialogRef: MatDialogRef<DiaLogAddConnectionDbConfigComponent>
    , @Inject(MAT_DIALOG_DATA) public data: any) {
    console.log('Received data:', data);
    console.log('Received data:', data.isNew);

    if (data.isNew == '0') {

      this.title = 'View ข้อมูล'
      this.name = this.data.items.name
      this.detail = this.data.items.connectionStr
    }
  }


  ngOnInit(): void {

  }



  onDismiss(): void {
    this.dialogRef.close(false);
  }



  onSave() {

    if (this.name == '' || undefined) {
      alert('Please input db_name before save')
      return
    }

    if (this.detail == 'Server=128.1.5.xxx;Database=SCAL_SIISxxx;TrustServerCertificate=True;Persist Security Info=True;User ID=sa_upd;Password=12345678') {
      alert('Please edit data before save')
      return
    }
    this.formData.name = this.name
    this.formData.detail = this.detail
    this.dialogRef.close(this.formData); // ส่งค่ากลับ
  }

  onCancel() {
    this.dialogRef.close();
  }
}
