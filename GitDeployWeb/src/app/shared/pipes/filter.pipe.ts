import { Pipe, PipeTransform } from '@angular/core';
import { BehaviorSubject, Observable, finalize, map, mergeMap, of, tap } from 'rxjs';
import { CoreModule } from 'src/app/core/core.module';
import { CollectionsService } from 'src/app/core/services/collections.service';
import { getSessionStorage } from 'src/app/core/utilities';
import { environment } from 'src/environments/environment';
@Pipe({
  name: 'filter'
})
export class FilterPipe implements PipeTransform {

   //result = [] ;

   result = []

  constructor(private collectionsService: CollectionsService )
  {
  }

  transform(items: any[], searchText: string) :any  {
    if(!items || items?.length == 0)   //return [];
    {
      console.log('0')
      return []
    }

    //if(!searchText) return items;
    if(!searchText) {
     
      this.getData3()

       
    
    } else {
      console.log('else')
      //const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
      
      // return this.collectionsService.searchCollections( {user_name: param , searchText : searchText } )
      // .pipe(
      //   tap(list => this.result.push(list.data) ),
      //   map( () =>  this.result) 
      // )
      //console.log(this.result)

      //console.log('end55')

       //return this.result ;
      ///let res =  this.getValue();

   


    //    this.result = [ {
    //     "applicationid": "0505400072966",
    //     "NM": "วิไล  นุ้ยมีทรัพย์",
    //     "OSAMT": "103,257.16",
    //     "ODAMT": "3,741.75",
    //     "ADDR": "เลขที่ 88/1 หมู่ 3,ตำบลกะเปอร์ อำเภอกะเปอร์,จังหวัด ระนอง 85120,ระนอง,85120,Thailand,",
    //     "IsActive": "N"
    // }]

      

    //    let aa = await this.main()

    //    return aa;

      



      

     
      

    }
      




    //searchText = searchText.toLowerCase();
    // let objectsKey = Object.keys(items).map(d => {
    //   return {
    //     key: d,
    //     type: typeof (items[d])
    //   }
    // }) || []
    // console.log('objectsKey', objectsKey)
    // console.log('searchText', searchText)

    // return items.filter(it => {
    //   return objectsKey.find(d => {
    //     return it[d.key]?.toString()?.toLowerCase()?.includes(searchText?.toLowerCase())
    //   })
    // });

    // return items.filter( it => {
    //   return it.applicationid.toLowerCase().includes(searchText) || it.NM.toLowerCase().includes(searchText);
    // });

    //console.log('888888888', items);
    // return items.filter( it => {
    //   //return it?.contract_no?.toLowerCase()?.includes(searchText) || it?.customer_name?.toLowerCase()?.includes(searchText);
    //   return it?.applicationid?.toLowerCase()?.includes(searchText) || it?.NM?.toLowerCase()?.includes(searchText);
    // });


   }


   async  getValue() {
    let searchText = '0505400072966'
    const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
    return this.collectionsService.searchCollections( {user_name: param , searchText : searchText } )
    .subscribe(list => {
      this.result = list.data.map((data) => {
        return data

      })
      console.log(this.result)
    })
    
    
   }


   getData() : Observable<any> {
    let searchText = '0505400072966'
    const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
    return this.collectionsService.searchCollections( {user_name: param , searchText : searchText } )
   }

   getData2()  {
    let searchText = '0505400072966'
    const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]
    this.collectionsService.searchCollections( {user_name: param , searchText : searchText } )
    .toPromise()
    .then(x =>  { 
      console.log(x)
      this.result = x.data
    })
    .then(a =>  {
      console.log(this.result) 
      //return this.result
    })
    
    .catch(err => { 
      console.log(err.message)
    })
   }

   returnData() {
    console.log('returnData')
     //return this.result
   }

   async main() {
     //await this.getData2();
     //await this.returnData();

     let a = await this.getData3()
     return a;
    
   }

   

   async getData3() {
    let searchText = '0505400072966'
    const param = getSessionStorage('userSession')[environment?.queryStringParams?.key1]

    let result = await this.collectionsService.searchCollections( {user_name: param , searchText : searchText } ).toPromise()

    console.log(result)

    this.result = result.data

    return result.data

   }
}