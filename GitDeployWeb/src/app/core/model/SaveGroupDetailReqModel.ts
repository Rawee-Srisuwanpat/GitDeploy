export interface SaveGroupDetailReqModel {
  id: number;
  group_code?: string;

  file_name_list: FileNameType[];
  file_name?: string;

  create_by: number;

  
}

export interface FileNameType {
  branch_name?: string;
  file_name?: string;
  is_active: string;
  is_run_onetime: string;
}