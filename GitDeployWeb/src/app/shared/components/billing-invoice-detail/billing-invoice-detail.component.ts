import { AfterViewInit, Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { DialogService } from 'src/app/core/services/dialog.service';
import { SystemCloseService } from 'src/app/core/services/systemClose.service';

@Component({
  selector: 'app-billing-invoice-detail',
  templateUrl: './billing-invoice-detail.component.html',
  styleUrls: ['./billing-invoice-detail.component.css']
})
export class BillingInvoiceDetailComponent implements OnInit, AfterViewInit {
  @Input() items: any = [];
  displayedColumns: string[] = ['Term', 'DueDate', 'ReceiveDate', 'InstallmentAmountIncVat'
    , 'Discount', 'ContractBalanceExcVat', 'PenaltyAmount', 'VisitFeeAmount', 'OtherAmount', 'PenaltyBalance', 'VisitFeeBalance'];
  //displayedColumns: string[] = ['DTTR', 'MD', 'AMT', 'DTCH', 'RMK'];
  dataSource: any = [];
  selectedRow: any = null;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true })
  sort: MatSort = new MatSort;

  @ViewChild(MatTable) table!: MatTable<any>;

  loadAll = true

  constructor(public systemCloseService : SystemCloseService, private dialogService: DialogService,) { }

  ngOnInit() {

    // this.items = this.items?.filter(data => data?.id == 'pmtgrid').map(data => {
    //   return {
    //     ...data?.fields,
    //     ...{
    //       DTTR: this.tranformDate(data?.fields?.DTTR) || null,
    //       DTCH: this.tranformDate(data?.fields?.DTCH) || null
    //     }
    //   }
    // }).sort((o1, o2) => o2.DTTR - o1.DTTR);

    //console.log(this.items)

    //this.items = this.items?.data.receives
    // this.systemCloseService.getConfigFromApi().subscribe(z => {
    //       if (this.systemCloseService.getIsSystemClose() == true){
    //         const dialog = this.dialogService.showDialogMessage('Warning', { message: this.systemCloseService.message_close_system })
    //         this.loadAll = false;
    //         return;
    //       } 
    //  });



    this.dataSource = new MatTableDataSource(this.items)
  }

  ngAfterViewInit() {
    setTimeout(() => {
      // this.items = this.items?.filter(data => data?.id == 'pmtgrid').map(data => data?.fields);
      // this.dataSource = new MatTableDataSource(this.items)
      this.dataSource.sort = this.sort;
      this.paginator.pageSize = 10;
      this.dataSource.paginator = this.paginator;
    }, 10);

    setTimeout(() => {
      this.table.updateStickyColumnStyles();
    });
  }

  @HostListener('window:resize')
  onResize() {
    setTimeout(() => {
      this.table.updateStickyColumnStyles();
    });
  }

  tranformDate(date) {
    const splitData = date?.split('/');
    return new Date(splitData?.[2], splitData?.[1] - 1, splitData?.[0]).getTime()
  }
}
