import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: true,
  logLevel: NgxLoggerLevel.OFF,
  serverLogLevel: NgxLoggerLevel.ERROR,
  apiEndpoint: 'https://frsmobileApi.summitcapital.co.th/api', 
  webEndpoint: 'https://frsmobile.summitcapital.co.th', 
  contactNoteCentralizationEndpoint : 'https://followupapi.summitcapital.co.th/api',
  apiFrsEndpoint : 'https://frs.summitcapital.co.th/api', 
  //docushareEndpoint : 'https://summitapi.summitcapital.co.th:444/api',
  //docushareEndpoint : 'https://frsmobileapi.summitcapital.co.th/summitapi/api',
  
  docushareEndpoint : 'https://frsmobileapi.summitcapital.co.th/api/SummitApi',
  //summitApiEndpoint : 'https://summitapi.summitcapital.co.th:444/api',

  summitApiEndpoint : 'https://frsmobileapi.summitcapital.co.th/api/SummitApi',
  reportApiEndpoint: 'https://frsmobileapi.summitcapital.co.th/CrystalReportAPI/api',

  signalR_Endpoint : 'https://frsmobileapi.summitcapital.co.th/Tracking' ,

  queryStringParams: {
    key1: 'user_id',
    key2: 'latlong',
    //key3: 'token',
    key3: 'loginid'
  },
  visitFee: {
    hidingFields: true,
    radiobtnvisitVal: {
      actionCode: 'VS',
      resultCode: 'EVID'
    }
  },
  configSystemClose : {
    configWorkingdayHour : 19 , // 19
    configWorkingdayMinute : 50, // 50

    configHolidayHour : 18 , //18
    configHolidayMinute : 0 , // 0
  }
};
