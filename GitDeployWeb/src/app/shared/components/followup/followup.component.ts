import { Component, HostListener, Input, OnInit } from '@angular/core';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { LoginService } from 'src/app/core/services/login.service';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';
import { DialogComponent, DialogData } from '../dialog/dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { FollowUpService } from 'src/app/core/services/followup.service';
import { FollowUpReqModel } from 'src/app/core/model/FollowUpReqModel';
import { DialogService } from 'src/app/core/services/dialog.service';
import { Router } from '@angular/router';
import { AddContactNote, ContactNoteCentralizationModel } from 'src/app/core/model/contactNoteCentralization';
import { ContactNoteCentralizationLoginModel, Login } from 'src/app/core/model/ContactNoteCentralizationLoginModel';

@Component({
  selector: 'app-followup',
  templateUrl: './followup.component.html',
  styleUrls: ['./followup.component.css']
})
export class FollowupComponent implements OnInit {
  @Input() items: any = Object.assign({});

  constructor(
    public dialog: MatDialog,
    private followUpService : FollowUpService ,
    private dialogService: DialogService,
    private router: Router,
    private loginService: LoginService ,
    ) { }


  actionValue : DialogData = { key : '0' , value : 'Required' , type : 'action' , payload : [] ,detail : [] }
  resultValue : DialogData = { key : '0' , value : 'Required' , type : 'result' , payload : [] ,detail : [] }
  nextActionValue : DialogData = { key : '0' , value : 'Optional'  , type : 'next_action' , payload : [] ,detail : []}
  nextActionDateValue : DialogData = { key : '0' , value : 'Optional' , type : 'next_action_date'  , payload : []  ,detail : []}

  Delinquency_Reason :DialogData = { key : '0' , value : 'Optional' , type : 'Delinquency_Reason', payload : [] ,detail : [] }
  Remarks :string = ''

  ModeOfContact : DialogData = { key : '0' , value : 'Required' , type : 'ModeOfContact' , payload : [] ,detail : []}
  PlaceOfContact : DialogData = { key : '0' , value : 'Required' , type : 'PlaceOfContact' , payload : [] ,detail : []}
  PartyContacted : DialogData = { key : '0' , value : 'Required' ,type : 'PartyContacted' , payload : []  ,detail : []}

  ContactNumber :string = ''

  Promise_Date : DialogData = { key : '0' , value : 'Required' , type : 'promise_date'  , payload : [] ,detail : []}
  Promise_Amount :string = ''


  action_detail : any = []
  result_detail : any  =[]

  isShow_Promise_to_pay : boolean = false

  resultCode_toShowPTP : any = []

  public innerWidth: any;
  height : string = '400px'

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.innerWidth = window.innerWidth;

    if (this.innerWidth >= 640)
        this.height = '600px'
    else
        this.height = '400px'

  }


  ngOnInit() {

    console.log(this.items)
    this.innerWidth = window.innerWidth;
    this.getDataActionFromApi()
   
  }

  getDataActionFromApi() {
    this.followUpService.getDropDownListMaster(null).subscribe(res => {
      //console.log(res)
      //const data : DialogData[] = []

      // res.payload.forEach(element => {
      //   const data1 : DialogData = { key : element.action_code , value : element.action_name , type : 'action' ,payload : }
      //   data.push(data1)
        
      // });

      this.action_detail = res.payload_action_code_detail
      this.result_detail = res.payload_result_code_detail


      this.actionValue.payload = res.payload_action_code 
      this.nextActionValue.payload = res.payload_action_code

      this.resultValue.payload = res.payload_result_code
      this.Delinquency_Reason.payload = res.payload_delinquency_reason
      this.ModeOfContact.payload = res.payload_mode_of_contact
      this.PlaceOfContact.payload = res.payload_place_of_contact
      this.PartyContacted.payload = res.payload_party_contacted

      this.resultCode_toShowPTP =  res.payload_result_code.filter(z => {

        return z.PTPOptionYN == 'Y'
      })

      //console.log(this.resultCode_toShowPTP)
    })

  }


  onShowDialog(key :string,value :string , type : string) {

    let payload = {}
    switch (type) {
      case 'action' : 
          if (this.resultValue.key == '0') // ไม่ได้เลือก result 
          {
            payload = this.actionValue.payload 
          }else {
           
            let tmp2 =[]
            let tmp3 = this.result_detail.filter(z => z.result_code == this.resultValue.key && z.r_system_code == '18CBE0CC-368E-4A76-96BB-39386542AA55')

            //alert(JSON.stringify(tmp3))
            this.actionValue.payload.forEach(z => {

              if (tmp3.filter(x => x.action_code == z.action_code ).length > 0) //FRS
                tmp2.push(z);

            })
            payload = tmp2

          }
          //payload = this.actionValue.payload  
          break;
      case 'result' :
          if (this.actionValue.key == '0') // ไม่ได้เลือก action
            payload = this.resultValue.payload 
          else{
              let tmp2 =[]
              let tmp3 = this.action_detail.filter(z => z.action_code == this.actionValue.key && z.a_system_code == '18CBE0CC-368E-4A76-96BB-39386542AA55')
              this.resultValue.payload.forEach(z => {

                if (tmp3.filter(x => z.result_code == x.result_code).length > 0)
                  tmp2.push(z);

              })
              payload = tmp2
             // alert(JSON.stringify(tmp2))
          }
          //payload = this.resultValue.payload 
          break;
      case 'next_action' :
          payload = this.nextActionValue.payload   
          break;
      case 'next_action_date' :
          payload = this.nextActionDateValue.payload   
          break;
      case 'Delinquency_Reason' :
          payload = this.Delinquency_Reason.payload   
        break;
      case 'ModeOfContact' :
          payload = this.ModeOfContact.payload   
        break;
      case 'PlaceOfContact' :
        payload = this.PlaceOfContact.payload   
        break;
      case 'PartyContacted' :
        payload = this.PartyContacted.payload   
        break;
      case 'promise_date' : 
        payload = this.Promise_Date.payload
        break;

    }

    if (this.innerWidth >= 640)
        this.height = '600px'
    //     this.height = '65%'
    

    let dialogRef = this.dialog.open(DialogComponent, {
      height: this.height, //this.height , //'400px',
      width: '600px',
      data: {key: key, value: value , type : type ,payload : payload},
      autoFocus: false,
      // disableClose: true ,
    });

    dialogRef.afterClosed().subscribe(result => {
      //console.log('result :' , result)
      if (!result) {

        switch (type) {
          case 'action' : 
              this.actionValue  = { key : '0' , value : 'Required' , type : 'action' ,payload : this.actionValue.payload , detail : this.actionValue.detail}
              break;
          case 'result' :
              this.resultValue  = { key : '0' , value : 'Required'  , type : 'result' ,payload : this.resultValue.payload , detail : this.resultValue.detail }
              break;
          case 'next_action' :
              this.nextActionValue  = { key : '0' , value : 'Optional'  , type : 'next_action' ,payload : this.nextActionValue.payload , detail : this.nextActionValue.detail }

              if (this.nextActionDateValue.value == 'Required')
                this.nextActionDateValue  = { key : '0' , value : 'Optional'  , type : 'next_action_date'  ,payload : this.nextActionDateValue.payload , detail : this.nextActionDateValue.detail }
              break;
          case 'next_action_date' :
              this.nextActionDateValue  = { key : '0' , value : 'Optional'  , type : 'next_action_date'  ,payload : this.nextActionDateValue.payload , detail : this.nextActionDateValue.detail}
              if (this.nextActionValue.value == 'Required')
                this.nextActionValue  = { key : '0' , value : 'Optional'  , type : 'next_action'  ,payload : this.nextActionValue.payload , detail : this.nextActionValue.detail}
              break;
          case 'Delinquency_Reason' :
            this.Delinquency_Reason  = { key : '0' , value : 'Optional'  , type : 'Delinquency_Reason' ,payload : this.Delinquency_Reason.payload , detail : this.Delinquency_Reason.detail }
            break;
          case 'ModeOfContact' :
            this.ModeOfContact  = { key : '0' , value : 'Required'  , type : 'ModeOfContact' ,payload : this.ModeOfContact.payload , detail : this.ModeOfContact.detail}
            break;
          case 'PlaceOfContact' :
            this.PlaceOfContact  = { key : '0' , value : 'Required'  , type : 'PlaceOfContact'  ,payload : this.PlaceOfContact.payload , detail : this.PlaceOfContact.detail}
            break;
          case 'PartyContacted' :
            this.PartyContacted  = { key : '0' , value : 'Required'  , type : 'PartyContacted'  ,payload : this.PartyContacted.payload , detail : this.PartyContacted.detail}
            break;
          case 'promise_date' :
              this.Promise_Date  = { key : '0' , value : 'Required'  , type : 'promise_date'  ,payload : this.Promise_Date.payload , detail : this.Promise_Date.detail}
              break;

        }

      }
      else {

        switch (type) {
          case 'action' : 
              this.actionValue  = { key : result?.data.key  , value : result?.data.value , type : 'action' ,payload : this.actionValue.payload  , detail : this.actionValue.detail }
              break;
          case 'result' :
              this.resultValue  = { key : result?.data.key  , value : result?.data.value  , type : 'result' ,payload : this.resultValue.payload , detail : this.resultValue.detail}
              break;
          case 'next_action' :
              this.nextActionValue  = { key : result?.data.key  , value : result?.data.value  , type : 'next_action' ,payload : this.nextActionValue.payload , detail : this.nextActionValue.detail }

              if (this.nextActionDateValue.value == 'Optional')
                  this.nextActionDateValue  = { key : '0' , value : 'Required'  , type : 'next_action_date'  ,payload : this.nextActionDateValue.payload ,  detail : this.nextActionDateValue.detail}
              break;
          case 'next_action_date' :
              this.nextActionDateValue  = { key : result?.data.key  , value : result?.data.value  , type : 'next_action_date' ,payload : this.nextActionDateValue.payload , detail : this.nextActionDateValue.detail}
              if (this.nextActionValue.value == 'Optional')
                this.nextActionValue  = { key : '0' , value : 'Required'  , type : 'next_action'  ,payload : this.nextActionValue.payload ,  detail : this.nextActionValue.detail}
              break;
          case 'Delinquency_Reason' :
            this.Delinquency_Reason  = { key : result?.data.key  , value : result?.data.value  , type : 'Delinquency_Reason' ,payload : this.Delinquency_Reason.payload ,detail : this.Delinquency_Reason.detail }
            break;
          case 'ModeOfContact' :
            this.ModeOfContact  = { key : result?.data.key  , value : result?.data.value  , type : 'ModeOfContact' ,payload : this.ModeOfContact.payload , detail : this.ModeOfContact.detail}
            break;
          case 'PlaceOfContact' :
            this.PlaceOfContact  = { key : result?.data.key  , value : result?.data.value  , type : 'PlaceOfContact' ,payload : this.PlaceOfContact.payload , detail : this.PlaceOfContact.detail}
            break;
          case 'PartyContacted' :
            this.PartyContacted  = { key : result?.data.key  , value : result?.data.value  , type : 'PartyContacted' ,payload : this.PartyContacted.payload , detail : this.PartyContacted.detail}
            break;
          case 'promise_date' :
            this.Promise_Date  = { key : result?.data.key , value : result?.data.value  , type : 'promise_date'  ,payload : this.Promise_Date.payload , detail : this.Promise_Date.detail }
            break;

        }

      }

      console.log(this.resultValue.key)
      console.log(this.resultCode_toShowPTP)

      let isExists = this.resultCode_toShowPTP.filter(z => z.result_code == this.resultValue.key)

      //console.log('aaaa:',isExists.length)
      //if(this.resultValue.key == 'PTP') {
      if( isExists.length >0 ) {
        this.isShow_Promise_to_pay = true

        if (this.Promise_Amount == '')
          this.Promise_Amount = this.items?.data?.fields?.ODAMT
      }else {
        this.isShow_Promise_to_pay = false
      }
    });
  }

  onSaveData() {
   

    if (this.actionValue.key == '0') {
      this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก Action Code` })
      return;
    }
    if (this.resultValue.key == '0') {
      this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก Result Code` })
      return;
    }

    if (this.Remarks == '') {
      this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณากรอกข้อมูล Remarks` })
      return;
    }

    if (this.Remarks.length > 1000) {
      this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณากรอกหมายเหตุไม่เกิน 1000 ตัวอักษร` })
      return;
    }

    let isExists = this.resultCode_toShowPTP.filter(z => z.result_code == this.resultValue.key)
    //if (this.resultValue.value == 'PTP') {
    if( isExists.length >0 ) {

      if (this.Promise_Date.value == 'Required'){
        this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก PTP Date` })
        return;
      }

      if (this.Promise_Amount == ''){
        this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก PTP Amount` })
        return;
      }

      if (this.Promise_Amount < this.items?.data?.fields?.ODAMT) {
        this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `เนื่องจากกรอกยอดค้างชำระน้อยกว่า ${this.items?.data?.fields?.ODAMT} บาท ที่กำหนด` })
        return;
      }
    }

    if (this.nextActionValue.value == 'Required' ) {
        this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `โปรดใส่ข้อมูล Next Action ` })
        return;
    }

    if (this.nextActionDateValue.value == 'Required') {
        this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `โปรดใส่ข้อมูล Next Action Date` })
        return;
    }

    // if ((this.Delinquency_Reason.key == '0') || (this.Delinquency_Reason.key == '5')){
    //   this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก Delinquency Reason` })
    //   return;
    // }

    if ((this.ModeOfContact.key == '0') ||  (this.ModeOfContact.key == '6')) {
      this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก Mode Of Contact` })
      return;
    }

    if ((this.PlaceOfContact.key == '0') ||   (this.PlaceOfContact.key == '7')) {
      this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก Place Of Contact` })
      return;
    }

    if ((this.PartyContacted.key == '0') || (this.PartyContacted.key == '8')) {
      this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: `กรุณาเลือก Party Contacted` })
      return;
    }


    // console.log(this.actionValue)
    // console.log(this.resultValue)
    // console.log(this.items)

    this.loginService.getPosition().then(pos => {
      // let lat = pos.lat
      // let long = pos.lng
      let isExists = this.resultCode_toShowPTP.filter(z => z.result_code == this.resultValue.key)
      const req : FollowUpReqModel = {
        contract_no : this.items?.applicationid,
        Action : this.actionValue.key,
        Result : this.resultValue.key,
        NextAction : this.nextActionValue.key,
        NextActionDate : this.nextActionDateValue.value ,
        DelinquencyReason : this.Delinquency_Reason.key ,
        Remarks : this.Remarks,
        ModeOfContact : this.ModeOfContact.key,
        PlaceOfContact : this.PlaceOfContact.key ,
        PartyContacted : this.PartyContacted.key ,
        ContactNumber : this.ContactNumber,
        Geo : pos.lat + ',' + pos.lng,
        SubDistrict : '',
        District : '',
        Province : '',
        ZipCode : '',
        Create_By : getSessionStorage('userSession')[environment?.queryStringParams?.key1],

        PTP_DT : (isExists.length >0) ? this.followUpService.ConvertDateFormat(this.Promise_Date.value) : '1900-01-01 00:00:00',
        PTP_AMT : (this.Promise_Amount == '') ? '0.0' : this.Promise_Amount ,
        OS_AMT  : this.items?.data?.fields?.OSAMT,
        OD_AMT  : this.items?.data?.fields?.ODAMT,
      }
      this.followUpService.saveFollowUp(req).subscribe(z => {
        if (z.status_code == '00')
        {
          let contactNote_id = z?.['payload'][0].contact_id;
          const noteReq : AddContactNote = this.createNoteRequest()
          noteReq.REF_ID = contactNote_id
          this.loginContactNoteCentralization(noteReq)
          
          const dialogref = this.dialogService.showDialogMessage('Success', { message: `บันทึกข้อมูลสำเร็จ` })
          dialogref.afterClosed().subscribe(_ => {
            this.router.navigate(['/collections'])
          })
  
        }else {
          const dialogref2 = this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: z.status_text, message2: '' })
          dialogref2.afterClosed().subscribe(_ => {
            //this.is_disable_clickSave = false
          })
        }
      })// END saveFollowUp
    }) // END getPosition
  }


  createNoteRequest() {
    let isExists = this.resultCode_toShowPTP.filter(z => z.result_code == this.resultValue.key)

    const note : AddContactNote = {
      contract_no : this.items?.applicationid,
      request_no  : '',
      telephone_no : this.ContactNumber,
      note : this.Remarks,
      action_code : this.actionValue.key,
      related_dept_code : '',
      result_code : this.resultValue.key,
      contact_date : (this.items?.DISDATE == undefined) ? new Date().toISOString().replace('T',' ') : this.items?.DISDATE ,
      //remind_date :   (this.resultValue.key == 'PTP') ? this.followUpService.ConvertDateFormat(this.Promise_Date.value) : '1900-01-01 00:00:00',
      remind_date :   (isExists.length >0) ? this.followUpService.ConvertDateFormat(this.Promise_Date.value) : '1900-01-01 00:00:00',
      PTP_Amount : (this.Promise_Amount == '') ? '0.0' : this.Promise_Amount.replace(',',''),
      next_action_code : this.nextActionValue.key,
      next_result_code : '' ,
      collector_code : getSessionStorage('userSession')[environment?.queryStringParams?.key1],
      collector_team_code :'',
      request_doc_flag : '' ,
      request_doc_other : '' ,
      note_dept_code : '',
      create_by :  this.followUpService.username ,//login.username,
      create_date : new Date().toISOString().replace('T',' ') ,
      update_by : this.followUpService.username, //login.username,
      update_date : new Date().toISOString().replace('T',' '),
      payment_no :'',
      tel_sms :'' ,
      REF_ID  : 0n ,
      action_group_code : '',
      result_group_code : '',
      contact_type_name : '' ,
      emp_Code : sessionStorage.getItem('empcode'),

      cus_full_name   : this.items?.data?.fields?.FN + ' ' + this.items?.data?.fields?.LN ,
      action_code_desc : this.actionValue.value ,
      result_code_desc : this.resultValue.value ,
      collector_name : sessionStorage.getItem('empName'), 
      related_dept_name   : '', 
      legal_act   : '', 
      actual_cc   : '', 
      membership_status   : '', 
      member_code   : '', 
      membership_date_from   :  null, 
      membership_date_to   : null, 
      membership_date_cancel   : null
    }
    return note
  }


  callContactNoteCentralization(note : AddContactNote) {
    try {
      const req : ContactNoteCentralizationModel = {
        transaction_id : this.followUpService.getTransaction_id() ,
        data : []
      } 

      req.data.push(note)
      this.followUpService.callContactNoteCentralizationFollowUp(req).subscribe(z => {
          console.log(z)
      })
      
    } catch (error) {
      console.log(error)
    }

  }

  loginContactNoteCentralization(note : AddContactNote) {
    try {

      
      const req : ContactNoteCentralizationLoginModel = {
        transaction_id : this.followUpService.getTransaction_id() ,
        data : null
      } 

      this.followUpService.loginContactNoteCentralization(req).subscribe(z => {
          console.log(z)
          if (z.status.status_code == '00') {
            sessionStorage.setItem("ContactNoteCentralization",z.token)

            this.callContactNoteCentralization(note)
          }
          
      })
      
    } catch (error) {
      console.log(error)
    }
  }

  

 

 

 

}
