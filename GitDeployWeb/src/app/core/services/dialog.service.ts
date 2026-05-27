import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, map } from 'rxjs';
import { ApiService } from './api.service';
import { MatDialog } from '@angular/material/dialog';
import { DiaLogMessageComponent } from 'src/app/shared/dialog/dialog-message/dialog-message.component';
import { DiaLogComfirmComponent } from 'src/app/shared/dialog/dialog-confirm/dialog-confirm.component';
import { DiaLogMessagePaymentHistoryComponent } from 'src/app/shared/dialog/dialog-message-payment-history/dialog-message-payment-history.component';

@Injectable({
    providedIn: 'root'
})
export class DialogService {

    constructor(private dialogMat: MatDialog) {}

    showDialogMessage(title, option) {
        const dialogref = this.dialogMat.open(DiaLogMessageComponent , {
            data: {title: title, message: option?.message || 'Data Not Sync, Please Sync Data!', option , message2 :option?.message2 ,message3 : option?.message3},
            enterAnimationDuration: '0ms',
            exitAnimationDuration: '0ms',
        });

        return dialogref;
    }

    showDialogComfirm(title, message = '') {
        const dialogref = this.dialogMat.open(DiaLogComfirmComponent , {
            data: {title: title, message: message|| 'Are you sure?'},
            enterAnimationDuration: '0ms',
            exitAnimationDuration: '0ms',
          });

        return dialogref;
    }

     showDialogMessageInPaymentHistory(title, option) {
        const dialogref = this.dialogMat.open(DiaLogMessagePaymentHistoryComponent , {
            data: {title: title, message: option?.message || 'Data Not Sync, Please Sync Data!', option , message2 :option?.message2 ,message3 : option?.message3},
            enterAnimationDuration: '0ms',
            exitAnimationDuration: '0ms',
        });

        return dialogref;
    }

}
