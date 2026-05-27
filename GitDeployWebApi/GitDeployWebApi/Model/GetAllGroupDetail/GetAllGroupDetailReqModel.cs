namespace GitDeployWebApi.Model.GetAllGroupDetail
{
    public class GetAllGroupDetailReqModel
    {
        public long id { get; set; }

        public string? group_code { get; set; }

        
        public List<FileNameType> file_name_list { get; set; }

        public string? file_name { get; set; }

       


        //public DateTime? create_date { get; set; }
        public int create_by { get; set; }
        //public DateTime? update_date { get; set; }
        //public int? update_by { get; set; }
    }

    public class FileNameType 
    {
        public string? branch_name { get; set; }

        public string? file_name { get; set; }

        public int? is_active { get; set; }
        public int? is_run_onetime { get; set; }
    }
}
