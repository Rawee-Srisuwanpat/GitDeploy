import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
    providedIn: 'root'
})
export class FollowUpDetailService {

    constructor(private apiservice: ApiService) {}

    upload(param: any) {
        const formData: FormData = new FormData();
        const fileToUpload = param.inputFile as Array<File>;
        formData.append('user_name', param.user_name);
        formData.append('contract_no', param.contract_no);
        fileToUpload.map(file => {
            formData.append('inputFile', file, file.name);
        })

        return this.apiservice.postFile(`/file/upload`, formData).pipe(
            map((data: any) => {
                return data;
            })
        );
    }

   
}
