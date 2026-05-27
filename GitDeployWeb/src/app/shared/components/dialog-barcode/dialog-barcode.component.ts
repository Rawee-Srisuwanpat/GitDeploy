import { AfterContentInit, AfterViewInit, ChangeDetectorRef, Component, Inject, Input, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FollowUpService } from 'src/app/core/services/followup.service';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { LoginService } from 'src/app/core/services/login.service';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';
import { DialogData } from '../dialog/dialog.component';




@Component({
  selector: 'app-dialog-barcode',
  templateUrl: './dialog-barcode.component.html',
  styleUrls: ['./dialog-barcode.component.css']
})


export class DialogBarCodeComponent implements OnInit  {
  @Input() items: any = Object.assign({});

  private _originalClose: Function;

 
  //barCode : string = '|' + '010553705140002 0500200461921 032000001 0'

  barCode : string = ''

  startDate:Date;

  titleText : string = ''

  text : string = ''

  constructor(
    public dialogRef: MatDialogRef<DialogBarCodeComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    

    ) { 
      this._originalClose = this.dialogRef.close
      this.dialogRef.close = this.onCloseDialog.bind(this);
    }

  ngOnInit() {

    this.setTitleText()
    this.barCode = this.data.value


    this.text = this.barCode.replace('|','');

    //this.text = this.barCode.replace('|010553705140001\n','').replace('\n01\n0','')


  }

  setTitleText() {
   

    this.titleText = 'Barcode' 
  }

 
  onClear() {
    this.ngOnInit()
    
  }


  onCloseDialog() {
    //alert('s')

    //console.log('userSelected : ',this.userSelected)

    // if(this.searchText == '')
     this._originalClose.bind(this.dialogRef)();
    // else
    // this._originalClose.bind(this.dialogRef)({data: this.userSelected});
    

  }

  

 
 

  returnValue(key :string ,value : string ,type : string) {


    const data : DialogData = { key : key , value : value ,type : type ,payload : null , detail : null}



    //this.dialogRef.close({data: data});
    this._originalClose.bind(this.dialogRef)({data: data});
  }


 
}
