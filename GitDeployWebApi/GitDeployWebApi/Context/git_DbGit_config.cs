using System;
using System.ComponentModel.DataAnnotations;

namespace GitDeployWebApi.Context
{
    public class git_DbGit_config
    {
        [Key]
        public long Id { get; set ; }
         public string? db_name { get; set ; }
         public string? db_conection_string { get; set ; }

        public int? IsActive { get; set; }
        public DateTime? create_date { get; set; }
        public int? create_by { get; set; }
        public DateTime? update_date { get; set; }
        public int? update_by { get; set; }
    }
}
