import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CollectionRoutingModule } from './collection-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { CollectionPageComponent } from './collection-page/collection-page.component';

@NgModule({
  declarations: [CollectionPageComponent],
  imports: [
    CommonModule,
    SharedModule,
    CollectionRoutingModule
  ]
})
export class CollectionModule { }
