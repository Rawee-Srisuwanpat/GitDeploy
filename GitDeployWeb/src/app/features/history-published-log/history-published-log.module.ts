import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { HistoryPublishedLogPageComponent } from './history-published-log-page/history-published-log-page.component';
import { HistoryPublishedLogRoutingModule } from './history-published-log-routing.module';

@NgModule({
  declarations: [HistoryPublishedLogPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    HistoryPublishedLogRoutingModule
  ]
})
export class HistoryPublishedLogModule { }
