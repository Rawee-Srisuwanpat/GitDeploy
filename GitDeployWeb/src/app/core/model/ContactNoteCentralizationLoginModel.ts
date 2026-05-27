export interface ContactNoteCentralizationLoginModel {
    transaction_id: string
    data : Login 

}

export interface Login {
    username         : string 
    password          : string 
    authen_type        : string  // contact number
  

}