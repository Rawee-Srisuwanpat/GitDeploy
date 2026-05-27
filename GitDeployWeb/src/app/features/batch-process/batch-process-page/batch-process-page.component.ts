import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { GitApiService } from 'src/app/core/services/gitApiService';
import { SignalrService } from 'src/app/core/services/signalR.service';
import { DiaLogAddConnectionDbConfigComponent } from 'src/app/shared/dialog/dialog-addConnectionDbConfig/dialog-addConnectionDbConfig.component';
import { DiaLogDisplayMessageComponent } from 'src/app/shared/dialog/dialog-display-message/dialog-display-message.component';
import { TreeNode } from 'primeng/api';
import { TreeDragDropService } from 'primeng/api';
import { DialogAddGroupNameConfigComponent } from 'src/app/shared/dialog/dialog-addGroupNameConfig/dialog-addGroupNameConfig.component';
import { SaveGroupDetailReqModel } from 'src/app/core/model/SaveGroupDetailReqModel';
import { EditGroupDetailReqModel } from 'src/app/core/model/EditGroupDetailReqModel';
import { DialogAddGroupDetailComponent } from 'src/app/shared/dialog/dialog-addGroupDetail/dialog-addGroupDetail.component';
import { getSessionStorage } from 'src/app/core/utilities';


@Component({
  selector: 'app-batch-process-page',
  templateUrl: './batch-process-page.component.html',
  styleUrls: ['./batch-process-page.component.css'],
  providers: [TreeDragDropService]
})
export class BatchProcessPageComponent implements OnInit {

  constructor(
    private gitApiService: GitApiService,
    private dialog: MatDialog,
    private signalrService: SignalrService
  ) { }


  files = [
    { name: 'file1.sql', selected: false },
    { name: 'file2.sql', selected: false },
    { name: 'file3.sql', selected: false },
    { name: 'file4.sql', selected: false },
    { name: 'file5.sql', selected: false },
  ];

  files_backup = [
    { name: 'file1.sql', selected: false },
    { name: 'file2.sql', selected: false },
    { name: 'file3.sql', selected: false },
    { name: 'file4.sql', selected: false },
    { name: 'file5.sql', selected: false },
  ];

  commit_id: string = 'dev'
  target_branch_name: string = 'main'


  items = [];
  selectedValue = '';
  selectedItems: number[] = [];

  mode: string = "all"; // default

  mode_status: string = ''
  mode_RunOneTime: string = ''


  itemsDropdown: any[] | undefined;
  valueDropdownBranchName: any;
  allItems: any[] | undefined;

  itemsDropdownGroupName: any[] | undefined;
  valueDropdownGroupName: any | undefined;
  allItemsGroupName: any[] | undefined;

  itemsDropdownTarget: any[] | undefined;
  valueDropdownTarget: any;

  allItemsGroupDetail = [] = [
    { id: '1', name: 'xxxx', desc: 'aaaaa', commit_id: 'ssssss' }
  ]


  selectedCreateDate: Date;
  selectedUpdateDate: Date;

  filesTree: TreeNode[] = [];
  selectedFiles!: TreeNode[];

  filesTreeGroup: TreeNode[] = [];
  selectedGroupNodes: TreeNode[] = [];

  ngOnInit() {
    this.getInit()
  }


  onRightClick(event: any) {
    this.selectedGroupNodes = event.node;

    this.items = [
      {
        label: 'Rename',
        icon: 'pi pi-pencil',
        command: () => this.renameNode(this.selectedGroupNodes)
      },
      {
        label: 'Remove',
        icon: 'pi pi-trash',
        command: () => this.removeNodeOnRightClick(this.selectedGroupNodes)
      }
    ];
  }

  removeNodeOnRightClick(node: any) {
    this.removeNodeByKey(this.filesTreeGroup, node.key);
    this.filesTreeGroup = [...this.filesTreeGroup];
  }


  removeNodeByKey(nodes: any[], key: string): boolean {
    const index = nodes.findIndex(n => n.key === key);

    if (index !== -1) {
      nodes.splice(index, 1);
      return true;
    }

    for (let n of nodes) {
      if (n.children && this.removeNodeByKey(n.children, key)) {
        return true;
      }
    }

    return false;
  }



  renameNode(node: any) {
    const newName = prompt('Rename node', node.label);

    if (!newName || newName.trim() === '') return;

    node.label = newName.trim();

    // refresh tree
    this.filesTreeGroup = [...this.filesTreeGroup];
  }

  renameSelectedNode() {
    if (!this.selectedGroupNodes || this.selectedGroupNodes.length !== 1) {
      alert('Please select 1 node');
      return;
    }

    const node = this.selectedGroupNodes[0];

    const newName = prompt('Enter new name', node.label);

    if (newName && newName.trim() !== '') {
      node.label = newName.trim();

      // refresh UI
      this.filesTreeGroup = [...this.filesTreeGroup];
    }
  }

  addSelectedToGroup() {
    if (!this.selectedFiles || this.selectedFiles.length === 0) {
      alert('Please select files');
      return;
    }

    // 👉 ถ้า group ยังไม่มี node ให้สร้าง root ก่อน
    // if (this.filesTreeGroup.length === 0) {
    //   this.filesTreeGroup = [{
    //     key: 'root-group',
    //     label: this.valueDropdownBranchName,
    //     children: []
    //   }];
    // } else {
    //   this.filesTreeGroup.find(z => {
    //     z.label == this.valueDropdownBranchName
    //   })
    // }

    //const root = this.filesTreeGroup[0];


    //************************************************** */

    let root = this.filesTreeGroup.find(z =>
      z.label === this.valueDropdownBranchName
    );
    if (!root) {
      root = {
        key: 'root-group',
        label: this.valueDropdownBranchName,
        children: []
      };

      this.filesTreeGroup.push(root);
    }

    // 👉 loop ทุก node ที่เลือก
    this.selectedFiles.forEach(node => {
      // 🔥 เอาเฉพาะ file (leaf)
      if (node.leaf) {
        const newNode = this.cloneNode(node);

        // 🔥 กัน duplicate (optional)
        const exists = this.findNode(root.children || [], node.key);
        if (!exists) {
          root.children!.push(newNode);
        }
      }
    });

    // refresh UI
    this.filesTreeGroup = [...this.filesTreeGroup];
    this.selectedFiles = []

    console.log(this.filesTreeGroup)
  }

  addGroup() {
    const newNode: TreeNode = {
      key: 'group-' + Date.now(),
      label: 'New Folder',
      icon: 'pi pi-folder',
      children: []
    };

    this.filesTreeGroup = [...this.filesTreeGroup, newNode];
  }

  removeGroup() {
    if (!this.selectedGroupNodes || this.selectedGroupNodes.length === 0) {
      alert('Please select items to remove');
      return;
    }

    this.selectedGroupNodes.forEach(node => {
      this.removeNode(this.filesTreeGroup, node.key);
    });

    // clear selection
    this.selectedGroupNodes = [];

    // refresh UI
    this.filesTreeGroup = [...this.filesTreeGroup];
  }

  removeNode(nodes: TreeNode[], key: string): boolean {
    const index = nodes.findIndex(n => n.key === key);

    if (index !== -1) {
      nodes.splice(index, 1);
      return true;
    }

    for (let node of nodes) {
      if (node.children && this.removeNode(node.children, key)) {
        return true;
      }
    }

    return false;
  }

  getInit() {
    this.getAllBranchNameInGit()
    this.getGroupName()
    this.getGroupDetail()
  }

  getAllBranchNameInGit() {
    this.gitApiService.getAllBranchNameInGit()
      .subscribe(x => {
        //console.log('aaa', x)
        this.allItems = x.payload.map(item => item.name)
      });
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
  getGroupDetail() {
    this.gitApiService.getGroupDetail()
      .subscribe(x => {
        //console.log('aaa', x)
        this.allItemsGroupDetail = x.payload
          .filter(item => item.is_delete === 0)
          .map(item => ({
            id: item.id,
            group_name: item.group_name,
            branch_name: item.branch_name,
            file_name: item.file_name,
            is_active: item.is_active,
            is_one_time: item.is_run_onetime,
            create_date: new Date(item.create_date),
            create_by: item.create_by,
            update_date: new Date(item.update_date),
            update_by: item.update_by,

          }))
      });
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
    //this.filesTree = this.filesTree.map(node => this.expandRecursive(node, true));

    this.filesTree.forEach(node => this.expandRecursive(node, true));
    this.filesTree = [...this.filesTree];
  }

  collapseAll() {
    this.filesTree.forEach(node => this.expandRecursive(node, false));
    this.filesTree = [...this.filesTree]; // trigger change detection
  }



  fetchFileData() {
    this.commit_id = this.valueDropdownBranchName
    if (this.commit_id == '') {
      alert('Please input branch name')
      return
    }
    this.getFilesFromGitApi()
  }


  getFilesFromGitApi() {


    let isDiffOnly = '0'
    if (this.mode === "diff") {
      isDiffOnly = '1'
    } else {
      isDiffOnly = '0'
    }

    var commit_id = this.commit_id;
    var branch_name = this.commit_id;

    this.target_branch_name = this.valueDropdownTarget ?? ''
    branch_name = this.valueDropdownBranchName

    this.gitApiService.getFilesFromGitAsync(branch_name, commit_id, isDiffOnly, this.target_branch_name,'0').subscribe(z => {
      if (z.status_code == '00') {
        this.files = z.files.map((f: string) => ({
          name: f,
          selected: false
        }));

        this.files_backup = structuredClone(this.files);

        this.filesTree = this.buildTree(this.files_backup);

        console.log('filesTree:', this.filesTree)

      } else {
        console.log(z)
      }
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

        let existingNode = currentLevel.find(n => n.key === currentPath);

        if (!existingNode) {
          existingNode = {
            key: currentPath,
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






  openDialog() {
    const dialogRef = this.dialog.open(DialogAddGroupNameConfigComponent, {
      width: '370px',
      data: {
        isNew: '1',
        items: this.items,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('ค่าที่ได้:', result);

        this.gitApiService.addGroupNameConfig(result.name).subscribe(z => {
          alert(z.status_code + ',' + z.status_description + ',' + z.status_text)
          this.valueDropdownGroupName = undefined
          this.getGroupName()

        })

      }
    });
  }

  editDbConfig() {
    if (this.valueDropdownGroupName == undefined || this.valueDropdownGroupName == '') {
      alert('โปรดเลือกรายการที่ต้องการแก้ไข');
      return
    }
    const dialogRef = this.dialog.open(DialogAddGroupNameConfigComponent, {
      width: '370px',
      data: {
        isNew: '0',
        items: this.valueDropdownGroupName.group_name,
      }

    });

    console.log(this.valueDropdownGroupName)

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.gitApiService.editGroupNameConfig(this.valueDropdownGroupName.id + '', this.valueDropdownGroupName.group_code + '', result.name).subscribe(z => {
          alert(z.status_code + ',' + z.status_description + ',' + z.status_text)
          this.valueDropdownGroupName = undefined
          this.getGroupName()
        })

      }
    });
  }

  removeDbConfig() {

    console.log(this.valueDropdownGroupName)

    if (this.valueDropdownGroupName == undefined || this.valueDropdownGroupName == '') {
      alert('โปรดเลือกรายการที่ต้องการลบ');
      return
    }


    this.gitApiService.removeGroupNameConfig(this.valueDropdownGroupName.group_code + '').subscribe(z => {
      alert(z.status_code + ',' + z.status_description + ',' + z.status_text)
      this.valueDropdownGroupName = undefined
      this.getGroupName()

    })
  }


  search(event: any) {
    const query = event.query;

    this.itemsDropdown = this.allItems.filter(item =>
      item.toLowerCase().includes(query.toLowerCase())
    );
  }

  searchTarget(event: any) {
    const query = event.query;

    this.itemsDropdownTarget = this.allItems.filter(item =>
      item.toLowerCase().includes(query.toLowerCase())
    );
  }

  searchGroupName(event: any) {

    console.log('searchGroupName :', this.allItemsGroupName)
    const query = event.query;

    this.itemsDropdownGroupName = this.allItemsGroupName.filter(item =>
      item.group_name.toLowerCase().includes(query.toLowerCase())
    );
  }

  onSelectGroupName(item: any) {
    //console.log(item.id)
    console.log(this.valueDropdownGroupName)
  }



  isModeDisable: boolean = false
  onModeChange(event: any) {

    if (this.mode_status == 'inActive') {
      this.mode_RunOneTime = ''
      this.isModeDisable = true
    }

    if (this.mode_status == 'active') {
      this.isModeDisable = false
    }

  }




  viewFileViaPopup(viewfileName: string) {

    if (this.valueDropdownBranchName == '' || this.valueDropdownBranchName == undefined) {
      alert('Please input branch name')
      return
    }
    this.gitApiService.getRawFileInGit(viewfileName, this.valueDropdownBranchName).subscribe(z => {
      if (z.status_code == '00') {
        this.dialog.open(DiaLogDisplayMessageComponent, {
          width: '800px',
          data: { desc: z.payload }
        });
      } else {
        alert(z)
      }
    })


  }











  handleFilter(event: any) {
    console.log('event:', event)

    console.log('event:', this.selectedCreateDate)
    if (this.selectedCreateDate != null) {
      const createDateFilter = event.filters['create_date'];
      if (createDateFilter) {
        console.log('create_date filter applied:', createDateFilter.value);
        if (createDateFilter.value == null)
          this.selectedCreateDate = null
      }
    }

    if (this.selectedUpdateDate != null) {
      const updateDateFilter = event.filters['update_date'];
      if (updateDateFilter) {
        console.log('update_date filter applied:', updateDateFilter.value);
        if (updateDateFilter.value == null)
          this.selectedUpdateDate = null
      }
    }


  }

  onDateSelected(date: Date, filter: Function) {
    console.log('Date selected:', filter);

    // ส่งค่าไป columnFilter
    filter(date);
  }



  saveGroup() {
    if (this.valueDropdownGroupName == undefined || this.valueDropdownGroupName == '') {
      alert('โปรดเลือก Group ที่ต้องการบันทึก');
      return
    }
    if (this.mode_status == undefined || this.mode_status == '') {
      alert('โปรดเลือก status active or inactive');
      return
    }

    if (this.mode_status == 'active' && (this.mode_RunOneTime == undefined || this.mode_RunOneTime == '')) {
      alert('โปรดเลือก status Run One Time or Run multi Time');
      return
    }

    
    if (this.filesTreeGroup.length == 0) {
      alert('โปรดเลือก file');
      return
    }

    console.log(this.filesTreeGroup)


    const req: SaveGroupDetailReqModel = {
      id: 0,
      group_code: this.valueDropdownGroupName.group_code,
      file_name_list: [],
      create_by: getSessionStorage('userSession')?.loginid || 0
    };

    this.filesTreeGroup.forEach(z => {
      const keys = this.getAllKeys(z.children || []);
      keys.forEach(file => {
        req.file_name_list.push({
          branch_name: z.label,
          file_name: file,
          is_active: this.mode_status == 'active' ? '1' : '0',
          is_run_onetime: this.mode_RunOneTime == 'oneTime' ? '1' : '0'
        });
      });

    })



    this.gitApiService.saveGroupDetail(req).subscribe(z => {
      let message = ''
      z.payload.forEach(x => {
        message += x.file_name + ':' + x.status_data_by_row + ':' + x.status_data_by_row_desc + '\n'
      })
      alert(z.status_code + ',' + z.status_description + ',' + z.status_text + '\n' + message)
      //this.valueDropdownGroupName = undefined
      this.getGroupDetail()
    })
  }

  getAllKeys(nodes: any[]): string[] {
    let result: string[] = [];

    nodes.forEach(node => {
      if (node.key) {
        result.push(node.key);
      }

      if (node.children && node.children.length > 0) {
        result = result.concat(this.getAllKeys(node.children));
      }
    });

    return result;
  }

  selectedItemsDetail: any[] = [];
  editSelectedInGroup() {
    console.log(this.selectedItemsDetail);

    if (this.selectedItemsDetail == undefined || this.selectedItemsDetail.length == 0) {
      alert('โปรดเลือกรายการที่ต้องการแก้ไข');
      return
    }
    const dialogRef = this.dialog.open(DialogAddGroupDetailComponent, {
      width: '590px',
      data: {
        isNew: '0',
        items: '',
      }

    });


    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const req: EditGroupDetailReqModel = {
          id: 0,
          is_active: result.name == 'active' ? '1' : '0',
          is_run_onetime: result.detail == 'oneTime' ? '1' : '0',
          list_id: [],
          create_by: getSessionStorage('userSession')?.loginid || 0
        };

        this.selectedItemsDetail.forEach(z => {
          // req.is_active = z.is_active
          // req.is_run_onetime = z.is_one_time
          req.list_id.push(z.id);

        })

        console.log(req)



        this.gitApiService.updateGroupDetail(req).subscribe(z => {
          let message = ''
          z.payload.forEach(x => {
            message += x.file_name + ':' + x.status_data_by_row + ':' + x.status_data_by_row_desc + '\n'
          })
          alert(z.status_code + ',' + z.status_description + ',' + z.status_text + '\n' + message)
          //this.valueDropdownGroupName = undefined
          this.getGroupDetail()
        })

      }
    });


  }

  deleteSelectedInGroup() {
    const req: EditGroupDetailReqModel = {
      id: 0,
      is_active: '1',
      is_run_onetime: '1',
      list_id: [],
      create_by: getSessionStorage('userSession')?.loginid || 0
    };

    this.selectedItemsDetail.forEach(z => {
      req.list_id.push(z.id);
    })
    this.gitApiService.deleteGroupDetail(req).subscribe(z => {
      let message = ''
      z.payload.forEach(x => {
        message += x.file_name + ':' + x.status_data_by_row + ':' + x.status_data_by_row_desc + '\n'
      })
      alert(z.status_code + ',' + z.status_description + ',' + z.status_text + '\n' + message)
      //this.valueDropdownGroupName = undefined
      this.getGroupDetail()
    })
  }

  /*

  onDropToGroup(event: any) {
  const dropKey = event.dropNode?.key;

  // 👉 restore ต้นทางก่อน (สำคัญมาก)
  this.filesTree = this.deepClone(this.filesTreeBackup);

  // 👉 หา dropNode ใหม่จาก tree ปัจจุบัน
  const targetNode = this.findNode(this.filesTreeGroup, dropKey);

  if (!targetNode) return;

  // 👉 copy node
  const newNode = this.cloneNode(this.dragNodeBackup);

  if (!targetNode.children) {
    targetNode.children = [];
  }

  targetNode.children.push(newNode);

  // refresh UI
  this.filesTreeGroup = [...this.filesTreeGroup];
}

  

  dragNodeBackup: any;
  filesTreeBackup: TreeNode[] = [];
  onDragStartFromFiles(event: any) {
    this.dragNodeBackup = this.cloneNode(event.node);
    this.filesTreeBackup = this.deepClone(this.filesTree);
  }

  

  deepClone(data: any[]): any[] {
    return JSON.parse(JSON.stringify(data));
  }

  */

  findNode(nodes: any[], key: string): any {
    for (let node of nodes) {
      if (node.key === key) return node;

      if (node.children) {
        const found = this.findNode(node.children, key);
        if (found) return found;
      }
    }
    return null;
  }

  cloneNode(node: any): any {
    return {
      ...node,
      children: node.children
        ? node.children.map((c: any) => this.cloneNode(c))
        : []
    };
  }



}

