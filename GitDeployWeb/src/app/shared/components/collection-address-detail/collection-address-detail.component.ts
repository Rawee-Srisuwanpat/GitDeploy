import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-collection-address-detail',
  templateUrl: './collection-address-detail.component.html',
  styleUrls: ['./collection-address-detail.component.css']
})
export class CollectionAddressDetailComponent implements OnInit {
  @Input() items: any = [];
  
  constructor() { }

  ngOnInit() {
    this.items = this.items?.filter(data => data?.id == 'addresstab1').map(data => data?.fields);
  }

}
