import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, of, tap } from "rxjs";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: 'root',
})
export class SystemCloseService {

  configWorkingdayHourStart: number
  configWorkingdayMinuteStart: number
  configWorkingdayHourEnd: number
  configWorkingdayMinuteEnd: number

  message_close_system: string

  remind_time_mins: number
  remind_message: string

  message_save_after_closed: string


  constructor(
    private router: Router,
    private http: HttpClient) {

  }




  setConfigVar() {
    const config = JSON.parse(sessionStorage.getItem('config'))

    if (config) {

    this.configWorkingdayHourEnd = config[0]?.end_time.split(':')[0]
    this.configWorkingdayMinuteEnd = config[0]?.end_time.split(':')[1]

    this.configWorkingdayHourStart = config[0]?.start_time.split(':')[0]
    this.configWorkingdayMinuteStart = config[0]?.start_time.split(':')[1]

    this.message_close_system = config[0]?.message_close_system

    this.remind_time_mins = config[0]?.remind_time_mins
    this.remind_message = config[0]?.remind_message  //+ this.configWorkingdayHourEnd + ':'+ this.configWorkingdayMinuteEnd

    this.message_save_after_closed = config[0]?.message_save_after_closed
    }

  }




  getIsSystemClose() {
    var currentdate = new Date();

    let cobfigTimeHourEnd: number = 0
    let cobfigTimeMinuteEnd: number = 0

    //console.log('cobfigTimeMinuteEnd : ',this.configWorkingdayHourEnd)

    if (this.configWorkingdayHourEnd == undefined){
      this.setConfigVar()
      // cobfigTimeHourEnd = this.configWorkingdayHourEnd
      // cobfigTimeMinuteEnd = this.configWorkingdayMinuteEnd
    }
    cobfigTimeHourEnd = this.configWorkingdayHourEnd
    cobfigTimeMinuteEnd = this.configWorkingdayMinuteEnd

   

    var CloseSystemdate = new Date(
      currentdate.getFullYear(),
      currentdate.getMonth(),
      currentdate.getDate(),
      cobfigTimeHourEnd,
      cobfigTimeMinuteEnd,
      0,
      0
    );

    var StartSystemdate = new Date(
      currentdate.getFullYear(),
      currentdate.getMonth(),
      currentdate.getDate(),
      this.configWorkingdayHourStart,
      this.configWorkingdayMinuteStart,
      0,
      0
    );




    if (currentdate >= CloseSystemdate) {
      //console.log('currentdate >= CloseSystemdate')
      return true
    } else {
      //console.log('currentdate < CloseSystemdate : ', CloseSystemdate)


      if (currentdate >= StartSystemdate)
        return false
      else
        return true
    }

  }


  get_IsRemindBefore_SystemClose() {
    var currentdate = new Date();

    let cobfigTimeHourEnd: number = 0
    let cobfigTimeMinuteEnd: number = 0

    cobfigTimeHourEnd = this.configWorkingdayHourEnd
    cobfigTimeMinuteEnd = this.configWorkingdayMinuteEnd

    var CloseSystemdate = new Date(
      currentdate.getFullYear(),
      currentdate.getMonth(),
      currentdate.getDate(),
      cobfigTimeHourEnd,
      cobfigTimeMinuteEnd ,
      0,
      0
    );

    var hideDate = new Date(
      currentdate.getFullYear(),
      currentdate.getMonth(),
      currentdate.getDate(),
      cobfigTimeHourEnd,
      cobfigTimeMinuteEnd ,
      0,
      0
    );

    CloseSystemdate.setMinutes(CloseSystemdate.getMinutes() -  this.remind_time_mins)

    var StartSystemdate = new Date(
      currentdate.getFullYear(),
      currentdate.getMonth(),
      currentdate.getDate(),
      this.configWorkingdayHourStart,
      this.configWorkingdayMinuteStart,
      0,
      0
    );

    

    if (currentdate >= CloseSystemdate  && currentdate <= hideDate) {
      return true
    } else {

      return false
      // console.log('b')
      // console.log('b : ',currentdate)
      // console.log('b 2: ',hideDate)

      // console.log('b 2: ',currentdate >= hideDate)

      // if (currentdate < hideDate)
      //   return false
      // else
      //   return true
    }

  }

 

  getConfigFromApi() {
    
    //const body = { dateFromMobile : '2024-04-08' }
    const body = { dateFromMobile : new Date().toISOString().split('T')[0] }

    return this.http.post<any>(`${environment.apiEndpoint}/MasterData/getConfigCloseSystem`,body)
      .pipe(
        tap(res => {
          console.log('fetched getConfigFromApi Api')

          if (res.status_code == '00') {
            var currentdate = new Date();

            let is_specialDay = res.payload.filter(z => z.day_type_code == '003')
            
            let day_type_code = ''
            if (is_specialDay.length > 0) {
              day_type_code = '003'
            }else {
              if (currentdate.getDay() == 0 || currentdate.getDay() == 6) { // Sunday or Saturday
                day_type_code = '002'
              } else {
                day_type_code = '001'
              }

            }
          
            let workingDay = res.payload.filter(z => z.day_type_code == day_type_code)
            sessionStorage.setItem('config', JSON.stringify(workingDay))
            this.setConfigVar()
          }

        }),
        catchError(error => {
          console.error(error);
          return of(error)
        })
      )
  }


}