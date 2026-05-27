import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { AccountInfomationPageComponent } from './account-infomation-page/account-infomation-page.component';
import { AccountInfomationRoutingModule } from './account-infomation-routing.module'


@NgModule({
  declarations: [AccountInfomationPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    AccountInfomationRoutingModule
  ]
})

export class AccountInfomationModule { }
