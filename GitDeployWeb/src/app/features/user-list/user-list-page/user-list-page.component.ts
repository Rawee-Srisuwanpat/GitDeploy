import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MessageService } from 'primeng/api';
import { firstValueFrom } from 'rxjs';
import { JobResponse } from 'src/app/core/model/JobResponse';
import { GitApiService } from 'src/app/core/services/gitApiService';
import { getSessionStorage } from 'src/app/core/utilities';
import { DiaLogAddConnectionDbConfigComponent } from 'src/app/shared/dialog/dialog-addConnectionDbConfig/dialog-addConnectionDbConfig.component';
import { DiaLogDisplayMessageComponent } from 'src/app/shared/dialog/dialog-display-message/dialog-display-message.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-user-list-page',
  templateUrl: './user-list-page.component.html',
  styleUrls: ['./user-list-page.component.css'],
  providers: [MessageService]
})
export class UserListPageComponent implements OnInit {

  constructor(
    private gitApiService: GitApiService,
    private dialog: MatDialog,
    private messageService: MessageService) { }

  payload = []

  clonedRows: { [s: string]: any } = {};

  payloads = []

  selectedDate: Date;

  isDoingAction = false;
  blocked = false;

  // สำหรับ Editor ปกติ
  // editorOptions = { theme: 'vs-dark', language: 'typescript' };
  // code: string = 'const message = "Hello World";';

  // สำหรับ Diff Editor
  // diffOptions = { theme: 'vs-dark', readOnly: true };
  // oldCode: string = 'const x = 10;\nconsole.log(x);';
  // newCode: string = 'const x = 20; // แก้ไขค่า\nconsole.log(x);\n// เพิ่มคอมเมนต์';


  diffOptions = {
  theme: 'vs-dark',
  automaticLayout: true,
  readOnly: true,
  renderSideBySide: true,
  wordWrap: 'on',
  minimap: {
    enabled: false
  }
};

originalModel = {
  code: `SELECT * FROM customer`,
  language: 'sql'
};

modifiedModel = {
  code: `SELECT id,name FROM customer`,
  language: 'sql'
};

  ngOnInit() {
    this.getInintData()
  }

  getInintData() {
    this.blocked = true;
    this.gitApiService.getUser().subscribe(z => {
      console.log(z)
      this.payloads = z.payload
      this.payload = z.payload.map(x => ({
        ...x,
        create_date: new Date(x.create_date)
      }));
      this.blocked = false;
    })
  }




  handleFilter(event: any) {
    const createDateFilter = event.filters['create_date'];
    if (createDateFilter) {
      console.log('create_date filter applied:', createDateFilter.value);
      if (createDateFilter.value == null) this.selectedDate = null
    }
  }

  onDateSelected(date: Date, filter: Function) {
    console.log('Date selected:', filter);

    // ส่งค่าไป columnFilter
    filter(date);
  }


  editingRowKeys: { [key: string]: boolean } = {};

  addRow() {
    this.isDoingAction = true;
    const newRow = {
      id: 0,
      user_name: '',
      first_name: '',
      last_name: '',
      is_active: '',
      create_date: '',
      create_by: '',
      update_date: '',
      update_by: '',
      isNew: true
    };
    // เพิ่มบนสุด
    this.payload = [newRow, ...this.payload];

    // เปิด edit mode ทันที
    this.editingRowKeys[newRow.id] = true;
  }

  onRowEditInit(user: any) {
    this.isDoingAction = true;
    this.clonedRows[user.id] = { ...user };
    console.log('onRowEditInit')
  }

  onRowEditSave(user: any) {

    const userName = user.user_name?.trim();
    const firstName = user.first_name?.trim();
    const lastName = user.last_name?.trim();
    const isActive = String(user.is_active).trim();

    if (!userName) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid user_name' });
      this.editingRowKeys[user.id] = true;
      return;
    }

    if (!firstName) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid first_name' });
      this.editingRowKeys[user.id] = true;
      return;
    }

    if (!lastName) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid last_name' });
      this.editingRowKeys[user.id] = true;
      return;
    }

    if (isActive !== '0' && isActive !== '1') {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Invalid is_active' });
      this.editingRowKeys[user.id] = true;
      return;
    }
    let create_by = getSessionStorage('userSession')?.loginid || 0
    if (user.isNew) {
      this.gitApiService.addUser(user, create_by).subscribe(z => {
        if (z.status_code == '00') {
          user.isNew = false;
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User is updated' });
          this.isDoingAction = false;

          // ลบ clone
          delete this.clonedRows[user.id];

          this.getInintData()
        } else {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: z.message || 'Failed to add user' });
          this.editingRowKeys[user.id] = true;
        }
      });

      console.log('onRowEditSave')
    } else {
      console.log('Saving existing user:', user);
      this.gitApiService.editUser(user, create_by).subscribe(z => {
        if (z.status_code == '00') {
          user.isNew = false;
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User is updated' });
          this.isDoingAction = false;

          // ลบ clone
          delete this.clonedRows[user.id];

          this.getInintData()
        } else {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: z.message || 'Failed to add user' });
          this.editingRowKeys[user.id] = true;
        }
      });
    }


  }

  onRowEditCancel(user: any, index: number) {
    console.log('onRowEditCancel')
    this.isDoingAction = false;

    if (user.isNew) {

      this.payload.splice(index, 1);

    } else {
      console.log('Canceling edit on existing row');
      this.payload[index] = this.clonedRows[user.id];
    }

    // ลบ clone
    delete this.clonedRows[user.id];
    // refresh table
    this.payload = [...this.payload];
  }






}

