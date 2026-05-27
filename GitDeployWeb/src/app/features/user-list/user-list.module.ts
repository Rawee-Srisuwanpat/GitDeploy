import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { UserListPageComponent } from './user-list-page/user-list-page.component';
import { UserListRoutingModule } from './user-list-routing.module';

@NgModule({
  declarations: [UserListPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    UserListRoutingModule
  ]
})
export class UserListModule { }
