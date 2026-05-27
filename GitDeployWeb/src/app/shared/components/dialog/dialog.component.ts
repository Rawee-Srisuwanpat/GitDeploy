import { AfterContentInit, AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Inject, Input, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FollowUpService } from 'src/app/core/services/followup.service';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { LoginService } from 'src/app/core/services/login.service';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';


export interface DialogData {
  key: string;
  value: string;
  type : string;
  payload : any ;

  detail : any;
}

@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.css']
})


export class DialogComponent implements OnInit  {
  @Input() items: any = Object.assign({});

  private _originalClose: Function;

  dataList    : DialogData[] = []
  dataActionFromApi : DialogData[] = []
  dataResultFromApi : DialogData[] = []

  searchText = '';
  is_show_calendar : boolean = true
  is_show_list : boolean = true
  selected: Date | null;

  userSelected : DialogData

  startDate:Date;

  titleText : string = ''

  constructor(
    public dialogRef: MatDialogRef<DialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private elementRef: ElementRef<HTMLElement>
    

    ) { 
      this._originalClose = this.dialogRef.close
      this.dialogRef.close = this.onCloseDialog.bind(this);
    }


    // @HostListener('keydown', ['$event'])
    // onKeyDown(e: KeyboardEvent) {
    //   alert('key down')
    //   //this.searchText = '123'

    //   this.dataList = this.dataList.filter(z => z.value.toLowerCase().includes(this.searchText.toLowerCase()) 
    //                                         || z.key.toLowerCase().includes(this.searchText.toLowerCase()) )
    // }


    //@HostListener('keypress', ['$event'])
    //onKeyPress(e: KeyboardEvent) {
      //alert('keypress')
      //this.searchText = '123'

      // console.log('keypress : ' + e.key)
      // this.onSearch()



      // this.dataList = this.dataList.filter(z => z.value.toLowerCase().includes(this.searchText.toLowerCase()) 
      //                                       || z.key.toLowerCase().includes(this.searchText.toLowerCase()) )
    //}

   @HostListener('keyup', ['$event'])
    onKeyUp(e: KeyboardEvent) {

      //console.log(e)

      // สำคัญ
      const element = document.getElementById('inputSearch')
      element.blur();

      this.onSearch()

      element.focus();

      // ห้ามแก้


        //  const element = document.getElementById('aaaaaa123')
        //  element.click();




      //alert('key up : ' + this.searchText)

      // this.dataList = this.dataList.filter(z => z.value.toLowerCase().includes(this.searchText.toLowerCase()) 
      //                                        || z.key.toLowerCase().includes(this.searchText.toLowerCase()) )

      // const timeoutID = setTimeout(() => {
      //   console.log("Delayed for 1 second.");
      //   this.onSearch()
      //   clearTimeout(timeoutID);
      // }, 2000);
    }

  ngOnInit() {

    this.setTitleText()

    this.startDate= new Date();

    if ((this.data.value !== 'Required') && (this.data.value !== 'Optional')){

      console.log('this.data: ',this.data)


      this.searchText = this.data.key +  ' | ' + this.data.value

      // if (this.data.type == 'action') {
      //   const key = this.data.payload.filter(z => z.action_name == this.data.value)
      //   this.searchText = key[0]. action_code +  ' | ' + this.data.value
      // }else if  (this.data.type == 'result') {
      //   const key = this.data.payload.filter(z => z.result_name == this.data.value)
      //   this.searchText = key[0]. result_code +  ' | ' + this.data.value
      // }

      this.userSelected = { key : this.data.key , value : this.data.value ,type : this.data.type ,payload : this.data.payload , detail : this.data.detail}

    }


    if (this.data.type == 'action' || this.data.type == 'next_action'){
      const data : DialogData[] = []
      this.data.payload.forEach(element => {
        const data1 = { key : element.action_code , value : element.action_name , type : 'action' ,payload : [] ,detail : []}
        data.push(data1)
      });

      this.dataActionFromApi =data
      this.dataList =data

    }
    else if (this.data.type == 'result') {
      const data : DialogData[] = []
      this.data.payload.forEach(element => {
        const data1 = { key : element.result_code , value : element.result_name , type : 'result' ,payload : [] ,detail : []}
        data.push(data1)
      });

      this.dataResultFromApi =data
      this.dataList =data


    }else {
      const data : DialogData[] = []
      this.data.payload.forEach(element => {
        const data1 = { key : element.code , value : element.value , type : this.data.type ,payload : [] ,detail : [] }
        data.push(data1)
      });

      this.dataActionFromApi =data
      this.dataList =data

    }
      

    


    if (this.data.type == 'next_action_date' || this.data.type ==  'promise_date') {
      this.is_show_calendar = true
      this.is_show_list  = false
    }else {
      this.is_show_calendar = false 
      this.is_show_list  = true
    }

    


  }

  setTitleText() {
    if (this.data.type == 'action') this.titleText = 'Action Code'
    if (this.data.type == 'result') this.titleText = 'Result Code'
    if (this.data.type == 'next_action') this.titleText = 'Next Action Code'
    if (this.data.type == 'next_action_date') this.titleText = 'Next Action Date'
    if (this.data.type == 'Delinquency_Reason') this.titleText = 'Delinquency Reason'

    if (this.data.type == 'ModeOfContact') this.titleText = 'Mode Of Contact'
    if (this.data.type == 'PlaceOfContact') this.titleText = 'Place Of Contact'
    if (this.data.type == 'PartyContacted') this.titleText = 'Party Contacted'

    if (this.data.type == 'promise_date') this.titleText = 'Promise Date' 
  }

  onSearch() {

    if (this.data.value != 'next_action_date') {
      
      if (this.searchText == '') {
        this.onClear()
        return
      }

      if (this.searchText != '') {
      this.dataList = this.dataList.filter(z => z.value?.toLowerCase().includes(this.searchText.toLowerCase()) 
                                            || z.key?.toLowerCase().includes(this.searchText.toLowerCase()) )
      }

    }
  }

  test() {
    alert('1')
  }

  valuechange(newValue) {


    
    //console.log('onInputChange')
    //alert('1')
    this.onSearch()

  }

  onClear() {
    this.ngOnInit()
    switch (this.data.type) {
      case 'action' : 
        this.dataList = this.dataActionFromApi
        break
      case 'result' : 
        this.dataList = this.dataResultFromApi
        break
      default : 
      this.dataList = this.dataActionFromApi
        break

    }

    this.searchText = ''
    this.selected = null
  }


  onCloseDialog() {
    //alert('s')

    //console.log('userSelected : ',this.userSelected)

    if(this.searchText == '')
    this._originalClose.bind(this.dialogRef)();
    else
    this._originalClose.bind(this.dialogRef)({data: this.userSelected});
    

  }

  

 
 

  returnValue(key :string ,value : string ,type : string) {


    const data : DialogData = { key : key , value : value ,type : type ,payload : this.dataResultFromApi , detail : null}

    this.userSelected = data


    //this.dialogRef.close({data: data});
    this._originalClose.bind(this.dialogRef)({data: data});
  }

  onSelect(event){
    //console.log(event);
    //this.selected= event;
    this.searchText = this.selected.toLocaleDateString('en-GB')

    this.userSelected = { key : this.data.key , value : this.selected.toLocaleDateString('en-GB') ,type :  this.data.type ,payload : this.data.payload , detail : this.data.detail}

    this.onClickSetDate()
  }

  onClickSetDate() {

    if (this.searchText.length > 10 || this.searchText.length < 10) {
      //console.log('over')
      this.returnValue('0','01/01/1900','next_action_date')
      return
    }

    let dateInput = this.parseDate(this.searchText)
    

    if (dateInput != null) {
      //console.log('ok')
      this.returnValue('0',this.searchText ,'next_action_date')
    }else {
      // console.log('not ok')
      this.returnValue('0','01/01/1900' ,'next_action_date')
    }
    //this.selected.toLocaleDateString('en-GB')

  }

  parseDate(str) {
    var m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

    if ( m[3] < 1900) return null
    if ( m[2]-1 > 11) return null
    if ( m[1] > 31)   return null

    if (  m[2] == 2 &&  m[1] > 29) return null

    const month30 = [4,6,9,11]


    let is_month30 = month30.filter(z => {
      return z == m[2]
    })

    if (is_month30.length != 0 && m[1] > 30) return null

    if (m[2] == 2) {
      if (m[3] % 4 != 0)
        if (m[1] > 28)
          return null
    }



    return (m) ? new Date(m[3], m[2]-1, m[1]) : null;
  }

 
}
