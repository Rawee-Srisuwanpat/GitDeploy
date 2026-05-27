import { NgModule } from '@angular/core';
import { InsertionDirective } from './insertion.directive';
import { OnlynumberDirective } from './OnlynumberDirective';

const IMPORT_DIRECTIVE = [
  InsertionDirective,
  OnlynumberDirective
]
@NgModule({
  declarations: [...IMPORT_DIRECTIVE],
  imports: [],
  exports: [...IMPORT_DIRECTIVE]
})
export class DirectiveModule { }