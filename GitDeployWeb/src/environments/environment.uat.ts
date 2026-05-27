import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: true,
  logLevel: NgxLoggerLevel.OFF,
  serverLogLevel: NgxLoggerLevel.ERROR,


  apiEndpoint: 'https://frsmobileapi-uat.summitcapital.co.th/api',

  webEndpoint: 'https://frsmobile-uat.summitcapital.co.th',

  contactNoteCentralizationEndpoint: 'https://followupapi-UAT.summitcapital.co.th/api',


  apiFrsEndpoint: 'https://frs-uat.summitcapital.co.th/api',


  docushareEndpoint: 'https://frsmobileapi-uat.summitcapital.co.th/api/SummitApi',
  summitApiEndpoint: 'https://frsmobileapi-uat.summitcapital.co.th/api/SummitApi',


  reportApiEndpoint: 'https://frsmobileapi-uat.summitcapital.co.th/CrystalReportWebAPI/api',
 
  gitApiEndpoint : 'https://frsmobileapi-uat.summitcapital.co.th:9001/api',

  signalR_Endpoint: 'https://frsmobileapi-uat.summitcapital.co.th:9001/jobHub',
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
  configSystemClose: {
    configWorkingdayHour: 19, // 19
    configWorkingdayMinute: 50, // 50

    configHolidayHour: 18, //18
    configHolidayMinute: 0, // 0
  }
};
