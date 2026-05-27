import { AfterViewInit, Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Subject, takeUntil } from 'rxjs';
import { AccountinformationService } from 'src/app/core/services/account-infomation.service';
import { ContactNoteService } from 'src/app/core/services/contact-note.service';

@Component({
  selector: 'app-contact-note-detail',
  templateUrl: './contact-note-detail-page.component.html',
  styleUrls: ['./contact-note-detail-page.component.scss']
})
export class ContactNoteDetailComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort = new MatSort;
  @Input() items: any = [];
  clickedRows = new Set<any>();
  displayedColumns: string[] = ['contract_no', 'customer_name'];
  dataSource: any = [];

  model = Object.assign({})
  searchText: string = ''
  destroyed$ = new Subject<void>();

  animalControl = new FormControl<any | null>(null, Validators.required);
  selectFormControl = new FormControl('', Validators.required);
  animals: any[] = [
    {name: 'Dog', sound: 'Woof!'},
    {name: 'Cat', sound: 'Meow!'},
    {name: 'Cow', sound: 'Moo!'},
    {name: 'Fox', sound: 'Wa-pa-pa-pa-pa-pa-pow!'},
  ];

  constructor(
    private accInfoService: AccountinformationService,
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

    this.contactNoteService.getcontactNoteDetailData$
    .pipe(takeUntil(this.destroyed$))
    .subscribe(d => {

    })
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  ngAfterViewInit() {
   setTimeout(() => {
    this.dataSource.sort = this.sort;
    this.paginator.pageSize = 10;
    this.dataSource.paginator = this.paginator;
   }, 10);
  }

  applyFilter(filterValue: any) {
    // console.log('filterValue', filterValue);
    // filterValue = filterValue.currentTarget as HTMLInputElement
    // console.log('iiiiiiiiii', filterValue);
    // filterValue = filterValue.value;
    // console.log('kkkkkkk', filterValue);
    filterValue = this.searchText
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.dataSource.filter = filterValue;
  }
}
