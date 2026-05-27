import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { ContactNoteDetailComponent } from './contact-note-detail/contact-note-detail-page.component';
import { ContactNoteDetailRoutingModule } from './contact-note-detail-routing.module';

@NgModule({
  declarations: [ContactNoteDetailComponent],
  imports: [
    CommonModule,
    SharedModule,
    ContactNoteDetailRoutingModule
  ]
})
export class ContactNoteDetailModule { }
