import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { DeploySpPageComponent } from './deploy-sp-page/deploy-sp-page.component';
import { DeploySpRoutingModule } from './deploy-sp-routing.module';
import { AutoCompleteModule } from 'primeng/autocomplete';

@NgModule({
  declarations: [DeploySpPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    DeploySpRoutingModule
  ]
})
export class DeploySpModule { }
