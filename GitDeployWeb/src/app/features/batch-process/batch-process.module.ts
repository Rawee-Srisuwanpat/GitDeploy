import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { BatchProcessPageRoutingModule } from './batch-process-routing.module';
import { BatchProcessPageComponent } from './batch-process-page/batch-process-page.component';
import { TreeTableModule } from 'primeng/treetable';
@NgModule({
  declarations: [BatchProcessPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    TreeTableModule,
    BatchProcessPageRoutingModule,
  ]
})
export class BatchProcessPageModule { }
