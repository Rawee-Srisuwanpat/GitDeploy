import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-side-nav',
  templateUrl: './side-nav.component.html',
  styleUrls: ['./side-nav.component.scss'],
})
export class SideNavComponent implements OnInit {
  @Input() isExpanded: boolean = true;
  @Input() showToggleMenu: boolean  = true;
  @Input() mediaQuery: MediaQueryList;
  @Input() activeTab: any;
  @Output() toggleMenu = new EventEmitter();
  @Output() naviGate = new EventEmitter();

  public routeLinks = [
    { navid: 1, name: "Account Detail", icon: "person_outline" },
    { navid: 2, name: "Visit Detail", icon: "directions_walk" },
    { navid: 3, name: "Follow up", icon: "follow_the_signs" },
    { navid: 4, name: "Docushare", icon: "description" },
    { navid: 5, name: "Payment Code", icon: "qr_code_2" },
  ];
  constructor() { }

  ngOnInit() {
    if (this.mediaQuery.matches && this.isExpanded)
      this.toggleMenu.emit(null)
  }

  goTo(route) {
      this.naviGate.emit(route);
  }

}
