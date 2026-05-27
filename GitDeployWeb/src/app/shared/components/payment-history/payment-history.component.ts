import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DialogService } from 'src/app/core/services/dialog.service';
import { Router } from '@angular/router';
import { PaymentService } from 'src/app/core/services/payment.service';
import { CalculationService } from 'src/app/core/services/calculation.service';
import { GetCalculatorSIISDataModel, getCalculatorSIISReqModel } from 'src/app/core/model/getCalculatorSIISReqModel';
import { ListAmountModel } from 'src/app/core/model/ListAmountModel';
import html2pdf from 'html2pdf.js';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PDFDocumentProxy } from 'ng2-pdf-viewer';
import { SafeResourceUrl } from '@angular/platform-browser';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { SystemCloseService } from 'src/app/core/services/systemClose.service';



@Component({
  selector: 'app-payment-history',
  templateUrl: './payment-history.component.html',
  styleUrls: ['./payment-history.component.css']
})
export class PaymentHistoryComponent implements OnInit {
  @Input() items: any = Object.assign({});

  constructor(
    public dialog: MatDialog,
    private paymentService: PaymentService,
    private dialogService: DialogService,
    private router: Router,
    private calculationService: CalculationService,
    private cdr: ChangeDetectorRef,
    private snack: MatSnackBar,
    private breakpointObserver: BreakpointObserver,
    public systemCloseService : SystemCloseService,
  ) { }


  options = [
    { value: '1', label: 'Payment' },
    { value: '2', label: 'Close Account' },
  ];

  selectedValue: string = '1';
  selectedRadioStatus = '1';
  isDisabledPayPartial = false

  isDisabledPayAmount = true
  bucket: string[] = []

  totalInst = '0.00'
  payAmount = '0.00';

  today: Date;

  listAmount: ListAmountModel[] = [];

  private pdfViewer: PDFDocumentProxy;
  urlSafe: SafeResourceUrl;
  doc_payment: Blob
  loading = false;
  isMobile = false;

  loadAll = true;


  ngOnInit() {
    //this.today = new Date().toISOString().split('T')[0];

    // this.getDataFromApi()
    console.log(this.items)

    //  this.systemCloseService.getConfigFromApi().subscribe(z => {
    //       if (this.systemCloseService.getIsSystemClose() == true){
    //         const dialog = this.dialogService.showDialogMessage('Warning', { message: this.systemCloseService.message_close_system })
    //         this.loadAll = false;
    //         return;
    //       } 
    //  });

    console.log(this.items.data.paymentHistory)

    this.breakpointObserver
      .observe([Breakpoints.Handset])
      .subscribe(result => {

        //console.log('isMobile :' + this.isMobile)

        if (navigator.maxTouchPoints > 0 &&
          /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
          this.isMobile = result.matches;
        } else {
          this.isMobile = false
        }

      });

  }

  ngAfterViewInit() {



    setTimeout(() => {
      this.today = new Date();
      //this.onCalculate();

      const bucketArray = this.items.data.fields.DS.replace(' ', '').split("/");
      this.bucket = bucketArray

      this.cdr.detectChanges();   // ← แก้ error NG0100

    });
  }


  async onLoaded(pdf: PDFDocumentProxy) {
    this.pdfViewer = pdf;
    console.log('done');
  }

  onClickPrintPaymentHistory() {
    // window.print();
    this.printDiv('print-area');
  }


  async getPaymentReport() {

    try {
      const userLogin =
        getSessionStorage('userSession')[environment?.queryStringParams?.key1];


      this.loading = true
      const divId: string = 'print-area'

      const source = document.getElementById('print-area');
      const clone = source.cloneNode(true) as HTMLElement;
      if (clone) {
        const buttons = clone.querySelectorAll('button.btn.btn-primary');
        buttons.forEach(btn => btn.remove());
      }

      const container = document.createElement('div');
      // container.style.marginTop  = '50px';
      container.style.marginLeft = '20px';
      container.style.marginRight = '20px';

      let scalePaymentSection = 0.6;
      const paymentSection = clone.querySelector('#paymentSection') as HTMLElement;
      paymentSection.style.transform = `scale(${scalePaymentSection})`;
      paymentSection.style.transformOrigin = 'top left';
      paymentSection.style.width = `${100 / scalePaymentSection}%`; 
      paymentSection.style.marginBottom = '-30mm';



      const paymentTable = clone.querySelector('#paymentHistoryId') as HTMLElement;
      let scaleTop = 0.5;

     const rowCount = paymentTable.querySelectorAll('tr').length;
     console.log('rowCount' + rowCount)

     if (rowCount== 9) { // 7
        paymentTable.style.marginBottom = '-55mm';
     }else if (rowCount== 8) { // 6
        paymentTable.style.marginBottom = '-50mm';
     }else if (rowCount== 7) {
       paymentTable.style.marginBottom = '-130px';;
     }else if (rowCount== 6) {
       paymentTable.style.marginBottom = '-100px';;
     }else if (rowCount== 5) {
       paymentTable.style.marginBottom = '-80px';;
     }else if (rowCount== 4) {
       paymentTable.style.marginBottom = '-70px';;
     }else if (rowCount== 3) {
       paymentTable.style.marginBottom = '-50px';;
     }else {
      paymentTable.style.marginBottom = '0';
     }

      paymentTable.style.transform = `scale(${scaleTop})`;
      paymentTable.style.transformOrigin = 'top left';
      paymentTable.style.width = `${100 / scaleTop}%`; 
      paymentTable.style.fontSize = '10pt';



      const calTable = clone.querySelector('#cal_Table') as HTMLElement;

      const wrapper = clone.querySelector('#calWrapper') as HTMLElement;

      const scale = 0.65;

      wrapper.style.transform = `scale(${scale})`;
      wrapper.style.transformOrigin = 'top left';
      wrapper.style.display = 'block';
      wrapper.style.width = `${100 / scale}%`;
      wrapper.style.marginBottom = '-50mm';
      wrapper.style.fontSize = '15pt';
      
      calTable.style.width = '100%';
      calTable.style.tableLayout = 'fixed';

      




      const extraHtml = document.createElement('div');

      const now = new Date();
      const printDate = now.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const printTime = now.toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      // style="margin-bottom:25px;margin-left:20px;"

      extraHtml.innerHTML = `
          <div style="font-size:12px">
            <div><strong>Print Date: &nbsp;&nbsp;&nbsp;&nbsp;</strong> ${printDate}</div>
            <div><strong>Print Time: &nbsp;&nbsp;&nbsp;</strong> ${printTime}</div>
            <div><strong>Print By:   &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</strong> ${userLogin}</div>
          </div>
          
      `;

      container.appendChild(extraHtml);
      container.appendChild(clone);

      const doc_payment: Blob = await (html2pdf() as any)
        .set({
          margin: [8, 8, 8, 8],          // mm
          html2canvas: {
            scale: 4,                 // ความคม (ไม่ใช่การย่อ)
            useCORS: true
          },
          jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait' //'landscape'
          },
          pagebreak: {
            mode: ['avoid-all']         // ⭐ หัวใจของหน้าเดียว
          }
        })
        .from(container)
        .toPdf()
        .outputPdf('blob');

      this.doc_payment = doc_payment;

    } catch (err) {
      console.error(err);
    } finally {
      this.loading = false; // ปิด loading ปลอดภัยสุด
      this.urlSafe = window.URL.createObjectURL(new Blob([this.doc_payment], { type: 'application/pdf' }));
    }
  }




  async onClickSavePaymentHistory() {


    await this.getPaymentReport()

    const blob = new Blob([this.doc_payment], { type: 'application/pdf' });
    console.log('u8 : ' + blob.size)


    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.items?.applicationid}_Payment_${this.items?.data.fields.FN + '_' + this.items?.data.fields.LN}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
    this.snack.open('Save success!', 'OK', { duration: 2000, horizontalPosition: 'right', verticalPosition: 'top', panelClass: ['snack-success'] });


  }







  printDiv(divId: string) {

    const userLogin =
      getSessionStorage('userSession')[environment?.queryStringParams?.key1];

    const select = document.getElementById('payTypeId') as HTMLSelectElement;
    if (select) {
      // loop ในนี้เพียง 1 select
      Array.from(select.options).forEach(option => {
        if (option.value === select.value) {
          option.setAttribute('selected', 'true');
        } else {
          option.removeAttribute('selected');
        }
      });
    }

    const radioFull = document.getElementById('radioFull') as HTMLInputElement;
    const radioPartial = document.getElementById('radioPartial') as HTMLInputElement;

    if (radioFull && radioPartial) {
      if (radioFull.checked) {
        radioFull.setAttribute('checked', 'true');
        radioPartial.removeAttribute('checked');
      } else {
        radioPartial.setAttribute('checked', 'true');
        radioFull.removeAttribute('checked');
      }
    }

    const dateInput = document.getElementById('payDateId') as HTMLInputElement;
    if (dateInput) {
      dateInput.setAttribute('value', dateInput.value);
    }

    const payInput = document.getElementById('payAmountId') as HTMLInputElement;
    if (payInput) {
      payInput.setAttribute('value', payInput.value);
    }


    const printContents = document.getElementById(divId)?.innerHTML;

    const clone = document.getElementById(divId).cloneNode(true) as HTMLElement;

    const paymentTable = clone.querySelector('#paymentHistoryId') as HTMLElement;
    console.log('paymentTable : ' + paymentTable);

    paymentTable.style.transform = 'scale(0.5)'
    paymentTable.style.transformOrigin = 'top left';
    paymentTable.style.width = '100%';
    paymentTable.style.maxWidth = '100%';


    const extraHtml = document.createElement('div');
    const now = new Date();
    const printDate = now.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const printTime = now.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    extraHtml.innerHTML = `
          <div style="margin-bottom:25px;margin-left:20px;">
            <div><strong>Print Date: &nbsp;&nbsp;&nbsp;&nbsp;</strong> ${printDate}</div>
            <div><strong>Print Time: &nbsp;&nbsp;&nbsp;</strong> ${printTime}</div>
            <div><strong>Print By:   &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</strong> ${userLogin}</div>
          </div>
          
      `;

    const originalStyles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map(style => style.outerHTML)
      .join('\n');

    const printWindow = window.open('', '', 'width=1024,height=768');

    printWindow?.document.write(`
    <html>
      <head>
        ${originalStyles}
      </head>
      <body style="zoom: 0.5">
        
        ${extraHtml.innerHTML}

        <div style="margin-left:20px;">
        ${printContents}
        </div>
      </body>
    </html>
  `);

    printWindow?.document.close();

    // ให้ CSS โหลดเสร็จก่อน print
    printWindow?.focus();
    setTimeout(() => {
      printWindow?.print();
      printWindow?.close();
    }, 300);
  }




  numbersOnly(event: any) {
    const input: HTMLInputElement = event.target;
    const raw = input.value;

    // เก็บตำแหน่ง cursor ปัจจุบัน (fallback เป็น 0)
    const selectionStart = input.selectionStart ?? 0;

    // คำนวนตำแหน่งจากท้ายก่อนทำ format (ใช้สำหรับคืน cursor ให้ตำแหน่งใกล้เคียงเดิม)
    const posFromRight = raw.length - selectionStart;

    // 1) เอาอักขระที่ไม่ใช่ตัวเลขและจุดออก
    let v = raw.replace(/[^0-9.]/g, '');

    // 2) ถ้ามีจุดมากกว่า 1 ให้เก็บจุดแรก แล้วตัดจุดอื่นๆ ทิ้ง
    const firstDot = v.indexOf('.');
    if (firstDot !== -1) {
      v = v.slice(0, firstDot + 1) + v.slice(firstDot + 1).replace(/\./g, '');
    }

    // 3) แยก integer และ decimal parts
    let [intPart, decPart] = v.split('.');
    if (intPart === undefined || intPart === '') {
      intPart = '0';
    }

    // ตัด 0 ข้างหน้า แต่ให้เหลือ 0 ถ้าตัวเลขทั้งหมดเป็น 0
    intPart = intPart.replace(/^0+(?=\d)/, '');

    // 4) ใส่ comma ให้ integer part
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    // 5) จำกัด decimal ไม่เกิน 2 หลัก
    if (decPart !== undefined) {
      decPart = decPart.substring(0, 2);
      // ถ้าผู้ใช้เพิ่งพิมพ์จุดแล้วยังไม่พิมพ์ตัวเลขต่อ (เช่น "1,234.") ให้เก็บเครื่องหมายจุดไว้
      input.value = decPart.length > 0 ? `${intPart}.${decPart}` : `${intPart}.`;
    } else {
      input.value = intPart;
    }

    // อัปเดตค่าใน component ถ้าต้องการใช้ภายนอก (เก็บเป็น string ที่มี comma)
    //this.amount = input.value;

    // 6) คืนตำแหน่ง cursor ให้สมเหตุสมผล
    const newLength = input.value.length;
    let newCursor = newLength - posFromRight;

    // ปรับขอบเขต
    if (newCursor < 0) newCursor = 0;
    if (newCursor > newLength) newCursor = newLength;

    // ถ้า newCursor ตรงตำแหน่งของ comma ให้เลื่อนไปข้างหน้า 1 เพื่อให้การพิมพ์ต่อเป็นธรรมชาติ
    // (ไม่บังคับ — แต่ช่วยให้ UX ดีขึ้น)
    if (input.value.charAt(newCursor - 1) === ',') {
      newCursor = newCursor - 1;
    }

    input.setSelectionRange(newCursor, newCursor);

  }


  onSelectChange(event: any) {
    const value = event.target.value;

    if (value == 1) {
      this.selectedRadioStatus = '1';
      this.isDisabledPayPartial = false;
      this.totalInst = '0.00'
      this.payAmount = this.totalInst

    } else {
      this.payAmount = this.totalInst
      this.selectedRadioStatus = '1';
      this.isDisabledPayPartial = true;
      this.isDisabledPayAmount = true;

      this.totalInst = '0.00'
      this.payAmount = this.totalInst

    }
  }

  onRadioChange(event: any) {
    const value = event.target.value;
    // console.log("Selected:", value);
    if (value == 1) {
      this.isDisabledPayAmount = true
      // this.payAmount = this.totalInst
      this.totalInst = '0.00'
      this.payAmount = '0.00'
    } else {
      this.isDisabledPayAmount = false
    }
  }

  onCalculateXXX() {
    // console.log('selectedValue : ' + this.selectedValue);
    // console.log('selectedRadioStatus : ' + this.selectedRadioStatus);
    // console.log('pay : ' + this.payAmount);

    const year = this.today.getFullYear();
    const month = (this.today.getMonth() + 1).toString().padStart(2, '0'); // เดือนเริ่มจาก 0
    const day = this.today.getDate().toString().padStart(2, '0');

    const formatted = `${year}-${month}-${day}`;

    // console.log('pay : ' + formatted);

    const data: GetCalculatorSIISDataModel = {
      contract_no: this.items.applicationid,
      calculator_type: +this.selectedValue,
      pay_type: +this.selectedRadioStatus,
      pay_date: formatted,
      pay_amount: +this.payAmount.replace(',', '')
    }

    const userLogin = getSessionStorage('userSession')[environment?.queryStringParams?.key1]

    const req: getCalculatorSIISReqModel = {
      //user_name: 'TEST|SCS|G2iOJxmBmQPHhFhL/+7+C3JSQflDl8x+ev642DrGFdQ=',
      user_name: userLogin,
      product: 'H',
      data: data

    }

    this.calculationService.getCalculatorSIIS(req).subscribe(z => {
      console.log(z)
      if (z.message_code == '1' && z.message_desc == 'Succes' && z.remark == '') {
        //this.dialogService.showDialogMessage('สามารถทำรายการได้', { message: z.remark, message2: '' })


        this.listAmount = z.result.list_amount

        //this.listAmount = this.listAmount.sort((a, b) => b.id - a.id);

        const keywords = ['Total', 'Total Amount', 'Net Amount', 'Discount'];
        this.totalInst = this.payAmount

        this.listAmount.forEach(x => {

          console.log('this.totalInst :' + this.totalInst)
          console.log('x.text :' + x.text)
          const hasAny = keywords.some(k => x.text.includes(k));

          // default ค่า
          x.Recv_amount = '0.00';
          x.Total_amount = '0.00';
          if (hasAny || data.pay_type !== 2) {
            return;
          }
          //Remove Comma
          const amount = Number(x.amount.replace(/,/g, '')) || 0;
          let totalInst = Number(this.totalInst) || 0;

          if (amount <= 0) {
            return;
          }
          console.log('x.text : 1')



          if (x.text == 'Installment Amount') {
            console.log('zzzx this.totalInst :' + this.totalInst)
            x.Recv_amount = totalInst.toFixed(2);
            //x.Recv_amount = this.totalInst;

            x.Total_amount = String(amount - totalInst);
          } else {
            totalInst = Math.max(0, totalInst - amount);
            this.totalInst = totalInst.toFixed(2);

            console.log('this.totalInst :' + this.totalInst)
            x.Recv_amount = amount.toFixed(2);
            if (totalInst > 0) {
              x.Total_amount = '0.00';
            }
          }


          console.log('this.totalInst :' + this.totalInst)

        })


      } else {
        this.dialogService.showDialogMessage('ไม่สามารถทำรายการได้', { message: z.remark ?? 'Cannot call Calculate', message2: '' })
        this.totalInst = "0.00"
        this.payAmount = "0.00"
      }
    })
  }


  onCalculate() {
    // console.log('selectedValue : ' + this.selectedValue);
    // console.log('selectedRadioStatus : ' + this.selectedRadioStatus);
    // console.log('pay : ' + this.payAmount);

    const year = this.today.getFullYear();
    const month = (this.today.getMonth() + 1).toString().padStart(2, '0'); // เดือนเริ่มจาก 0
    const day = this.today.getDate().toString().padStart(2, '0');

    const formatted = `${year}-${month}-${day}`;

    // console.log('pay : ' + formatted);

    const data: GetCalculatorSIISDataModel = {
      contract_no: this.items.applicationid,
      calculator_type: +this.selectedValue,
      pay_type: +this.selectedRadioStatus,
      pay_date: formatted,
      pay_amount: +this.payAmount.replace(',', '')
    }

    const userLogin = getSessionStorage('userSession')[environment?.queryStringParams?.key1]

    const req: getCalculatorSIISReqModel = {
      //user_name: 'TEST|SCS|G2iOJxmBmQPHhFhL/+7+C3JSQflDl8x+ev642DrGFdQ=',
      user_name: userLogin,
      product: 'H',
      data: data

    }

    this.calculationService.getCalculatorSIIS(req).subscribe(z => {
      console.log(z)
      if (z.message_code == '1' && z.message_desc == 'Succes' && z.remark == '') {
        //this.dialogService.showDialogMessage('สามารถทำรายการได้', { message: z.remark, message2: '' })


        this.listAmount = z.result.list_amount
        
        if (this.listAmount.length == 0) {

          if (z.remark == '') z.remark  = 'listAmount is empty'
          this.dialogService.showDialogMessageInPaymentHistory('ไม่สามารถทำรายการได้', { message: z.remark ?? 'listAmount is empty', message2: 'กรุณาทำรายการใหม่อีกครั้ง' })
        }
        // this.listAmount.forEach(x => {

        // })


      } else {
        this.dialogService.showDialogMessageInPaymentHistory('ไม่สามารถทำรายการได้', { message: z.remark ?? 'Cannot call Calculate', message2: 'กรุณาทำรายการใหม่อีกครั้ง' })
        this.totalInst = "0.00"
        this.payAmount = "0.00"
      }
    })
  }





}
