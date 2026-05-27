import { NgxLoggerLevel } from 'ngx-logger';

// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `environment.ts`, but if you do
// `ng build --env=prod` then `environment.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `.angular-cli.json`.

export const environment = {
  production: false,
  logLevel: NgxLoggerLevel.TRACE,
  serverLogLevel: NgxLoggerLevel.OFF,
  apiEndpoint:   'https://frsmobileApi-uat.summitcapital.co.th/api', //'https://frsmobile-uat.summitcapital.co.th/api',//'https://localhost:7084/api', //'https://localhost:7084/api', // ,'https://frsmobileApi.summitcapital.co.th/api',//'https://192.168.0.11/api', //'http://128.1.5.162:8084/api', // 'http://192.168.0.33:8084/api',  //'https://localhost:7084/api',
  
  apiFrsEndpoint : 'https://frs-uat.summitcapital.co.th/api', //'https://frsmobile-uat.summitcapital.co.th/api',//'http://localhost:56578/api',


  webEndpoint:  'https://frsmobile-uat.summitcapital.co.th',
  //'https://frsmobile-uat.summitcapital.co.th/frsMobile2',//'https://128.1.5.162/frsMobile2', 
  contactNoteCentralizationEndpoint : 'https://followupapi-uat.summitcapital.co.th/api',//'http://localhost:7296/api',
  //docushareEndpoint : 'http://localhost:9253/api',
  //docushareEndpoint : 'https://summitapi.summitcapital.co.th:444/api',
  // docushareEndpoint : 'http://128.1.5.162:444/api',

  //docushareEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th/test/api',
  //docushareEndpoint : 'https://summitapi.summitcapital.co.th:444/api',
  //docushareEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th/summitapi/api',
  //docushareEndpoint : 'http://128.1.5.162:8003/api',
  
  //docushareEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th/summitapi/api' ,
 docushareEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th/api/SummitApi' ,


 //summitApiEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th/summitapi/api',
 summitApiEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th/api/SummitApi',

  reportApiEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th/CrystalReportWebAPI/api',

  gitApiEndpoint : 'https://localhost:7287/api',

  signalR_Endpoint : 'https://localhost:7287/jobHub' ,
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
    configWorkingdayHour : 0 , // 19
    configWorkingdayMinute : 0, // 50

    configHolidayHour : 18 , //18
    configHolidayMinute : 0 , // 0
  }
};
