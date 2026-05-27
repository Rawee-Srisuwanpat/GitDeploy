using System.ComponentModel.DataAnnotations;

namespace GitDeployWebApi.Context
{
    public class git_GroupDetail
    {
        [Key]
        public long id { get; set; }

        public string? group_code { get; set; }

        public string? branch_name { get; set; }
        public string? file_name { get; set; }

        public int? is_active { get; set; }
        public int? is_run_onetime { get; set; }
        public int? is_delete { get; set; }

        


        public DateTime? create_date { get; set; }
        public int? create_by { get; set; }
        public DateTime? update_date { get; set; }
        public int? update_by { get; set; }
    }
}
