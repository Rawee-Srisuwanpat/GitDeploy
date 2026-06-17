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
import { StringDecoder } from 'node:string_decoder';


@Component({
  selector: 'app-compare-db-page',
  templateUrl: './compare-db-page.component.html',
  styleUrls: ['./compare-db-page.component.css'],
  providers: [ConfirmationService]
})
export class CompareDbPageComponent implements OnInit, AfterViewInit {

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


  selectedItemsDropDownDatabaseSourceList: any[] = [];
  selectedItemsDropDownDatabaseDestinationList: any[] = [];

  is_skip_baseline_db: string = '1'
  is_skip_destination_db: string = '0'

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

  signalRText: string = 'Welcome ' + getSessionStorage('userSession')[environment?.queryStringParams?.key1]
    + '. Good to see you! , Hope everything’s going smoothly for you.\nPlease select branch and files to publish.\n';

  filesTree: TreeNode[] = [];
  selectedFiles!: TreeNode[];

  filesTreeBatchGroupDetail: TreeNode[] = [];
  selectedFilesBatchGroupDetail!: TreeNode[];

  blocked = false;
  IsCheckedGetEncodding = false;


  lines = ['I', 'Love', 'You']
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


    this.is_skip_baseline_db = '1'
    this.is_skip_destination_db = '0'



    console.log('Is PROD : ' + environment.production)
    this.getInit()

    this.signalrService.startConnection('dev');

    this.signalrService.onReceiveLog((data) => {
      console.log('signalr message : ', data);
      //this.resultCompareDB = data
      // if (!this.signalRText.includes(data.file)) {
      //   if (this.signalRText == '') {
      //     this.signalRText += data.file + '\n'
      //     this.signalRText += this.highlightEncoding(data.message) + '\n'
      //   } else {
      //     this.signalRText += "=================================================================" + '\n'
      //     this.signalRText += data.file + '\n'
      //     this.signalRText += this.highlightEncoding(data.message)+ '\n'
      //   }
      // } else {
      //   this.signalRText += this.highlightEncoding(data.message) + '\n'
      // }



    });



  }

  draw() {

    if (this.currentLineIndex < 1) {
      this.signalRText += this.box + '\n';
      this.currentLineIndex++;

      setTimeout(() => this.draw(), 1000); // รอ 1 วินาที ก่อนแสดงบรรทัดถัดไป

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





  buildCompareTree(data: any[]): TreeNode[] {

    const roots: TreeNode[] = [];

    data.forEach(item => {

      const parts = item.relativePath
        .replaceAll('\\', '/')
        .split('/');

      let currentChildren = roots;

      parts.forEach((part: string, index: number) => {

        const isLeaf = index === parts.length - 1;

        let node = currentChildren.find(
          x => x.label === part);

        if (!node) {

          node = {
            label: part,

            expanded: true,

            leaf: isLeaf,

            data: {
              relativePath: item.relativePath,
              status: isLeaf ? item.status : null
            },

            children: isLeaf ? [] : []
          };

          currentChildren.push(node);
        }

        if (!isLeaf) {
          currentChildren = node.children!;
        }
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

    if (this.selectedFiles.length == 0) {
      alert('Please select file')
      return
    }

    console.log('this.selectedFiles.length', this.selectedFiles.length)
    console.log('this.selectedFiles.length', this.selectedFiles[0])


    if (this.selectedFiles.length > 1) {
      alert('Please select 1 file only')
      return
    }

    viewfileName = this.selectedFiles[0].data.relativePath



    console.log('viewfileName : ', viewfileName)

    this.gitApiService.GetRawFileFromGenerate(viewfileName).subscribe(z => {
      if (z.status_code == '00') {
        this.dialog.open(DiaLogDisplayMessageComponent, {
          width: '95vw',
          height: '95vh',
          maxWidth: '100vw',
          //data: { desc: z.payload, isDiff: '1' }
          data: { desc: z.payload[0].content, desc2 : z.payload[1].content, isDiff: '1' ,text : `Baseline  -> Destination` }
        });
      } else {
        alert(z)
      }
    })


  }

  searchGroupName(event: any) {

    console.log('searchGroupName :', this.allItemsGroupName)
    const query = event.query;

    this.itemsDropdownGroupName = this.allItemsGroupName.filter(item =>
      item.group_name.toLowerCase().includes(query.toLowerCase())
    );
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

  resultCompareDB: any[] = [];
  compareDB() {
    if (this.selectedItemsDropDownDatabaseSourceList.length == 0) {
      return
    }
    if (this.selectedItemsDropDownDatabaseDestinationList.length == 0) {
      return
    }

    //alert('Compare ' + this.getDatabaseTargetName(this.selectedItemsDropDownDatabaseSourceList[0].id) + ' with ' + this.getDatabaseTargetName(this.selectedItemsDropDownDatabaseDestinationList[0].id));
    this.isPublishing = true;
    this.blocked = true;
    this.gitApiService.compareDB(this.selectedItemsDropDownDatabaseSourceList[0].id,
      this.selectedItemsDropDownDatabaseDestinationList[0].id,
      this.is_skip_baseline_db,
      this.is_skip_destination_db
    ).subscribe(z => {
      if (z.status_code == '00') {
        // this.resultCompareDB = z.payload;
        this.resultCompareDB = z.payload.filter(
          (x: any) => x.status !== 0
        );

        this.filesTree = this.buildCompareTree(this.resultCompareDB);
      } else {
        alert(z)
      }
      this.isPublishing = false;
      this.blocked = false;
    })
  }


  getStatusText(status: number): string {
    //console.log('getStatusText : ', status)
    switch (status + '') {
      case '0': return 'Same';
      case '1': return 'Modified';
      case '2': return 'Deleted';
      case '3': return 'Added';
      default: return 'Unknown';
    }
  }




}

