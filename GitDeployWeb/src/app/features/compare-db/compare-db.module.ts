import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { CompareDbPageComponent } from './compare-db-page/compare-db-page.component';
import { CompareDbRoutingModule } from './compare-db-routing.module';

@NgModule({
  declarations: [CompareDbPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    CompareDbRoutingModule
  ]
})
export class CompareDbModule { }
