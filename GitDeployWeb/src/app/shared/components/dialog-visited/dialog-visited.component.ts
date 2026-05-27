import { Component, ElementRef, Inject, Input, NgZone, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import * as L from 'leaflet';
import { take, takeUntil } from 'rxjs';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';




export interface DialogVisitedData {
  message: string;
  contractNo: string;
  contractName: string;
  contractDate: string;
  Remarks: string
}

@Component({
  selector: 'app-dialog-visited',
  templateUrl: './dialog-visited.component.html',
  styleUrls: ['./dialog-visited.component.css']
})


export class DialogVisitedComponent implements OnInit {


  dataList: DialogVisitedData = {
    message: '',
    contractNo: '',
    contractName: '',
    contractDate: '',
    Remarks: ''
  }
  map: any;
  images = [null, null, null];
  landscapeImg = '../../../../assets//images/landscape.png';




  constructor(
    public dialogRef: MatDialogRef<DialogVisitedComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogVisitedData,
    private ngZone: NgZone,
  ) {

    this.dataList = data;
    this.dataList.contractName = "xxxxxx xxxxxxxx";
    this.dataList.contractDate = "xx/xx/xxxx";

  }



  ngOnInit() {
    this.loadMap()

    console.log(this.data);
  }






  onCloseDialog() {
    this.dialogRef.close();
  }



  async loadMap() {
    this.map = L.map('map', {
      dragging: false,
      tap: false,
      scrollWheelZoom: false
    }).setView([0, 0], 1)
    await this.loadApiMap();
    this.map.invalidateSize();


    // console.log('load map : ', getSessionStorage('latlong'))



    // console.log(document.getElementById("map1"))


    // let x = document.getElementById('map1') as HTMLElement

    this.setLatLong(13.7232384, 100.5420544);



  }

  async loadApiMap() {
    return new Promise((resolve, rejects) => {
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(this.map)
        .on('load', () => { resolve(true) })

    })
  }

  setLatLong(latitude, longitude) {
    this.map.flyTo([latitude, longitude], 19, {
      animate: true || undefined,
      duration: 0.5
    })

    const icon = L.icon({
      iconUrl: 'assets/images/marker-icon.png',
      shadowUrl: 'assets/images/marker-shadow.png',
      popupAnchor: [13, 0],
    });

    const marker = L.marker([latitude, longitude], { icon }).bindPopup(`${latitude},${longitude}`);
    marker.addTo(this.map);

    this.map.setView([latitude, longitude], 19);
  }

  ImgEvent(index) {
    if (this.images[index]) {
      // let Img = new Image();
      // Img.src = this.images[index].preview;
      // this.dialogMat.open(DialogShowImageComponent, {
      //   data: { img: this.images[index].preview, width: Img.naturalWidth, height: Img.naturalHeight },
      //   enterAnimationDuration: '0ms',
      //   exitAnimationDuration: '0ms',
      // });
    }
  }





}
