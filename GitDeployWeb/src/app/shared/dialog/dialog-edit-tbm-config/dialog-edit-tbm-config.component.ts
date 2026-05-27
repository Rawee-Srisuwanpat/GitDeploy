import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-dialog-add-group-detail',
  templateUrl: './dialog-edit-tbm-config.component.html',
  styleUrls: ['./dialog-edit-tbm-config.component.scss']
})
export class DialogEditTbmConfigComponent implements OnInit {
  @ViewChild('dialogElem') dialogElem: ElementRef;

  title :string = 'เพิ่มข้อมูล'

  formData = {
    name: '',
    detail: ''
  };

  mode_status_dialog: string = ''
  mode_RunOneTime_dialog: string = ''

  name: string = ''
  detail: string = 'Server=128.1.5.xxx;Database=SCAL_SIISxxx;TrustServerCertificate=True;Persist Security Info=True;User ID=sa_upd;Password=12345678'
  constructor(
    public dialogRef: MatDialogRef<DialogEditTbmConfigComponent>
    , @Inject(MAT_DIALOG_DATA) public data: any) {
    console.log('Received data:', data);
    console.log('Received data:', data.isNew);

    if (data.isNew == '0') {

      this.title = 'แก้ไขข้อมูล'
      this.name = this.data.items
      //this.detail = this.data.items
    }
  }


  ngOnInit(): void {

  }



  onDismiss(): void {
    this.dialogRef.close(false);
  }

  isModeDisable: boolean = false
  onModeChange(event: any) {

    if (this.mode_status_dialog == 'inActive') {
      this.mode_RunOneTime_dialog = ''
      this.isModeDisable = true
    }

    if (this.mode_status_dialog == 'active') {
      this.isModeDisable = false
    }

  }



  onSave() {

    if (this.mode_status_dialog == undefined || this.mode_status_dialog == '') {
      alert('โปรดเลือก status active or inactive');
      return
    }

    if (this.mode_status_dialog == 'active' && (this.mode_RunOneTime_dialog == undefined || this.mode_RunOneTime_dialog == '')) {
      alert('โปรดเลือก status Run One Time or Run multi Time');
      return
    }

   
    this.formData.name = this.mode_status_dialog
    this.formData.detail = this.mode_RunOneTime_dialog
    this.dialogRef.close(this.formData); // ส่งค่ากลับ
  }

  onCancel() {
    this.dialogRef.close();
  }
}
