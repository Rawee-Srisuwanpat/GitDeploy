import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { PathConfigPageRoutingModule } from './path-config-routing.module';
import { PathConfigPageComponent } from './path-config-page/path-config-page.component';
@NgModule({
  declarations: [PathConfigPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    PathConfigPageRoutingModule,
  ]
})
export class PathConfigPageModule { }
