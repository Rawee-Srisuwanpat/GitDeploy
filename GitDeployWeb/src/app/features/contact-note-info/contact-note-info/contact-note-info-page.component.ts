import { AfterViewInit, Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { ContactNoteService } from 'src/app/core/services/contact-note.service';

@Component({
  selector: 'app-contact-note-info',
  templateUrl: './contact-note-info-page.component.html',
  styleUrls: ['./contact-note-info-page.component.scss']
})
export class ContactNoteInfoComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort = new MatSort;
  @Input() items: any = [];
  clickedRows = new Set<any>();
  displayedColumns: string[] = ['contract_no', 'customer_name'];
  dataSource: any = [];

  model = Object.assign({})
  searchText: string = ''
  constructor(
    private router: Router,
    private contactNoteService: ContactNoteService
  ) { }

  ngOnInit() {
    this.items = [
      {contract_no: '55555555513', customer_name: 'Test12345'},
      {contract_no: '09863631228', customer_name: 'Test22222'},
      {contract_no: '79351203989', customer_name: 'Test33333'},
      {contract_no: '89898adsaas', customer_name: 'TestAETSFD'},
      {contract_no: 'TYsdfsdfsdf', customer_name: 'TestT465R5'},
    ]
    this.dataSource = new MatTableDataSource(this.items)
  }

  ngAfterViewInit() {
   setTimeout(() => {
    this.dataSource.sort = this.sort;
    this.paginator.pageSize = 10;
    this.dataSource.paginator = this.paginator;

   }, 10);
  }

  gotoDetail(event) {
    console.log('111111111', event)
    this.contactNoteService.setcontactNoteDetailData$ = event;
    this.router.navigate(['/contact-note-detail']);
  }
}
