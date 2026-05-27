export interface ContactNoteCentralizationModel {
    transaction_id: string
    data : AddContactNote []

}

export interface AddContactNote {
    contract_no         : string 
    request_no          : string 
    telephone_no        : string  // contact number
    note                : string //  remask 
    action_code         : string
    related_dept_code   : string
    result_code         : string
    contact_date        : string
    remind_date         : string //  PTP date
    PTP_Amount          : string 
    next_action_code    : string
    next_result_code    : string
    collector_code      : string // คนที่ login
    collector_team_code     : string
    request_doc_flag        : string
    request_doc_other       : string
    note_dept_code          : string
    create_by               : string // คนที่ login
    create_date             : string
    update_by               : string
    update_date             : string
    payment_no              : string
    tel_sms                 : string

    REF_ID : bigint 
    action_group_code : string
    result_group_code : string
    contact_type_name : string 
    emp_Code : string


     cus_full_name   : string 

     action_code_desc : string 
     result_code_desc : string 
     collector_name : string 

     related_dept_name   : string 
     legal_act   : string 
     actual_cc   : string 
     membership_status   : string 
     member_code   : string 
     membership_date_from   : string 
     membership_date_to   : string 
     membership_date_cancel   : string 

}