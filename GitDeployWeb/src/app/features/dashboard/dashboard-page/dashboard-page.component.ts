import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { SpinnerService } from 'src/app/core/services/spinner.service';
import { MatTableDataSource } from '@angular/material/table';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { DashboardService } from 'src/app/core/services/dashboard.service';
import { GetDashboardSummaryReqModel } from 'src/app/core/model/GetDashboardSummaryReqModel';

import {MatTreeFlatDataSource, MatTreeFlattener} from '@angular/material/tree';
import {FlatTreeControl} from '@angular/cdk/tree';
import { PageEvent } from '@angular/material/paginator';
import { environment } from 'src/environments/environment';
import { getSessionStorage } from 'src/app/core/utilities';

interface FoodNode {
  name: string;
  //count?: string; // unused
  follow_up? : string
  visit_fee? : string 
  children?: FoodNode[]

  D1 : string
  D2 : string
  D3 : string
  D4 : string
  D5 : string
  D6 : string

  Account :string
}

const TREE_DATA: FoodNode[] = []
// const TREE_DATA: FoodNode[] = [
//   {
//     name: 'Fruit',
//     children: [
//       { 
//         name: 'Region Name' , 
//         children : [ 
//           {
//             name: 'Zone Name', 
//             children : [
//                 {
//                   name: 'Team Name',
//                   children : [
//                     { name: 'Staff1',  count: '65'} ,
//                     { name: 'Staff2',  count: '30'} ,
//                   ]
//                 }
//             ],
//             count: '-'
//           }   
//         ], 
//         count: '-'
//       },
//       {name: 'Banana', count: '20'},
//       {name: 'Fruit loops', count: '30'},
//     ]
//   },
// ];

interface ExampleFlatNode {
  expandable: boolean;
  name: string;
  //count: string;
  follow_up : string
  visit_fee : string 

  D1 : string
  D2 : string
  D3 : string
  D4 : string
  D5 : string
  D6 : string

  Account :string


  level: number;
}


@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.scss']
})
export class DashboardPageComponent implements OnInit {

 

// 'D4','D5','D6',
  displayedColumns2: string[] = ['name', 'Account' ,'D1' ,'D2','D3' , 'follow_up' ,'visit_fee'];

  private transformer = (node: FoodNode, level: number) => {
    return {
      expandable: !!node.children && node.children.length > 0,
      name: node.name,
      //count: node.count,
      follow_up: node.follow_up,
      visit_fee: node.visit_fee,

      D1 : node.D1,
      D2 : node.D2,
      D3 : node.D3,
      D4 : node.D4,
      D5 : node.D5,
      D6 : node.D6,

      Account :node.Account ,


      level: level,
    };
  }

  treeControl = new FlatTreeControl<ExampleFlatNode>(
    node => node.level, node => node.expandable);

  treeFlattener = new MatTreeFlattener(
    this.transformer, node => node.level, 
    node => node.expandable, node => node.children);

    dataSource2 = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

  constructor(
    private router: Router,
    public spinnerService: SpinnerService,
    private cdr: ChangeDetectorRef ,
    private dashboardService : DashboardService ,
    private _liveAnnouncer: LiveAnnouncer ,

  ) { 

    

    //this.dataSource2.data = TREE_DATA;
  }
  hasChild = (_: number, node: ExampleFlatNode) => node.expandable;

  ngOnInit() {

    this.GetAllDataInTable()
    //this.treeControl.expandAll();
  }

  GetAllDataInTable() {

    const req : GetDashboardSummaryReqModel  = {
      sup_name : getSessionStorage('userSession')[environment?.queryStringParams?.key1]
    }

    this.dashboardService.GetDashboardSummary(req).subscribe(res => {
      console.log(res)

      /*          

      const data : FoodNode[] = []
      for (let index = 0; index < res.payload.length; index++) {
        const element : FoodNode = {
          name : res.payload[index].FullName,
          follow_up : res.payload[index].FOLLOW_UP,
          visit_fee : res.payload[index].VISIT_FEE, 

          D1 : res.payload[index].D1,
          D2 : res.payload[index].D2,
          D3 : res.payload[index].D3,
          D4 : res.payload[index].D4,
          D5 : res.payload[index].D5,
          D6 : res.payload[index].D6 ,

          Account : res.payload[index].Account
        }
        data.push(element)
        
      } 

      const TREE_DATA2 : FoodNode[] = [
        {
          name : res.payload[0].RegionName ,
          children : [
            {
              name : res.payload[0].ZoneName ,
              children : [
                { 
                  name : res.payload[0].TeamName ,
                  children : data,
                  visit_fee : '',
                  follow_up : '',

                  D1 : '' ,
                  D2 : '' ,
                  D3 : '' ,
                  D4 : '' ,
                  D5 : '' ,
                  D6 : '' ,
                  Account : ''
                }
              ],
              visit_fee : '',
              follow_up : '',

              D1 : '' ,
              D2 : '' ,
              D3 : '' ,
              D4 : '' ,
              D5 : '' ,
              D6 : '' ,
              Account : ''
            }
          ],
          visit_fee : '',
          follow_up : '',

          D1 : '' ,
          D2 : '' ,
          D3 : '' ,
          D4 : '' ,
          D5 : '' ,
          D6 : '' ,
          Account : ''
        }

      ]

      */
      //alert(JSON.stringify(TREE_DATA2))

      const TREE_DATA2 : FoodNode[] = res.payload
      this.dataSource2.data = TREE_DATA2;
      this.treeControl.expandAll();

    })
    
    
    //return this.ELEMENT_DATA
  }


}
