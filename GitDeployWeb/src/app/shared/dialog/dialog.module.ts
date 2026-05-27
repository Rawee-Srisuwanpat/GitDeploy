import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DirectiveModule } from 'src/app/shared/directive';
import { DialogListItemComponent } from './dailog-list-item/dailog-list-item.component';
import { DiaLogComfirmComponent } from './dialog-confirm/dialog-confirm.component';
import { DialogShowImageComponent } from './dailog-show-img/dailog-show-img.component';
import { DiaLogMessageComponent } from './dialog-message/dialog-message.component';
import { CustomMaterialModule } from 'src/app/custom-material/custom-material.module';
import { DialogDatepickerComponent } from './dailog-datepicker/dailog-datepicker.component';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DiaLogMessagePaymentHistoryComponent } from './dialog-message-payment-history/dialog-message-payment-history.component';
import { DiaLogAddConnectionDbConfigComponent } from './dialog-addConnectionDbConfig/dialog-addConnectionDbConfig.component';
import { DiaLogDisplayMessageComponent } from './dialog-display-message/dialog-display-message.component';
import { MatDialog } from '@angular/material/dialog';
import { DialogAddGroupNameConfigComponent } from './dialog-addGroupNameConfig/dialog-addGroupNameConfig.component';
import { DialogAddGroupDetailComponent } from './dialog-addGroupDetail/dialog-addGroupDetail.component';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';

const IMPORT_COMPONENT = [
  DiaLogComfirmComponent,
  DialogListItemComponent,
  DialogShowImageComponent,
  DiaLogMessageComponent,
  DiaLogMessagePaymentHistoryComponent,
  DialogDatepickerComponent,
  DiaLogAddConnectionDbConfigComponent,
  DialogAddGroupNameConfigComponent,
  DialogAddGroupDetailComponent,
  DiaLogDisplayMessageComponent,

]
@NgModule({
  imports: [CommonModule, FormsModule, DirectiveModule, MatFormFieldModule, MatInputModule, MatDatepickerModule, MatNativeDateModule, CustomMaterialModule, MonacoEditorModule],
  declarations: [...IMPORT_COMPONENT],
  entryComponents: [...IMPORT_COMPONENT]
})
export class DialogModule { }
