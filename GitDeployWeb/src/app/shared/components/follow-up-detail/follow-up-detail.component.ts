import { Component, ElementRef, Input, NgZone, OnDestroy, OnInit, Output, QueryList, ViewChild } from '@angular/core';
import { Subject, catchError, firstValueFrom, mergeMap, of, take, takeUntil, switchMap, tap  } from 'rxjs';
import * as L from 'leaflet';
import { MatDialog } from '@angular/material/dialog';
import { DialogListItemComponent } from '../../dialog/dailog-list-item/dailog-list-item.component';
import { DialogShowImageComponent } from '../../dialog/dailog-show-img/dailog-show-img.component';
import { MasterDataService } from 'src/app/core/services/masterdata.service';
import { DialogDatepickerComponent } from '../../dialog/dailog-datepicker/dailog-datepicker.component';
import { SpinnerService } from 'src/app/core/services/spinner.service';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { LeaftletService } from 'src/app/core/services/leaftlet.service';
import { DialogService } from 'src/app/core/services/dialog.service';
import { environment } from 'src/environments/environment';
import { getSessionStorage } from 'src/app/core/utilities';
import { Router } from '@angular/router';
import { EventEmitter } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginService } from 'src/app/core/services/login.service';
import { FollowUpService } from 'src/app/core/services/followup.service';
import { AddContactNote, ContactNoteCentralizationModel } from 'src/app/core/model/contactNoteCentralization';
import { ContactNoteCentralizationLoginModel } from 'src/app/core/model/ContactNoteCentralizationLoginModel';
import { DomSanitizer } from '@angular/platform-browser';
declare const $: any;

@Component({
  selector: 'app-follow-up-detail',
  templateUrl: './follow-up-detail.component.html',
  styleUrls: ['./follow-up-detail.component.scss']
})
export class FollowUpDetailComponent implements OnInit, OnDestroy {
  @Input() items: any = Object.assign({});
  @Output() reloadData = new EventEmitter();
  @ViewChild('inputupload') inputupload: ElementRef;
  previewFiles: any = Object.assign({});
  landscapeImg = '../../../../assets//images/landscape.png';
  images = [null, null, null];
  modalData: any = Object.assign({})
  map: any;
  addressData: any = Object.assign({})
  destroyed$ = new Subject<void>();
  listaction = [];
  visitFeeRaidioVal = environment?.visitFee?.radiobtnvisitVal;
  hidingField = environment?.visitFee?.hidingFields;

  is_disable_clickSave: boolean = false


  mapURL : any
  aaaa : any

  mapList = {
    action: 'ActionCode',
    result: 'ResutCode',
    next_action: 'ResutCode',
    delinquency_reasson: 'ResutCode',
    mode_of_contact: 'ModelOfContact',
    place_of_contact: 'PlaceOfContract',
    party_contacted: 'PartyContracted'
  }

  constructor(
    private dialogMat: MatDialog,
    private masterDataService: MasterDataService,
    private spinnerService: SpinnerService,
    private accinService: AccountinformationService,
    private leaftletService: LeaftletService,
    private dialogService: DialogService,
    private ngZone: NgZone,
    private router: Router,
    private http: HttpClient,
    private loginService: LoginService,
    private followUpService : FollowUpService ,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit() {

   
    this.ngZone.onMicrotaskEmpty.pipe(take(1)).subscribe((a) => {
      this.masterDataService.getMasterData()
        .pipe(takeUntil(this.destroyed$))
        .subscribe(res => {
          this.listaction = res.data;

          this.modalData.action = this.visitFeeRaidioVal?.actionCode;
          this.modalData.action_text = this.listaction?.['ActionCode']?.find(d => d.value === this.modalData.action)?.['text'];
          this.modalData.result = this.visitFeeRaidioVal?.resultCode
          this.modalData.result_text = this.listaction?.['ResutCode']?.find(d => d.value === this.modalData.result)?.['text'];


          const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]

          if (sessionStorage.getItem('IsLoginViaWeb') == '1') {
            this.loginService.getPosition().then(pos => {
              let lat = pos.lat  //+ 0.001000
              let long = pos.lng //+ 0.001000
              this.leaftletService.addLocationTracking({
                username: param, lat: lat
                , lng: long, token: 'eyJ1bmlxdWVfbmFtZSI6ImZpZWxkdXNlcjEiLCJuYmYiOjE3MDQ5NDExOTYsImV4cCI6MTcwNDk0NDc5NiwiaWF0IjoxNzA0OTQxMTk2fQ'
              })
                .subscribe(x => {
                  //console.log(x)
                  //console.log('location from google: ', lat + ',' + long)
                  sessionStorage.setItem("latlong", lat + ',' + long)

                }).add( () => {
                  this.loadMap();
                })
            })
          } else {

            this.leaftletService.getLocationTracking({ CreatedBy: param }).subscribe(x => {
              console.log(x)
              if (x.data != null) {
                sessionStorage.setItem("latlong", x.data.lat + ',' + x.data.lng)
                this.loadMap();
              } else {
                this.loadMap();
              }

            })

          }





        })

      // this.loadMap();
      // this.loadMapFromCurrentPosition()

      //this.location2.href

      // const element = document.getElementById('map1') as HTMLElement;
      // element.attributes.item('src') = 'https://maps.google.com/maps?q=18.72698,100.5381994&hl=es;z=14&amp;output=embed'

      //document.getElementById('map1').setAttribute("src", 'https://maps.google.com/maps?q=13.72698,100.5381994&hl=es;z=14&amp;output=embed')
     
      //console.log(document.getElementById("map1").src)

    });
  }



  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  async loadMap() {
    this.map = L.map('map', {
      dragging: false,
      tap: false,
      scrollWheelZoom: false
    }).setView([0, 0], 1)
    await this.loadApiMap();
    this.map.invalidateSize();


    console.log('load map : ', getSessionStorage('latlong'))

    this.items.data.fields.LATLONG = sessionStorage.getItem("latlong");

    // if (getSessionStorage('latlong') == undefined || '')
    //     this.items.data.fields.LATLONG = getSessionStorage('userSession')[environment?.queryStringParams?.key2]//JSON.parse(sessionStorage.getItem('userSession'))[environment?.queryStringParams?.key2]//"13.7265152,100.5387776"//13.7265152,100.5387776;
    // else
    //     this.items.data.fields.LATLONG =getSessionStorage('latlong')


    // const latitude = this.items?.data?.fields?.LATLONG?.split?.(',')?.[0];
    // const longitude = this.items?.data?.fields?.LATLONG?.split?.(',')?.[1]

    const latitude1 = this.items?.data?.fields?.LATLONG?.split?.(',')?.[0];
    const longitude1 = this.items?.data?.fields?.LATLONG?.split?.(',')?.[1]

    let lat_1 = latitude1.split('.')?.[0]
    let lat_2 = latitude1.split('.')?.[1]

    let lon_1 = longitude1.split('.')?.[0]
    let lon_2 = longitude1.split('.')?.[1]

    const latitude = lat_1 + '.' + lat_2.substring(0, 6)
    const longitude = lon_1 + '.' + lon_2.substring(0, 6)



    console.log(latitude)
    console.log(longitude)

   

    //const CoordinateData = await firstValueFrom(this.accinService.getCoordinates(`${latitude},${longitude}`).pipe(takeUntil(this.destroyed$), catchError(_ => of(_))))

    console.log(latitude)

    //this.mapURL =  'https://maps.google.com/maps?q=13.72698,100.5381994&hl=es;z=14&amp;output=embed'

    //this.mapURL= this.sanitizer.bypassSecurityTrustResourceUrl('https://maps.google.com/maps?q=13.72698,100.5381994&hl=es;z=14&amp;output=embed')

    // const a = '<iframe id="map1" [src] = "https://maps.google.com/maps?q=13.72698,100.5381994&hl=es;z=14&amp;output=embed" width="100%" height="100%"  style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>'
    // this.aaaa = this.sanitizer.sanitize(0,a)

    console.log(document.getElementById("map1"))

    
    let x = document.getElementById('map1') as HTMLElement

    
    //x.removeAttribute('src')
    
    //document.getElementById('map1').setAttribute("src", 'https://maps.google.com/maps?q=20.72698,100.5381994&hl=es;z=14&amp;output=embed')
    //x.contentWindow.
    //x.ownerDocument.location.reload()

    //document.getElementById('some_frame_id').contentWindow.location.reload();
    //document.getElementById("map1").src = this.mapURL

/*
    if (!CoordinateData || !CoordinateData?.address) {
      //console.log('true')
      this.setCurrentPosition();
      this.dialogService.showDialogMessage('!Warning', {
        message: 'Wrong Lattitude or Longtitude, Please Relogin',
        disableDismiss: true
      })
    } else {
      this.setLatLong(latitude, longitude);
      this.addressData = {
        subDistrict: CoordinateData?.address?.quarter?.replace(' Subdistrict', ''),
        district: CoordinateData?.address?.suburb?.replace(' District', ''),
        province: CoordinateData?.address?.city,
        zipCode: CoordinateData?.address?.postcode,
        latlong: this.items.data.fields.LATLONG
      }
    }
      */


    //if (!CoordinateData || !CoordinateData?.address) {

        this.setLatLong(latitude, longitude);
          this.addressData = {
            subDistrict: null,
            district: null,
            province: null,
            zipCode: null,
            latlong: this.items.data.fields.LATLONG
          //}
    }

    //const patternlatitude = "(-?[1-8]?\\d(?:\\.\\d{1,18})?|90(?:\\.0{1,18})?)";
    //const patternlongitude = "(-?(?:1[0-7]|[1-9])?\\d(?:\\.\\d{1,18})?|180(?:\\.0{1,18})?)";
    //const pattern = new RegExp(`^${latitude},${longitude}`);//new RegExp('^(-?\d+(\.\d+)?),\s*(-?\d+(\.\d+)?)$');
    // if (new RegExp(`^${latitude},${longitude}`).test(this.items?.data?.fields?.LATLONG))
  }

  async loadMapFromCurrentPosition() {
    console.log('load map')
    this.map = L.map('map', {
      dragging: false,
      tap: false,
      scrollWheelZoom: false
    }).setView([0, 0], 1)
    //await this.loadApiMap();
    this.map.invalidateSize();

    this.removeAllMarker()
    
    this.setCurrentPosition()

  }

  async loadApiMap() {
    return new Promise((resolve, rejects) => {
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(this.map)
        .on('load', () => { resolve(true) })

    })
  }

 
  setCurrentPosition() {
    this.leaftletService.clearCache();
    this.leaftletService.getCurrentPosition()
      .pipe(takeUntil(this.destroyed$),
        mergeMap(position => {
          this.setLatLong(position?.['latitude'], position?.['longitude'])
          return null
          //return this.accinService.getCoordinates(`${position?.['latitude']},${position?.['longitude']}`)
        }),
        mergeMap(res => {
          return of(res);
        })
      ).subscribe(res => {
        this.addressData = {
          subDistrict: res?.address?.quarter.replace(' Subdistrict', ''),
          district: res?.address?.suburb.replace(' District', ''),
          province: res?.address?.city,
          zipCode: res?.address?.postcode,
          latlong: `${res?.lat},${res?.lon}`
        }
      })
  }


  visitfeeChange() {
    if (this.modalData.visit_fee) {
      this.modalData.action = this.visitFeeRaidioVal?.actionCode;
      this.modalData.action_text = this.listaction?.['ActionCode']?.find(d => d.value === this.modalData.action)?.['text'];
      this.modalData.result = this.visitFeeRaidioVal?.resultCode
      this.modalData.result_text = this.listaction?.['ResutCode']?.find(d => d.value === this.modalData.result)?.['text'];
    } else {
      this.modalData.action = '';
      this.modalData.action_text = '';
      this.modalData.result = ''
      this.modalData.result_text = '';
    }
  }

  setLatLong(latitude, longitude) {
    this.map.flyTo([latitude, longitude], 19, {
      animate: true || undefined,
      duration: 0.5 
      //|| undefined,
      //noMoveStart: true || undefined
    })

    const icon = L.icon({
      iconUrl: 'assets/images/marker-icon.png',
      shadowUrl: 'assets/images/marker-shadow.png',
      popupAnchor: [13, 0],
    });

    //const marker = L.marker([latitude, longitude], { icon }).bindPopup('Angular Leaflet');
    const marker = L.marker([latitude, longitude], { icon }).bindPopup(`${latitude},${longitude}`);
    marker.addTo(this.map);

    this.map.setView([latitude, longitude], 19);
  }

  removeAllMarker() {
    this.map.eachLayer(function (layer) {
      if (layer instanceof L.Marker) {
        layer.remove();
      }
    });
  }

  // saveData() {

  //   //this.removeAllMarker()
  //   //this.setCurrentPosition()
  //   //this.setLatLong('14.491843' , '102.285155')



  //   if (this.spinnerService.visibility.value)
  //     return;

  //   if (this.hidingField) {
  //     this.modalData.visit_fee = true;
  //     this.visitfeeChange();
  //   }

  //   if (!this.validateSave())
  //     return;

  //   //console.log(this.modalData.remark)
  //   if (this.modalData.remark == '' || this.modalData.remark == undefined) {
  //     this.dialogService.showDialogMessage('Warning', { message: `กรุณากรอกหมายเหตุที่ลงพื้นที่` })
  //     return;
  //   }

  //   const files: any[] | [] = this.images.map(data => data?.file).filter(file => file);

  //   if (files.length == 0) {
  //     this.dialogService.showDialogMessage('Warning', { message: `กรุณาอัปโหลดรูปภาพ` })
  //     return;
  //   }



  //   let isErr = false
  //   files.filter(x => {
  //     //console.log(x)
  //     if (x.size == 0) {
  //       isErr = true
  //       return;
  //     }
  //   })

  //   if (isErr) {
  //     this.dialogService.showDialogMessage('Warning', { message: `รูปภาพมีขนาด 0 byte กรุณาอัปโหลดรูปภาพใหม่` })
  //     return;
  //   } else {

  //     const param = {
  //       contract_no: this.items?.applicationid,
  //       action: this.modalData?.action,
  //       result: this.modalData?.result,
  //       user_name: getSessionStorage('userSession')[environment?.queryStringParams?.key1],//JSON.parse(sessionStorage.getItem('userSession'))[environment?.queryStringParams?.key1],//this.items?.data?.fields?.NM,
  //       inputFile: files,
  //       address: this.addressData,
  //       contact_number: this.modalData?.contact_number || "",
  //       remark: this.modalData?.remark || ""
  //     }
  //     //console.log(param)
  //     this.is_disable_clickSave = true
  //     this.accinService.saveAccountDetailData(param)
  //       .pipe(takeUntil(this.destroyed$))
  //       .subscribe(res => {
  //         if (res?.['statusCode'] === "200") {
  //           const dialogref = this.dialogService.showDialogMessage('Success', { message: `บันทึกข้อมูลสำเร็จ` })
  //           dialogref.afterClosed().subscribe(_ => {
  //             //this.reloadData.emit(null);
  //             this.router.navigate(['/collections'])
  //             //window.location.assign ('/#closeWebview');

  //             //window.location.assign('/#homeWebview')
  //           })
  //         } else
  //           this.dialogService.showDialogMessage('Warning', { message: res?.['message'] })
  //         this.is_disable_clickSave = false
  //       })



  //   }






  // }


  saveData2() {

    if (this.modalData.remark == '' || this.modalData.remark == undefined) {
      this.dialogService.showDialogMessage('Warning', { message: `กรุณากรอกหมายเหตุที่ลงพื้นที่` })
      return;
    }

    if (this.modalData.remark.length > 1000) {
      this.dialogService.showDialogMessage('Warning', { message: `กรุณากรอกหมายเหตุที่ลงพื้นที่ไม่เกิน 1000 ตัวอักษร` })
      return;
    }

    const files: any[] | [] = this.images.map(data => data?.file).filter(file => file);

    if (files.length == 0) {
      this.dialogService.showDialogMessage('Warning', { message: `กรุณาอัปโหลดรูปภาพ` })
      return;
    }

    files.filter(x => {
      //console.log(x)
      if (x.size == 0) {
        this.dialogService.showDialogMessage('Warning', { message: `รูปภาพมีขนาด 0 byte กรุณาอัปโหลดรูปภาพใหม่` })
        return;
      }
    })


    //if(this.addressData.)
    //console.log(this.addressData)


    const param = {
      contract_no: this.items?.applicationid,
      action: this.modalData?.action,
      result: this.modalData?.result,
      user_name: getSessionStorage('userSession')[environment?.queryStringParams?.key1],
      inputFile: files,
      address: this.addressData,
      contact_number: this.modalData?.contact_number || "",
      remark: this.modalData?.remark || ""
    }



    const formData: FormData = new FormData();
    const fileToUpload = param.inputFile as Array<File>;

    formData.append('contract_no', param.contract_no);
    formData.append('user_name', param.user_name);
    formData.append('action', param.action);
    formData.append('result', param.result);
    formData.append('contact_number', param.contact_number);
    formData.append('remark', param.remark);
    Object.keys(param.address).forEach(key => {
      formData.append(key, param.address[key]);
    })
    fileToUpload.map(file => {
      formData.append('inputFile', file, file.name);
    })

    this.is_disable_clickSave = true
    this.http.post(`${environment.apiEndpoint}/AccountDetail/saveAccountDetailData`, formData).pipe(
      catchError(error => {
        console.error(error);
        return of(error)
      })
    ).subscribe(res => {
      if (res?.['statusCode'] === "200") {

        let contactNote_id = res?.['data'];
        const noteReq : AddContactNote = this.createNoteRequest()
        noteReq.REF_ID = contactNote_id
        this.loginContactNoteCentralization(noteReq)


        const dialogref = this.dialogService.showDialogMessage('Success', { message: `บันทึกข้อมูลสำเร็จ` })
        dialogref.afterClosed().subscribe(_ => {
          window.location.assign('/collections')
          //window.location.assign('/collections/#homeWebview')
          //this.router.navigate(['/collections'])
        })
      } else if (res?.['statusCode'] === "201") {

        // if ( res?.['message'] == 'หากระบบเกิดข้อผิดพลาด รบกวนติดต่อ IT Helpdesk ที่เบอร์ 02-107-2222 ต่อ 3111, 3222 ทุกวัน เวลา 8.30 - 17.30 น. (ยกเว้นวันหยุดนักขัตฤกษ์)') {
        //   res.message = ''
        // }

        const dialogref2 = this.dialogService.showDialogMessage('Warning ทำรายการไม่สำเร็จ', { message: res?.['message'], message2: 'หากระบบเกิดข้อผิดพลาด รบกวนติดต่อ IT Helpdesk ที่เบอร์ 02-107-2222 ต่อ 3111, 3222 ทุกวัน เวลา 8.30 - 17.30 น. (ยกเว้นวันหยุดนักขัตฤกษ์)' })
        dialogref2.afterClosed().subscribe(_ => {
          this.is_disable_clickSave = false
        })

      }
      else {
        const dialogref3 = this.dialogService.showDialogMessage('Error ทำรายการไม่สำเร็จ', { message: 'มีปัญหาเรื่องสัญญาณโทรศัพท์', message2: 'สามารถขอความช่วยเหลือได้ที่ IT Helpdesk ที่เบอร์ 02-107-2222 ต่อ 3111, 3222 ทุกวัน เวลา 8.30 - 17.30 น. (ยกเว้นวันหยุดนักขัตฤกษ์)' })
        dialogref3.afterClosed().subscribe(_ => {
          this.is_disable_clickSave = false
        })
      }

    })
  }


  createNoteRequest() {
    // alert(JSON.stringify(this.items))
    // console.log(JSON.stringify(this.items))
    const note : AddContactNote = {
      contract_no : this.items?.applicationid,
      request_no  : '',
      telephone_no : this.modalData?.contact_number || "",
      note : this.modalData?.remark || "",
      action_code : this.modalData?.action,
      related_dept_code : '',
      result_code : this.modalData?.result,
      contact_date : (this.items?.DISDATE == undefined) ? new Date().toISOString().replace('T',' ') : this.items?.DISDATE ,
      remind_date :    '1900-01-01 00:00:00',
      PTP_Amount :  '0.0' ,
      next_action_code : null,//this.nextActionValue.key,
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
      REF_ID : 0n ,
      action_group_code :  '',
      result_group_code : '',
      contact_type_name : '' ,
      emp_Code : sessionStorage.getItem('empcode'),

      cus_full_name   : this.items?.data?.fields?.FN + ' ' + this.items?.data?.fields?.LN ,
      action_code_desc : 'Visit Fee' ,
      result_code_desc : 'On due' ,
      collector_name :  sessionStorage.getItem('empName'),
      related_dept_name   : '', 
      legal_act   : '', 
      actual_cc   : '', 
      membership_status   : '', 
      member_code   : '', 
      membership_date_from   : null, 
      membership_date_to   : null, 
      membership_date_cancel   : null
 
    }
    return note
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



  validateSave() {
    //const required_fields = ['action', 'result', 'mode_of_contact', 'place_of_contact', 'party_contacted']
    const required_fields = ['action', 'result']
    const fields_required_invalid = required_fields.filter(field => !this.modalData[field])
    if (fields_required_invalid?.length > 0) {
      this.dialogService.showDialogMessage('Warning', { message: `กรุณากรอกข้อมูล ${fields_required_invalid.join(', ')}` })
      return false;
    }

    return true;
  }

  clearImg(index) {
    this.images[index] = null;
    this.sortedimages();
    this.inputupload.nativeElement.value = '';
  }

  ImgEvent(index) {
    if (this.images[index]) {
      let Img = new Image();
      Img.src = this.images[index].preview;
      this.dialogMat.open(DialogShowImageComponent, {
        data: { img: this.images[index].preview, width: Img.naturalWidth, height: Img.naturalHeight },
        enterAnimationDuration: '0ms',
        exitAnimationDuration: '0ms',
      });
    }
  }

  selectFile(event) {
    console.log(event.target.files)
    const file: File | null = Object.assign({}, event.target.files) || null;

    if (event.target.files?.[0].size == 0) {
      this.dialogService.showDialogMessage('Warning', { message: `รูปภาพมีขนาด 0 byte กรุณาอัปโหลดรูปภาพใหม่` })
      this.inputupload.nativeElement.value = '';
      return;
    }


    console.log(this.images)

    let is_DupImg = false

    for (let i = 0; i < this.images.length; i++) {
      let x = this.images[i]
      if (x?.file?.name == event.target.files[0]?.name) {
        console.log('image dup')
        is_DupImg = true
        this.inputupload.nativeElement.value = '';
        break;
      }

    }

    if (is_DupImg) {
      this.dialogService.showDialogMessage('Warning', { message: `ไฟล์ที่เลือกซ้ำ` })
      return
    }


    if (file?.[0]) {
      if (!(/\.(jpe?g|png|pdf)$/i.test(file?.[0].name))) {
        this.dialogService.showDialogMessage('Warning', { message: `ไฟล์ที่เลือกไม่ถูกต้อง` })
        return;
      } else {
        const reader = new FileReader();
        reader.readAsDataURL(file?.[0]);
        reader.onload = (event) => {
          this.images[this.images.findIndex(img => !img)] = { file: file?.[0], preview: event.target.result };
          this.sortedimages();
        }
      }
    }
    this.inputupload.nativeElement.value = '';
  }

  upload(inputupload) {
    //console.log(inputupload)
    if (this.images.map(data => data?.file).filter(file => file).length === 3) {
      this.dialogService.showDialogMessage('Warning', { message: `เลือกรูปภาพครบแล้ว` })
      return;
    }
    inputupload.click();
  }

  sortedimages() {
    this.images.sort((a, b) => {
      if (a === null)
        return 1;

      if (b === null)
        return -1;

      if (a === b)
        return 0;

      return a < b ? -1 : 1;
    })
  }

  showlist(modelname) {
    const dialogref = this.dialogMat.open(DialogListItemComponent, {
      data: this.listaction?.[this.mapList[modelname]],//?.map(data => {return {'text': data.text, 'val': data.value}}) || [],
      enterAnimationDuration: '0ms',
      exitAnimationDuration: '0ms',
    });

    dialogref.afterClosed().subscribe(item => {
      if (item?.value) {
        this.modalData[`${modelname}_text`] = item.text;
        this.modalData[modelname] = item.value;
      } else if (!item?.value) {
        this.modalData[`${modelname}_text`] = "";
        this.modalData[modelname] = "";
      }

      if (this.modalData.action === this.visitFeeRaidioVal?.actionCode && this.modalData.result === this.visitFeeRaidioVal?.resultCode)
        this.modalData.visit_fee = true;
      else
        this.modalData.visit_fee = false;
    })
  }

  showDatepicker() {
    const dialogref = this.dialogMat.open(DialogDatepickerComponent, {
      //data: null,
      enterAnimationDuration: '0ms',
      exitAnimationDuration: '0ms',
    });

    dialogref.afterClosed().subscribe(item => {
      if (item)
        this.modalData.next_action_date = item;
    })
  }

  onCurrentLocationClick() {


    this.map.remove();
    this.ngOnInit();

  }
}
