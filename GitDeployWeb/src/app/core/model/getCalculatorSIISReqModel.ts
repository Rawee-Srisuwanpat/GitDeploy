export interface getCalculatorSIISReqModel {
    user_name: string
    product : string
    data : GetCalculatorSIISDataModel 
}

export interface GetCalculatorSIISDataModel {
    contract_no         : string 
    calculator_type     : number 
    pay_type            : number  
    pay_date            : string
    pay_amount          : number
}