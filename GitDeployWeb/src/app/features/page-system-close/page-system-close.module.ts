import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { PageSystemCloseRoutingModule } from './page-system-close-routing.module';
import { PageSystemCloseComponent } from './page-system-close/page-system-close.component';


@NgModule({
  declarations: [PageSystemCloseComponent],
  imports: [
    CommonModule,
    SharedModule,
    PageSystemCloseRoutingModule
  ]
})

export class PageSystemCloseModule { }
