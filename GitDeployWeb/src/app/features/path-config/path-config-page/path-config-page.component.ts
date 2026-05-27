import { Component, OnInit ,HostListener} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { GitApiService } from 'src/app/core/services/gitApiService';
import { SignalrService } from 'src/app/core/services/signalR.service';
import { TreeNode } from 'primeng/api';
import { TreeDragDropService } from 'primeng/api';
import { SaveGroupDetailReqModel } from 'src/app/core/model/SaveGroupDetailReqModel';
import { EditGroupDetailReqModel } from 'src/app/core/model/EditGroupDetailReqModel';
import { DialogEditTbmConfigComponent } from 'src/app/shared/dialog/dialog-edit-tbm-config/dialog-edit-tbm-config.component';
import { getSessionStorage } from 'src/app/core/utilities';


@Component({
  selector: 'app-path-config-page',
  templateUrl: './path-config-page.component.html',
  styleUrls: ['./path-config-page.component.css'],
  providers: [TreeDragDropService]
})
export class PathConfigPageComponent implements OnInit {

  constructor(
    private gitApiService: GitApiService,
    private dialog: MatDialog,
    private signalrService: SignalrService
  ) { }

  files: TreeNode[] = [];

  visibleSidebar: boolean = false;

  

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



  filesTree : TreeNode[] = [];
  selectedFiles!: TreeNode[];

  filesTreeGroup: TreeNode[] = [];
  selectedGroupNodes: TreeNode[] = [];

  ngOnInit() {
    this.getInit()
     this.files = [
      {
        data: {
          name: 'Documents',
          size: '75kb',
          type: 'Folder'
        },
        children: [
          {
            data: {
              name: 'Expenses.doc',
              size: '30kb',
              type: 'Document'
            }
          },
          {
            data: {
              name: 'Resume.doc',
              size: '25kb',
              type: 'Resume'
            }
          }
        ]
      },
      {
        data: {
          name: 'Pictures',
          size: '150kb',
          type: 'Folder'
        },
        children: [
          {
            data: {
              name: 'barcelona.jpg',
              size: '90kb',
              type: 'Picture'
            }
          },
          {
            data: {
              name: 'logo.jpg',
              size: '30kb',
              type: 'Picture'
            }
          }
        ]
      }
    ];
  }


  
  addSelectedToGroup() {
    if (!this.selectedFiles || this.selectedFiles.length === 0) {
      alert('Please select files');
      return;
    }

    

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
 





  fetchFileData() {
    this.commit_id = this.valueDropdownBranchName
    if (this.commit_id == '') {
      alert('Please input branch name')
      return
    }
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
    const dialogRef = this.dialog.open(DialogEditTbmConfigComponent, {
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
        })

      }
    });


  }

 
 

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

  openSidebar(event: MouseEvent) {
  event.stopPropagation();
  this.visibleSidebar = true;
}


  @HostListener('document:click', ['$event'])
onDocumentClick(event: MouseEvent) {

  const sidebar = document.querySelector('.p-sidebar');
  const button = document.querySelector('.open-btn');

  const target = event.target as HTMLElement;

  const clickedInsideSidebar =
    sidebar?.contains(target);

  const clickedButton =
    button?.contains(target);

  if (
    this.visibleSidebar &&
    !clickedInsideSidebar &&
    !clickedButton
  ) {
    this.visibleSidebar = false;
  }
}

closeSidebar() {
  this.visibleSidebar = false;
}



}


