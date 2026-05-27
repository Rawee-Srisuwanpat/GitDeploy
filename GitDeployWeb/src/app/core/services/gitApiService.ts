import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, of, tap } from 'rxjs';
import { LeaftletService } from  'src/app/core/services/leaftlet.service';
import { environment } from 'src/environments/environment';
import { v4 as uuidv4 } from 'uuid';
import { SaveGroupDetailReqModel } from '../model/SaveGroupDetailReqModel';
import { EditGroupDetailReqModel } from '../model/EditGroupDetailReqModel';


@Injectable({
    providedIn: 'root'
})

export class GitApiService {

    constructor(private http: HttpClient ) {
    }
    
    getFilesFromGitAsync(branchName: string, commit_id : string,isDiffOnly :string ,targetBranchName :string,isGetEncoding : string)  {
        const body = {
            branchName : branchName ,
            commit_id :  commit_id ,
            isDiffOnly : isDiffOnly,
            targetBranchName : targetBranchName,
            isGetEncoding : isGetEncoding
        }

        //let url : string = environment.gitApiEndpoint + '/GitApi/GetFilesFromGitAsync'

        let url : string = environment.gitApiEndpoint + '/GitApi/GetFilesFromRemote'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }


    publishFilesToApi(Job_id: string, files : [],message :[] ,create_by : string)  {
        const body = {
            trans_id : uuidv4() ,
            Job_id : Job_id ,
            files  : files ,
            databaseConStr : '',
            databaseConStrList : message ,
            create_by : create_by ,
             RunBy : 'BySelection'
        }

        let url : string = environment.gitApiEndpoint + '/GitApi/Start'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    publishFilesToApi2(Job_id: string, files : [],message :[],group_code : string ,create_by : string) {
        console.log(group_code)
        const body = {
            trans_id : uuidv4() ,
            Job_id : Job_id ,
            files  : files ,
            databaseConStr : '',
            databaseConStrList : message,
            batch_id : group_code,
            RunBy : 'ByBatch'
        }

        let url : string = environment.gitApiEndpoint + '/GitApi/Start2'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    getFileStatus(Job_id: string) {
        const body = {
            jobId : Job_id 
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetFileStatus?jobId=${Job_id}`
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    cancelJob(Job_id: string) {
        const body = {
            jobId : Job_id 
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/Cancel?jobId=${Job_id}`
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    getDropDownConnection() {
        const body = {
            jobId : 0 
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetConnection`
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }


    addDbConfig(db_name: string, db_conection_string : string, create_by : string) {
        const body = {
            id : 0,
            db_name : db_name ,
            db_conection_string : db_conection_string ,
            create_by : create_by
        }

        //let url : string = environment.gitApiEndpoint + '/GitApi/GetFilesFromGitAsync'

        let url : string = environment.gitApiEndpoint + '/GitApi/AddConnectionDbConfig'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    editDbConfig(id: string,db_name: string, db_conection_string : string,create_by : string) {
        const body = {
            id : id,
            db_name : db_name ,
            db_conection_string : db_conection_string ,
            create_by : create_by
        }

        //let url : string = environment.gitApiEndpoint + '/GitApi/GetFilesFromGitAsync'

        let url : string = environment.gitApiEndpoint + '/GitApi/EditConnectionDbConfig'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    removeDbConfig(id: string) {
        // const body = {
        //     db_name : db_name ,
        //     //db_conection_string : db_conection_string
        // }

        //let url : string = environment.gitApiEndpoint + '/GitApi/GetFilesFromGitAsync'

        let url : string = environment.gitApiEndpoint + `/GitApi/RemoveConnectionDbConfig?id=${id}`
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    getHistoryPublishedLog() {
        // const body = {
        //     db_name : db_name ,
        //     db_conection_string : db_conection_string
        // }


        let url : string = environment.gitApiEndpoint + '/GitApi/GetHistoryPublishedLog'
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    getAllBranchNameInGit() {
        const body = {
            jobId : 0 
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetAllBranchNameInGit`
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

     getRawFileInGit(rawFile : string,branchName :string ,targetBranchName :string ='') {
        const body = {
            rawFile : rawFile ,
            branchName : branchName ,
            targetBranchName : targetBranchName
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetRawFileInGit`
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }


    getRawFileInGitDiff(rawFile : string,branchName :string ,targetBranchName : string ='') {
        const body = {
            rawFile : rawFile ,
            branchName : branchName ,
            targetBranchName : targetBranchName
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetRawFileInGitDiff`
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }


    addGroupNameConfig(groupName: string) {
        const body = {
            id : 0,
            group_name : groupName ,
        }

        let url : string = environment.gitApiEndpoint + '/GitApi/AddGroupName'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    removeGroupNameConfig(id: string) {
        
        let url : string = environment.gitApiEndpoint + `/GitApi/DeleteGroupName?id=${id}`
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

     editGroupNameConfig(id: string,group_code :string,groupName: string) {
        const body = {
            id : '0',
            group_code : group_code,
            group_name : groupName ,
        }

        let url : string = environment.gitApiEndpoint + '/GitApi/EditGroupName'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    getGroupNameConfig() {
        const body = {
            jobId : 0 
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetAllGroupName`
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }


    saveGroupDetail(req : SaveGroupDetailReqModel) {
        const body = {
            id : 0,
            group_code : req.group_code ,
            file_name_list : req.file_name_list,
            file_name : req.file_name,
            create_by : req.create_by
        }

        let url : string = environment.gitApiEndpoint + '/GitApi/AddGroupDetail'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    getGroupDetail() {
        const body = {
            jobId : 0 
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetAllGroupDetail`
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    updateGroupDetail(req : EditGroupDetailReqModel) {
        const body = {
            id : 0,
            is_active : req.is_active ,
            is_run_onetime : req.is_run_onetime,
            list_id : req.list_id,
            create_by : req.create_by
        }

        let url : string = environment.gitApiEndpoint + '/GitApi/EditGroupDetail'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    deleteGroupDetail(req : EditGroupDetailReqModel) {
        const body = {
            id : 0,
            is_active : req.is_active ,
            is_run_onetime : req.is_run_onetime,
            list_id : req.list_id,
            create_by : req.create_by
        }

        let url : string = environment.gitApiEndpoint + '/GitApi/DeleteGroupDetail'
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    getUser() {
        const body = {
            jobId : 0 
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/GetUser`
        return this.http.post<any>(url,null)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    addUser(user: any,create_by : string ) {
        const body = {
            user_name : user.user_name,
            first_name : user.first_name,
            last_name : user.last_name,
            is_active : user.is_active,
            create_by : create_by
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/AddUser`
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

     editUser(user: any,create_by : string ) {
        const body = {
            user_name : user.user_name,
            first_name : user.first_name,
            last_name : user.last_name,
            is_active : user.is_active,
            create_by : create_by
        }

        let url : string = environment.gitApiEndpoint + `/GitApi/EditUser`
        return this.http.post<any>(url,body)
        .pipe(
                tap(res => {
                    //console.log('fetched loginApi')
                    console.log(res)
                }),
                catchError(this.handleError<any>('login', []))
        )
        
    }

    private handleError<T>(operation = 'operation', result?: T) {
        return (error: any): Observable<boolean> => {
        //return (error: any): Observable<T> => {
      
          // TODO: send the error to remote logging infrastructure
          console.error(error); // log to console instead
      
          // TODO: better job of transforming error for user consumption
          console.log(`${operation} failed: ${error.message}`);
      
          // Let the app keep running by returning an empty result.
          //return of(result as T);
          return of(false)
        };
    }
}
