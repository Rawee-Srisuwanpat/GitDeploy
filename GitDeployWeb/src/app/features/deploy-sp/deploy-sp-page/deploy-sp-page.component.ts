import { Component, ElementRef, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { JobResponse } from 'src/app/core/model/JobResponse';
import { GitApiService } from 'src/app/core/services/gitApiService';
import { SignalrService } from 'src/app/core/services/signalR.service';
import { DiaLogAddConnectionDbConfigComponent } from 'src/app/shared/dialog/dialog-addConnectionDbConfig/dialog-addConnectionDbConfig.component';
import { DiaLogDisplayMessageComponent } from 'src/app/shared/dialog/dialog-display-message/dialog-display-message.component';
import { environment } from 'src/environments/environment';
import { ConfirmationService, MenuItem, TreeNode } from 'primeng/api';
import { Table } from 'primeng/table';
import { DialogAddGroupDetailComponent } from 'src/app/shared/dialog/dialog-addGroupDetail/dialog-addGroupDetail.component';
import { EditGroupDetailReqModel } from 'src/app/core/model/EditGroupDetailReqModel';
import { getSessionStorage } from 'src/app/core/utilities';


@Component({
  selector: 'app-deploy-sp-page',
  templateUrl: './deploy-sp-page.component.html',
  styleUrls: ['./deploy-sp-page.component.css'],
  providers: [ConfirmationService]
})
export class DeploySpPageComponent implements OnInit, AfterViewInit {

  constructor(
    private gitApiService: GitApiService,
    private dialog: MatDialog,
    private signalrService: SignalrService,
    private confirmationService: ConfirmationService
  ) { }


  @ViewChild('col1') col1!: ElementRef;
  @ViewChild('col2') col2!: ElementRef;
  @ViewChild('col3') col3!: ElementRef;

  @ViewChild('divtable') divtable!: ElementRef;

  @ViewChild('dt') dt!: Table;

  @ViewChild('divSignal') divSignal!: ElementRef;

  menuItems: MenuItem[] = [];
  selectedNode!: TreeNode;

  // defaultSelected: boolean
  filterMode: string = 'lenient';

  isShowButtonPublish: boolean = false

  files = [
    // { name: 'file1.sql', selected: false },
    // { name: 'file2.sql', selected: false },
    // { name: 'file3.sql', selected: false },
    // { name: 'file4.sql', selected: false },
    // { name: 'file5.sql', selected: false },
  ];

  files_backup = [
    { name: 'file1.sql', selected: false },
    { name: 'file2.sql', selected: false },
    { name: 'file3.sql', selected: false },
    { name: 'file4.sql', selected: false },
    { name: 'file5.sql', selected: false },
  ];
  activeIndex: number | null = null;

  commit_id: string = 'dev' //'d7f90ab9601d989180c3de0d30a812d4db8b93b9'
  target_branch_name: string = 'main'
  selectedAmount: string = 'N/A'
  publishtedAmount: string = 'N/A'
  jobStatus: string = '-'
  message: string = 'Server=128.1.5.161;Database=FieldRecording;TrustServerCertificate=True;Persist Security Info=True;User ID=sa;Password=12345678'


  itemsDropDownDatabaseList = [];
  //selectedValue = '';
  selectedItemsDropDownDatabaseList: any[] = [];
  allitemsDropDownDatabaseList: any[] | undefined;

  mode: string = "all"; // default

  isDiffOnly: string = '0'


  itemsDropdown: any[] | undefined;
  valueDropdown: any;
  allItems: any[] | undefined;

  itemsDropdownTarget: any[] | undefined;
  valueDropdownTarget: any;

  itemsDropdownGroupName: any[] | undefined;
  valueDropdownGroupName: any | undefined;
  allItemsGroupName: any[] | undefined;

  filterText: string = ''

  signalRText: string = 'Welcome ' +getSessionStorage('userSession')[environment?.queryStringParams?.key1]
  + '. Good to see you! , Hope everything’s going smoothly for you.\nPlease select branch and files to publish.\n';

  filesTree: TreeNode[] = [];
  selectedFiles!: TreeNode[];

  filesTreeBatchGroupDetail: TreeNode[] = [];
  selectedFilesBatchGroupDetail!: TreeNode[];

  blocked = false;
  IsCheckedGetEncodding = false;


   lines = [ 'I' , 'Love','You']
   currentLineIndex = 0; 

   text = `
                   /\                                  
                  /**\
                 /****\
                /******\
               /********\
              /**********\
             /************\
            /**************\
                   ||
                   ||
`;

box = `
╔═══════════════════════╗
║   GIT DEPLOY SYSTEM   ║
╠═══════════════════════╣
║  Repository           ║
║  Choose Multi Target  ║
║  Deploy Ready         ║
╚═══════════════════════╝
`;

  ngOnInit() {

      this.draw()
       


    console.log('Is PROD : ' + environment.production)
    this.getInit()

    this.signalrService.startConnection('dev');

    this.signalrService.onReceiveLog((data) => {
      console.log('signalr message : ', data);

      if (!this.signalRText.includes(data.file)) {
        if (this.signalRText == '') {
          this.signalRText += data.file + '\n'
          this.signalRText += this.highlightEncoding(data.message) + '\n'
        } else {
          this.signalRText += "=================================================================" + '\n'
          this.signalRText += data.file + '\n'
          this.signalRText += this.highlightEncoding(data.message)+ '\n'
        }
      } else {
        this.signalRText += this.highlightEncoding(data.message) + '\n'
      }

      const el = document.querySelector('.log-content');
      el.scrollTop = el.scrollHeight;


      // const file = this.files.find(f => f.name === data.file);
      // if (file) {
      //   file.logs.push(data.message);
      // }
    });


    this.menuItems = [
      // {
      //   label: 'View',
      //   icon: 'pi pi-eye',
      //   command: () => {
      //     console.log('VIEW', this.selectedNode);
      //   }
      // },
      {
        label: 'Edit',
        icon: 'pi pi-pencil',
        command: () => {
          console.log('EDIT', this.selectedNode);
          this.editBatchDetails()
        }
      },
      {
        separator: true
      },
      {
        label: 'Delete',
        icon: 'pi pi-trash',
        command: () => {
          console.log('DELETE', this.selectedNode);
          this.deleteBatchDetails()
        }
      }
    ];

  }

  draw() {
   
          if (this.currentLineIndex < 1) {
            this.signalRText += this.box + '\n';
            this.currentLineIndex++;

            setTimeout(()=>this.draw(), 1000); // รอ 1 วินาที ก่อนแสดงบรรทัดถัดไป
            
          }
          
  }


highlightEncoding(text: string): string {

  if (!text) {
    return '';
  }

  return text.replace(
     /Encoding:(.*)/g,
    '<br><span class="encoding-error">Encoding:$1</span><br>'
  );
}

highlightEncodingTree(text: string): string {

  if (!text) {
    return '';
  }

  return text.replace(
    /(\.sql)(.*)/gi,
    (match, sqlPart, encodingPart) => {

      const cssClass =
        encodingPart.includes('UTF-8')
          ? 'utf-success'
          : 'utf-error';

      return `${sqlPart}<span class="${cssClass}">${encodingPart}</span>`;
    }
  );
}


  editBatchDetails() {
    const dialogRef = this.dialog.open(DialogAddGroupDetailComponent, {
      width: '590px',
      data: {
        isNew: '0',
        items: '',
      }

    });

    //let selectedItemsDetail: any[] = [];
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const req: EditGroupDetailReqModel = {
          id: 0,
          is_active: result.name == 'active' ? '1' : '0',
          is_run_onetime: result.detail == 'oneTime' ? '1' : '0',
          list_id: [this.selectedNode.data.id],
          create_by: getSessionStorage('userSession')?.loginid
        };

        // selectedItemsDetail.forEach(z => {
        //   req.list_id.push(z.id);
        // })

        // console.log(req)



        this.gitApiService.updateGroupDetail(req).subscribe(z => {
          let message = ''
          z.payload.forEach(x => {
            message += x.file_name + ':' + x.status_data_by_row + ':' + x.status_data_by_row_desc + '\n'
          })
          alert(z.status_code + ',' + z.status_description + ',' + z.status_text + '\n' + message)
          //this.onSelectGroupName()

          const mockEvent = {
            value: this.valueDropdownGroupName
          };

          this.onSelectGroupName(mockEvent);
        })

      }
    });
  }
  deleteBatchDetails() {

    this.confirmationService.confirm({
      message: 'Are you sure you want to delete?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',

      accept: () => {
        //this.deleteItem(item);
      },

      reject: () => {
        console.log('cancel');
      }
    });

    if (confirm('Delete this item?')) {
      const req: EditGroupDetailReqModel = {
        id: 0,
        is_active: '0',
        is_run_onetime: '0',
        list_id: [this.selectedNode.data.id],
        create_by: getSessionStorage('userSession')?.loginid
      };

      this.gitApiService.deleteGroupDetail(req).subscribe(z => {
        let message = ''
        z.payload.forEach(x => {
          message += x.file_name + ':' + x.status_data_by_row + ':' + x.status_data_by_row_desc + '\n'
        })
        alert(z.status_code + ',' + z.status_description + ',' + z.status_text + '\n' + message)

        const mockEvent = {
          value: this.valueDropdownGroupName
        };

        this.onSelectGroupName(mockEvent);
      })
    }
  }

  resizeObserver!: ResizeObserver;
  ngAfterViewInit(): void {
    this.resizeObserver = new ResizeObserver(() => {

      this.updateTableHeight();

    });

    this.resizeObserver.observe(
      this.divtable.nativeElement
    );

    this.updateTableHeight();
  }

  updateTableHeight(): void {

    const el =
      this.divtable.nativeElement as HTMLElement;

    const height = el.offsetHeight;

    // เผื่อ header/padding
    this.tableHeight = (height - 5) + 'px';

    console.log('Updated table height:', this.tableHeight);

  }


  publishedFiles: any[] = [];
  isPublishing = false;
  polling = false;




  getInit() {

    this.getDbConection()

    this.getAllBranchNameInGit()

    this.getGroupName()
  }

  getGroupName() {
    this.gitApiService.getGroupNameConfig()
      .subscribe(x => {
        //console.log('aaa', x)
        this.allItemsGroupName = x.payload
          .filter(item => item.is_delete === 0)
          .map(item => ({
            group_code: item.group_code,
            group_name: item.group_name
          }))
      });
  }

  getAllBranchNameInGit() {
    this.gitApiService.getAllBranchNameInGit()
      .subscribe(x => {
        //console.log('aaa', x)
        this.allItems = x.payload.map(item => item.name)
      });
  }


  filterByText() {
    console.log(this.files)

    if (this.filterText == '') {
      this.files = this.files_backup
    }

    this.files = this.files.filter(z => {
      return z.name.toLowerCase().includes(this.filterText.toLowerCase())
    })
  }

  clearFilterByText() {
    this.files = this.files_backup
    this.filterText = ''
  }

  expandRecursive(node: TreeNode, isExpand: boolean) {
    if (node.expanded === isExpand) return; // 🔥 กันทำงานซ้ำ

    node.expanded = isExpand;

    if (node.children) {
      node.children.forEach(child =>
        this.expandRecursive(child, isExpand)
      );
    }
  }

  expandAll() {
    this.filesTree.forEach(node => this.expandRecursive(node, true));
    this.filesTree = [...this.filesTree];
  }

  collapseAll() {
    this.filesTree.forEach(node => this.expandRecursive(node, false));
    this.filesTree = [...this.filesTree]; // trigger change detection
  }

  expandAllTab2() {
    this.filesTreeBatchGroupDetail.forEach(node => this.expandRecursive(node, true));
    this.filesTreeBatchGroupDetail = [...this.filesTreeBatchGroupDetail];
  }

  collapseAllTab2() {
    this.filesTreeBatchGroupDetail.forEach(node => this.expandRecursive(node, false));
    this.filesTreeBatchGroupDetail = [...this.filesTreeBatchGroupDetail]; // trigger change detection
  }


  getDbConection() {
    this.gitApiService.getDropDownConnection()
      .subscribe(x => {
        this.itemsDropDownDatabaseList = x.result
        this.allitemsDropDownDatabaseList = x.result
      });
  }

  async publish() {

     this.publishedFiles = []

    let userSession = getSessionStorage('userSession')
    console.log('userSession : ', userSession)
    console.log(this.selectedFiles)
    if (this.selectedItemsDropDownDatabaseList.length == 0) {
      alert('Please choose database target')
      return
    }
    this.isPublishing = true;
    this.polling = true;



    // const selected = this.files.filter(f => f.selected);

    // this.selectedAmount = selected.length + '';

    // await this.publishFilesToApi(selected.map(x => x.name), this.commit_id, this.selectedItems);

    const selectedDb = this.selectedItemsDropDownDatabaseList.map(f => {
      return f.id;
    });

    this.selectedAmount = this.selectedFiles.length + '';


    const selectedFileInGit = this.selectedFiles
      .filter(x => x.data.fullPath?.toLowerCase().includes('.sql'))
      .map(x => 
        x.data.fullPath.substring(0,x.data.fullPath.toLowerCase().indexOf('.sql') + 4)
      )

    console.log(selectedFileInGit)


    await this.publishFilesToApi(selectedFileInGit, this.commit_id, selectedDb, userSession.loginid);




    await new Promise(res => setTimeout(res, 2000)); // ⏱️ รอ 2 วิ

    while (this.polling) {
      await new Promise(res => setTimeout(res, 2000)); // ⏱️ รอ 2 วิ

      const res = await this.getFilesStatus(this.commit_id);

      // this.publishedFiles = res.files.filter(x => {
      //   return x.status === 'Done' || x.status === 'Running'
      // });

      this.publishedFiles = res.files

      this.publishtedAmount = this.publishedFiles.filter(z => {
        return z.status === 'Done'
      }).length + ''

      // 🔥 คุณกำหนด logic เอง
      //const isDone = res.files.every(f => f.status === 'Done');

      if (res.status == '0') { // Running
        this.jobStatus = 'Running'
      }

      if (res.status == '3') { // Failed
        this.jobStatus = 'Failed'
        break;
      }

      if (res.status == '2') { // Cancelled
        this.jobStatus = 'Cancelled'
        this.publishedFiles = res.files
        break;
      }

      if (res.status == '1') { // Completed isDone ||
        this.jobStatus = 'Completed'
        this.publishedFiles = res.files

        break;
      }
    }


    // mock publish
    //this.publishedFiles = [...this.publishedFiles, ...selected];

    // reset checkbox
    this.files.forEach(f => f.selected = false);

    this.selectedFiles = [];
    this.isPublishing = false;
    this.selectedAmount = 'N/A'
    this.publishtedAmount = this.publishtedAmount
    this.files = []
  }

  async publish2() {
    this.publishedFiles = []
    let userSession = getSessionStorage('userSession')
    console.log(this.selectedItemsDropDownDatabaseList)
    if (this.selectedItemsDropDownDatabaseList.length == 0) {
      alert('Please choose database target')
      return
    }
    this.isPublishing = true;
    this.polling = true;


    //this.selectedAmount = this.selectedFiles.length + '';
    const selectedDb = this.selectedItemsDropDownDatabaseList.map(f => {
      return f.id;
    });

    await this.publishFilesToApi2([], this.commit_id, selectedDb, this.valueDropdownGroupName.group_code, userSession.loginid);


    await new Promise(res => setTimeout(res, 2000)); // ⏱️ รอ 2 วิ

    while (this.polling) {
      await new Promise(res => setTimeout(res, 2000)); // ⏱️ รอ 2 วิ

      const res = await this.getFilesStatus(this.commit_id);


      this.publishedFiles = res.files

      this.publishtedAmount = this.publishedFiles.filter(z => {
        return z.status === 'Done'
      }).length + ''


      if (res.status == '0') { // Running
        this.jobStatus = 'Running'
      }

      if (res.status == '3') { // Failed
        this.jobStatus = 'Failed'
        break;
      }

      if (res.status == '2') { // Cancelled
        this.jobStatus = 'Cancelled'
        this.publishedFiles = res.files
        break;
      }

      if (res.status == '1') { // Completed isDone ||
        this.jobStatus = 'Completed'
        this.publishedFiles = res.files

        break;
      }
    }


    // reset checkbox
    this.files.forEach(f => f.selected = false);

    this.selectedFiles = [];
    this.isPublishing = false;
    this.selectedAmount = 'N/A'
    this.publishtedAmount = this.publishtedAmount
  }

  getStatusClass(status: string) {
    if (status === 'Done') return 'status-done';
    if (status === 'Failed') return 'status-failed';
    if (status === 'Inactive') return 'status-Inactive';
    if (status === 'SkipOnRuleOneTime') return 'status-SkipOnRuleOneTime';
    if (status === 'Running') return 'status-running';
    return 'status-default';
  }

  getStatusIcon(row: any) {
    if (row.SkipOnRuleOneTime === 'SkipOnRuleOneTime')
      return 'pi pi-forward';

    switch (row.status) {
      case 'Done': return 'pi pi-check-circle';
      case 'Failed': return 'pi pi-times-circle';
      case 'Inactive': return 'pi pi-minus-circle';
      case 'SkipOnRuleOneTime': return 'pi pi-info-circle';
      case 'Running': return 'pi pi-sync';
      case 'Pending': return 'pi pi-spinner';
      default: return '';
    }
  }

  cancel() {
    //if (this.isPublishing) return;

    //this.files.forEach(f => f.selected = false);

    this.polling = false; // 🔥 หยุด loop frontend

    this.gitApiService.cancelJob(this.commit_id)
      .subscribe(x => {
        console.log('Cancelled');
        console.log('Cancelled :', x);

        this.publishedFiles = x.files
        this.jobStatus = 'Cancelled'
      });


  }

  // selectAll() {

  //   this.defaultSelected = !this.defaultSelected
  //   this.files.forEach(f => f.selected = this.defaultSelected);
  // }

  fetchFileData() {

    this.selectedFiles = []
    this.commit_id = this.valueDropdown
    if (this.commit_id == '') {
      alert('Please input branch name')
      return
    }
    this.getFilesFromGitApi()
  }


  getFilesFromGitApi() {

    this.blocked = true;

    this.filterText = ''


    if (this.mode === "diff") {
      this.isDiffOnly = '1'
    } else {
      this.isDiffOnly = '0'
    }

    var commit_id = this.commit_id;
    var branch_name = this.commit_id;

    this.target_branch_name = this.valueDropdownTarget ?? ''
    branch_name = this.valueDropdown


    let isGetEncoding = this.IsCheckedGetEncodding ? '1' : '0'
    console.log('isGetEncoding : ', isGetEncoding)
    this.gitApiService.getFilesFromGitAsync(branch_name, commit_id, this.isDiffOnly, this.target_branch_name, isGetEncoding).subscribe(z => {
      if (z.status_code == '00') {
        this.files = z.files.map((f: string) => ({
          name: f,
          selected: false
        }));

        this.files_backup = structuredClone(this.files);
        //this.commit_id = z.id
        //console.log('item :', this.items.length)

        // this.filesTree = this.files_backup.map(f => ({
        //   label: f.name,
        //   data: f,
        //   leaf: true
        // }));

        this.filesTree = this.buildTree(this.files_backup);



      } else {
        console.log(z)
      }

      this.blocked = false;
    })
  }


  buildTree(files: { name: string; selected: boolean }[]): TreeNode[] {
    const root: TreeNode[] = [];

    files.forEach(file => {
      const parts = file.name.split('/');
      let currentLevel = root;
      let currentPath = '';

      parts.forEach((part, index) => {
        currentPath = currentPath ? `${currentPath}/${part}` : part;

        let existingNode = currentLevel.find(n => n.label === part);

        if (!existingNode) {
          existingNode = {
            label: part,
            children: [],
            leaf: index === parts.length - 1,
            data: {
              fullPath: currentPath,
              file: index === parts.length - 1 ? file : null
            }
          };

          currentLevel.push(existingNode);
        }

        currentLevel = existingNode.children!;
      });
    });

    return root;
  }

  buildTreeForTab2(data: any[]): TreeNode[] {

    const roots: TreeNode[] = [];
    const branchMap: any = {};

    data.forEach(item => {

      // root branch
      if (!branchMap[item.branch_name]) {
        branchMap[item.branch_name] = {
          label: item.branch_name,

          data: {
            id: item.group_code,
            label: item.branch_name,
            is_active: null,
            is_run_onetime: null
          },

          expanded: true,
          children: []
        };

        roots.push(branchMap[item.branch_name]);
      }

      let currentChildren = branchMap[item.branch_name].children;

      // split path by /
      const parts = item.file_name.split('/');

      parts.forEach((part: string, index: number) => {

        let node = currentChildren.find((x: any) => x.label === part);

        if (!node) {
          const isLeaf = index === parts.length - 1;
          node = {
            label: part,

            data: {
              id: isLeaf ? item.id : null,
              label: part,
              is_active: isLeaf ? item.is_active : null,
              is_run_onetime: isLeaf
                ? item.is_run_onetime
                : null
            },

            expanded: true,
            //leaf: index === parts.length - 1,
            //children: []
            leaf: isLeaf,
            children: isLeaf
              ? undefined
              : []
          };

          currentChildren.push(node);
        }

        currentChildren = node.children;
      });

    });

    return roots;
  }


  onCheckboxChange(event: any) {
    const value = +event.target.value;

    if (event.target.checked) {
      this.selectedItemsDropDownDatabaseList.push(value);
    } else {
      this.selectedItemsDropDownDatabaseList = this.selectedItemsDropDownDatabaseList.filter(x => x !== value);
    }
  }


  publishFilesToApi(selected, commit_id, message, create_by) {
    this.signalRText = ''
    this.gitApiService.publishFilesToApi(commit_id, selected, message, create_by).subscribe(z => {
      if (z.status_code == '00') {
        this.files = z.files.map((f: string) => ({
          name: f,
          selected: false
        }));
        //this.commit_id = z.id

      } else {
        console.log(z)
      }
    })
  }

  publishFilesToApi2(selected, commit_id, message, group_code, create_by) {
    this.signalRText = ''
    this.gitApiService.publishFilesToApi2(commit_id, selected, message, group_code, create_by).subscribe(z => {
      if (z.status_code == '00') {
        this.files = z.files.map((f: string) => ({
          name: f,
          selected: false
        }));
        //this.commit_id = z.id

      } else {
        console.log(z)
      }
    })
  }

  async getFilesStatus(commit_id: string): Promise<JobResponse> {
    return await firstValueFrom(
      this.gitApiService.getFileStatus(commit_id)
    );


  }


  onClickFileByRow(i) {
    this.activeIndex = i
  }

  getDatabaseTargetName(id: any): string {
    const found = this.allitemsDropDownDatabaseList.find(x => x.id == id);
    return found ? found.name : '';
  }


  openDialog() {
    let userSession = getSessionStorage('userSession')
    const dialogRef = this.dialog.open(DiaLogAddConnectionDbConfigComponent, {
      width: '370px',
      data: {
        isNew: '1',
        items: this.allitemsDropDownDatabaseList,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('ค่าที่ได้:', result);

        this.gitApiService.addDbConfig(result.name, result.detail, userSession.loginid).subscribe(z => {
          alert(z.status_code + ',' + z.status_description + ',' + z.status_text)
          this.getDbConection()

        })

      }
    });
  }

  editDbConfig() {

    //console.log(this.items)
    //console.log(this.selectedItems)
    let userSession = getSessionStorage('userSession')

    if (this.selectedItemsDropDownDatabaseList.length == 0) {
      alert('โปรดเลือกรายการที่ต้องการ');
      return
    }

    if (this.selectedItemsDropDownDatabaseList.length > 1) {
      alert('แก้ไขได้ทีละ 1 รายการ');
      return
    }

    // console.log('qqq: ',JSON.stringify(this.selectedItemsDropDownDatabaseList) )
    // return


    const itemSelected = this.allitemsDropDownDatabaseList.filter(z => {
      return z.id == this.selectedItemsDropDownDatabaseList[0].id
    })
    const dialogRef = this.dialog.open(DiaLogAddConnectionDbConfigComponent, {
      width: '370px',
      data: {
        isNew: '0',
        items: itemSelected[0],
      }

    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        //console.log('ค่าที่ได้:', result);

        this.gitApiService.editDbConfig(this.selectedItemsDropDownDatabaseList[0] + '', result.name, result.detail, userSession.loginid).subscribe(z => {
          alert(z.status_code + ',' + z.status_description + ',' + z.status_text)
          this.getDbConection()

        })

      }
    });
  }

  removeDbConfig() {

    if (this.selectedItemsDropDownDatabaseList.length == 0) {
      alert('โปรดเลือกรายการที่ต้องการลบ');
      return
    }

    if (this.selectedItemsDropDownDatabaseList.length > 1) {
      alert('ลบได้ทีละ 1 รายการ');
      return
    }
    this.gitApiService.removeDbConfig(this.selectedItemsDropDownDatabaseList[0].id + '').subscribe(z => {
      alert(z.status_code + ',' + z.status_description + ',' + z.status_text)
      this.getDbConection()
      this.selectedItemsDropDownDatabaseList = []

    })
  }


  search(event: any) {
    const query = event.query;

    //const allItems = ['Apple', 'Banana', 'Orange', 'Mango'];

    this.itemsDropdown = this.allItems.filter(item =>
      item.toLowerCase().includes(query.toLowerCase())
    );
  }

  searchTarget(event: any) {
    const query = event.query;

    //const allItems = ['Apple', 'Banana', 'Orange', 'Mango'];

    this.itemsDropdownTarget = this.allItems.filter(item =>
      item.toLowerCase().includes(query.toLowerCase())
    );
  }

  getPath(fullPath: string): string {
    const parts = fullPath.split('/');
    //console.log(parts)
    //parts.pop(); // เอา file name ออก
    return parts[0] + '/' + parts[1] + '+' + parts[2] + '/';
  }

  viewFileViaPopup(viewfileName: string) {


    if (this.valueDropdown == '' || this.valueDropdown == undefined) {
      alert('Please input branch name')
      return
    }

    if (this.selectedFiles.length == 0) {
      alert('Please select file')
      return
    }

    console.log('this.selectedFiles.length', this.selectedFiles.length)

    const selectedFileInGit = this.selectedFiles
      .filter(x => x.data.fullPath?.toLowerCase().endsWith('.sql'))
      .map(x => x.data.fullPath)


    if (selectedFileInGit.length > 1) {
      alert('Please select 1 file only')
      return
    }

    viewfileName = selectedFileInGit[0]

    //alert('View file : ' + this.isDiffOnly)

    if (this.isDiffOnly == '0') {
      console.log('viewfileName : ', viewfileName)

      this.gitApiService.getRawFileInGit(viewfileName, this.valueDropdown).subscribe(z => {
        if (z.status_code == '00') {
          this.dialog.open(DiaLogDisplayMessageComponent, {
            width: '95vw',
            height: '95vh',
            maxWidth: '100vw',
            data: { desc: z.payload, isDiff: this.isDiffOnly }
          });
        } else {
          alert(z)
        }
      })
    } else {
      this.gitApiService.getRawFileInGitDiff(viewfileName, this.valueDropdown, this.target_branch_name).subscribe(z => {
        if (z.status_code == '00') {
          this.dialog.open(DiaLogDisplayMessageComponent, {
            width: '95vw',
            height: '95vh',
            maxWidth: '100vw',
            data: { desc: z.payload, desc2 : z.payload2, isDiff: this.isDiffOnly ,text : `${this.target_branch_name}  -> ${this.valueDropdown}` }
          });
        } else {
          alert(z)
        }
      })
    }


  }

  searchGroupName(event: any) {

    console.log('searchGroupName :', this.allItemsGroupName)
    const query = event.query;

    this.itemsDropdownGroupName = this.allItemsGroupName.filter(item =>
      item.group_name.toLowerCase().includes(query.toLowerCase())
    );
  }

  onSelectGroupName(item: any) {
    console.log(item)
    console.log('aaa', this.valueDropdownGroupName)


    this.gitApiService.getGroupDetail().subscribe(z => {
      //console.log('getGroupDetail : ',z)
      const fileDetail = z.payload
        .filter(x => {
          return x.group_code == this.valueDropdownGroupName.group_code && x.is_delete != 1
        }).sort((a, b) => a.id - b.id);;

      console.log('getGroupDetail : ', fileDetail.length)
      console.log('getGroupDetail : ', fileDetail)

      this.filesTreeBatchGroupDetail = this.buildTreeForTab2(fileDetail);

      console.log('filesTreeBatchGroupDetail : ', this.filesTreeBatchGroupDetail)
      //this.collapseAllTab2();
    })
  }

  onGroupNameChange(value: any) {

    console.log(value);
    // ลบจนว่าง
    if (!value || value === '') {
      console.log('clear');

      this.filesTreeBatchGroupDetail = [];
      this.valueDropdownGroupName = null;
    }

  }

  onTabChange(event: any) {
    console.log(event.index);   // index ของ tab (0,1,2,...)

    if (this.isPublishing){
      alert('Cannot switch tab while publishing')
      return
    }
    if (event.index == 0) {
      this.isShowButtonPublish = false
    }

    if (event.index == 1) {
      this.isShowButtonPublish = true
    }
  }

  searchDatabase(event: any) {

    console.log(event)
    const query = event.query;

    this.itemsDropDownDatabaseList = this.allitemsDropDownDatabaseList.filter(item =>
      item.name.toLowerCase().includes(query.toLowerCase())
    );
  }

  isItemSelected(item: any): boolean {
    return this.allitemsDropDownDatabaseList.includes(item.id);
  }


  onResizeEnd(event: any) {
    console.log('resize end', event);

    const h = this.col1.nativeElement.parentElement.offsetHeight;

    const hDiv = this.divSignal.nativeElement.parentElement.offsetHeight;

    console.log('hDiv height:', hDiv);

    // this.col1.nativeElement.style.height = event.sizes[0] +'vh';

    //this.col1.nativeElement.style.height = h + 50 + 'px';


    this.col1.nativeElement.style.height = '100%'
    this.col2.nativeElement.style.height = '100%'
    this.col3.nativeElement.style.height = '100%'
    // this.col1.nativeElement.style.maxheight = '50vh'

    //this.col2.nativeElement.style.height = h + 'px';
    console.log('new height:', Math.trunc(event.sizes[0]) + 'vh');
    console.log('new height:', h);
  }


  tableHeight = '45vh';

  showTable = true;

  forceRerenderTable(): void {

    this.showTable = false;

    console.log('Forcing table re-render...');

    setTimeout(() => {

      this.showTable = true;

    });

  }

  onResizeEnd2(event: any) {
    // console.log('resize end', event);

    const h = this.col3.nativeElement.parentElement.offsetHeight;

    //  this.dt.reset(); 
    // let minValue = (h - 80)

    // this.tableHeight = minValue + 'px';

    // this.forceRerenderTable();


    // console.log('new height:', this.tableHeight);
    //setTimeout(() => {

    const wrapperHeight =
      this.divtable.nativeElement.offsetHeight;

    console.log(wrapperHeight);

    // PrimeNG table wrapper
    const tableWrapper =
      this.dt.el.nativeElement.querySelector(
        '.p-datatable-wrapper'
      );

    //if (tableWrapper) {

    console.log('Found table wrapper:', tableWrapper);

    tableWrapper.style.maxHeight =
      (h - 80) + 'px';

    tableWrapper.style.height =
      (h - 80) + 'px';

    tableWrapper.style.overflow =
      'auto';

    //}

    //}, 5);



  }

  selectedPath: string = '';
  showDialog = false;

  showPath(path: string) {
    this.selectedPath = path;
    this.showDialog = true;
  }




}

