import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-accoout-summary',
  templateUrl: './accoout-summary.component.html',
  styleUrls: ['./accoout-summary.component.css']
})
export class AccooutSummaryComponent implements OnInit {
  @Input() items: any = Object.assign({});
  constructor() { }

  ngOnInit() {
  }

}
