namespace GitDeployWebApi.Model.GetAllGroupDetail
{
    public class GetAllGroupDetailDtoModel
    {
        public long id { get; set; }

        public string? group_code { get; set; }
        public string? group_name { get; set; }

        

        public string? branch_name { get; set; }
        public string? file_name { get; set; }

        public int? is_active { get; set; }
        public int? is_run_onetime { get; set; }

        public int? is_delete { get; set; }


        public DateTime? create_date { get; set; }
        public int? create_by { get; set; }
        public DateTime? update_date { get; set; }
        public int? update_by { get; set; }


        public string? status_data_by_row { get; set; }
        public string? status_data_by_row_desc { get; set; }
    }
}
