export interface EditGroupDetailReqModel {
  id: number;
  is_active?: string;

  is_run_onetime?: string;

  list_id : number[] ;

  create_by : number;
}