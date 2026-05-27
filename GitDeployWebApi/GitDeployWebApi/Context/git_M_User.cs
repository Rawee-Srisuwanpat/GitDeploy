using System.ComponentModel.DataAnnotations;

namespace GitDeployWebApi.Context
{
    public class git_M_User
    {
        [Key]
        public int id { get; set; }
        public string? user_name { get; set; }
        public string? first_name { get; set; }
        public string? last_name { get; set; }

        public int? is_active { get; set; }

        public DateTime? create_date { get; set; }
        public int? create_by { get; set; }
        public DateTime? update_date { get; set; }
        public int? update_by { get; set; }
    }
}
