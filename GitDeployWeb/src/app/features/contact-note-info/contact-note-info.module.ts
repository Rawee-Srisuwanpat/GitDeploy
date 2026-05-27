import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { ContactNoteInfoRoutingModule } from './contact-note-info-routing.module';
import { ContactNoteInfoComponent } from './contact-note-info/contact-note-info-page.component';

@NgModule({
  declarations: [ContactNoteInfoComponent],
  imports: [
    CommonModule,
    SharedModule,
    ContactNoteInfoRoutingModule
  ]
})
export class ContactNoteInfoModule { }
