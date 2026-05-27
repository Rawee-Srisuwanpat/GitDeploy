import { Component, HostListener, Input, OnInit } from '@angular/core';
import { LoginService } from 'src/app/core/services/login.service';
import { MatDialog } from '@angular/material/dialog';
import { DialogService } from 'src/app/core/services/dialog.service';
import { Router } from '@angular/router';
import { PaymentService } from 'src/app/core/services/payment.service';
import { GetPaymentReqModel } from 'src/app/core/model/GetPaymentReqModel';
import { DialogBarCodeComponent } from '../dialog-barcode/dialog-barcode.component';

//import * as qr from 'src/js/qrcode.min.js'

import * as htmlToImage from 'html-to-image';

@Component({
  selector: 'app-payment-qr-code',
  templateUrl: './payment-qr-code.component.html',
  styleUrls: ['./payment-qr-code.component.css']
})
export class PaymentQrCodeComponent implements OnInit {
  @Input() items: any = Object.assign({});

  constructor(
    public dialog: MatDialog,
    private paymentService: PaymentService,
    private dialogService: DialogService,
    private router: Router,
    private loginService: LoginService,
  ) { }




  public innerWidth: any;
  height: string = '400px'

  qrCode: string = ''
  barCode: string = ''

  message: string = ''


  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.innerWidth = window.innerWidth;

    if (this.innerWidth >= 640)
      this.height = '600px'
    else
      this.height = '400px'

  }


  ngOnInit() {

    //console.log(this.items)

    this.innerWidth = window.innerWidth;
    this.getDataFromApi()

  }

  getDataFromApi() {

    // this.messageQrNotFound$.subscribe(x => {

    //   console.log(x)
    //   this.message = x.toString()
    // })

    //this.barCode = '|' + `010553705140001 ${this.items.applicationid} 01 0`
    //this.qrCode = `010553705140002 ${this.items.applicationid} 01 0`

    //this.qrCode =  'Ñ|Ì!%UfSH Î1mÌ%  ##NÎ2m01m0WÓ'


    if (this.items.applicationid.toString()[0] == '9') {
       this.qrCode = `|010556608256301\r${this.items.applicationid.toString().substring(1)}\r01\r0`
       
       //this.qrCode = ''
       this.message = ''

    } else {
      this.qrCode = `|010553705140002\r${this.items.applicationid}\r01\r0`
      this.message = ''
    }

    return



    let req: GetPaymentReqModel = {
      contract_no: this.items.applicationid//'0500000322255' //this.items.applicationid
    }
    this.paymentService.getPaymentCode(req).subscribe(res => {

      if (res.status_code == '00') {
        //console.log(res.payload ) 
        this.barCode = '|' + res.payload[0].payment_barcode

        this.qrCode = '|' + res.payload[0].payment_qr_code

        this.message = ''

      } else {
        console.log(res.status_code + ' : ' + res.status_text)
        //this.barCode = '|' + '010553705140002 0500200461921 032000001 0'
        //this.qrCode = '|' + '010553705140002 0500200461921 032000001 100000'

        this.message = 'ไม่พบ QR code ชำระเงิน ในฐานข้อมูล'

        // this.messageQrNotFound$.next( )
        // this.messageQrNotFound$.complete();

      }

      // this.actionValue.payload = res.payload_action_code 
      // this.nextActionValue.payload = res.payload_action_code

      // this.resultValue.payload = res.payload_result_code
      // this.Delinquency_Reason.payload = res.payload_delinquency_reason
      // this.ModeOfContact.payload = res.payload_mode_of_contact
      // this.PlaceOfContact.payload = res.payload_place_of_contact
      // this.PartyContacted.payload = res.payload_party_contacted

      // this.resultCode_toShowPTP =  res.payload_result_code.filter(z => {

      //   return z.PTPOptionYN == 'Y'
      // })

      //console.log(this.resultCode_toShowPTP)
    })

  }


  onClickBarCode() {

    if (this.innerWidth >= 640)
      this.height = '600px'

    let dialogRef = this.dialog.open(DialogBarCodeComponent, {
      height: this.height, //this.height , //'400px',
      width: '600px',
      minHeight: '100vh',
      //data: {key: key, value: value , type : type ,payload : payload},
      autoFocus: false,
      // disableClose: true ,
    });

  }




  onLoadQrPicture() {

    var  contact = this.items.applicationid ;
    document.getElementById('btnDownload').style.visibility = 'hidden';

    var node:any = document.getElementById('image-section');
    htmlToImage.toPng(node)
    .then(function (dataUrl) {
      var img = new Image();
      img.src = dataUrl;
      //document.body.appendChild(img);

      var save = document.createElement('a');
      save.href = img.src;
      save.target = '_blank';
      save.download = `qrcode_${contact.toString()[0] == '9' ? contact.toString().substring(1) : contact }.jpg`;

      save.click();
      save.remove();

      document.getElementById('btnDownload').style.visibility = 'visible';

    })
    .catch(function (error) {
      console.error('oops, something went wrong!', error);
    });


  }













}
