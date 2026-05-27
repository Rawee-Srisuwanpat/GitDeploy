import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { JobResponse } from 'src/app/core/model/JobResponse';
import { GitApiService } from 'src/app/core/services/gitApiService';
import { DiaLogAddConnectionDbConfigComponent } from 'src/app/shared/dialog/dialog-addConnectionDbConfig/dialog-addConnectionDbConfig.component';
import { DiaLogDisplayMessageComponent } from 'src/app/shared/dialog/dialog-display-message/dialog-display-message.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-history-published-log-page',
  templateUrl: './history-published-log-page.component.html',
  styleUrls: ['./history-published-log-page.component.css']
})
export class HistoryPublishedLogPageComponent implements OnInit {

  constructor(private gitApiService: GitApiService, private dialog: MatDialog) { }

  payload = []

  payloads = []

  selectedDate: Date;


  filters: any = {
  id: null,
  name: null,
  status: null,
  description: null,
  ref: null,
  database_target_name: null,
  group_id: null,
  create_date: null
};

visibleDescription = false
detailDescription = ''

statusOptions = [
  { label: 'Done', value: 'Done' },
  { label: 'Pending', value: 'Pending' }
];

runByOptions = [
  { label: 'BySelection', value: 'BySelection' },
  { label: 'ByBatch', value: 'ByBatch' }
];

items = [];

  async search() {
  console.log(this.filters);
  await this.getInintData()

  
}

resetFilter() {
  this.filters = {
    id: null,
    name: null,
    status: null,
    description: null,
    ref: null,
    database_target_name: null,
    group_id: null,
    create_date: null,
    runBy: null
  };

  this.payload = []
}

  ngOnInit() {
    
  }

  getInintData() {
    this.gitApiService.getHistoryPublishedLog().subscribe(z => {
      console.log(z)
      this.payloads = z.payload
      this.payload = z.payload.map(x => ({
        ...x,
        // create_date: new Date(x.create_date),
        desc: x.desc?.substring(0, 20) +'...'
      }));

      this.filterByUi();
    })
  }
 filterByUi() {

  this.payload = this.payloads
    .filter((item: any) => {

      const startDate = this.filters.create_date?.[0];
      const endDate = this.filters.create_date?.[1];

      const itemDate = new Date(item.create_date);

      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      start?.setHours(0, 0, 0, 0);
      end?.setHours(23, 59, 59, 999);

      const isDateMatch =
        !start ||
        !end ||
        (
          itemDate.getTime() >= start.getTime() &&
          itemDate.getTime() <= end.getTime()
        );

      return (!this.filters.id || item.id.toString().includes(this.filters.id.toString())) &&
        (!this.filters.name || item.name.toLowerCase().includes(this.filters.name.toLowerCase())) &&
        (!this.filters.status || item.status.toLowerCase().includes(this.filters.status.toLowerCase())) &&
        (!this.filters.description || item.desc.toLowerCase().includes(this.filters.description.toLowerCase())) &&
        (!this.filters.ref || item.ref.toLowerCase().includes(this.filters.ref.toLowerCase())) &&
        (!this.filters.database_target_name || item.database_target_name.toLowerCase().includes(this.filters.database_target_name.toLowerCase())) &&
        (!this.filters.group_id || item.group_id.toString().includes(this.filters.group_id.toString())) &&
        isDateMatch &&
        (!this.filters.runBy || item.runBy === this.filters.runBy);

    })
    .map((x: any) => ({
      ...x,
      desc: x.desc?.length > 20
        ? x.desc.substring(0, 20) + '...'
        : x.desc
    }));

}

  onClickDetails(id: any) {

    this.visibleDescription = true

    const item = this.payloads.find(z => z.id == id);
    this.detailDescription = item.desc;
    console.log(item.desc);
    // this.dialog.open(DiaLogDisplayMessageComponent, {
    //   width: '300px',
    //   data: item
    // });

  }


  handleFilter(event: any) {
    const createDateFilter = event.filters['create_date'];
    if (createDateFilter) {
      console.log('create_date filter applied:', createDateFilter.value);
      if (createDateFilter.value == null) this.selectedDate = null
    }
  }

  onDateSelected(date: Date, filter: Function) {
    console.log('Date selected:', filter);

    // ส่งค่าไป columnFilter
    filter(date);
  }




}

