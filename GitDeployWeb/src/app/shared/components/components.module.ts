import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccooutSummaryComponent } from './accoout-summary/accoout-summary.component';
import { AddressDetailComponent } from './address-detail/address-detail.component';
import { BillingInvoiceDetailComponent } from './billing-invoice-detail/billing-invoice-detail.component';
import { CollectionAddressDetailComponent } from './collection-address-detail/collection-address-detail.component';
import { CustomerDetailComponent } from './customer-detail/customer-detail.component';
import { FollowUpHistoryComponent } from './follow-up-history/follow-up-history.component';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomMaterialModule } from 'src/app/custom-material/custom-material.module';
import { FollowUpDetailComponent } from './follow-up-detail/follow-up-detail.component';
import { DirectiveModule } from '../directive';
import { SideNavComponent } from './side-nav/side-nav.component';
import { AnalyzeComponent } from './analyze/analyze.component';
import { FollowupComponent } from './followup/followup.component';
import { DialogComponent } from './dialog/dialog.component';
import { PaymentQrCodeComponent } from './payment-qr-code/payment-qr-code.component';
import { DocushareComponent } from './docushare/docushare.component';
import { QRCodeModule } from 'angularx-qrcode';
import { NgxBarcodeModule } from 'ngx-barcode';
import { DialogBarCodeComponent } from './dialog-barcode/dialog-barcode.component';
import { PaymentBarCodeComponent } from './payment-bar-code/payment-bar-code.component';
import { DocushareImageComponent } from './docushare-image/docushare-image.component';
import { Dialog } from '@angular/cdk/dialog';
import { DialogPdfComponent } from './dialog-pdf/dialog-pdf.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { PaymentHistoryComponent } from './payment-history/payment-history.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { DialogVisitedComponent } from './dialog-visited/dialog-visited.component';




const components = [
  AccooutSummaryComponent,
  AnalyzeComponent,
  AddressDetailComponent,
  BillingInvoiceDetailComponent,
  CollectionAddressDetailComponent,
  CustomerDetailComponent,
  FollowUpHistoryComponent,
  FollowUpDetailComponent,
  FollowupComponent,
  PaymentQrCodeComponent,
  PaymentBarCodeComponent,
  PaymentHistoryComponent,
  DocushareComponent,
  DocushareImageComponent,
  SideNavComponent ,
  DialogComponent,
  DialogBarCodeComponent ,
  DialogPdfComponent ,
  DialogVisitedComponent,
]
@NgModule({
    declarations: [...components],
    exports: [...components],
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        ReactiveFormsModule,
        CustomMaterialModule,
        DirectiveModule,
        QRCodeModule,
        NgxBarcodeModule,
        PdfViewerModule ,
          MatDatepickerModule,
  MatNativeDateModule,
  MatInputModule
    ]
})
export class ComponentsModule { }
