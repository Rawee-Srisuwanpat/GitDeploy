namespace GitDeployWebApi.Model.GetHistoryPublishedLog
{
    public class GetHistoryPublishedLogDtoModel
    {
        public long Id { get; set; }
        public string? name { get; set; }
        public string? status { get; set; }

        public string? desc { get; set; }
        public string commit_id { get; set; }

        public long? database_target_id { get; set; }

        public string? database_target_name { get; set; }

        public string? group_id { get; set; }
        public DateTime? create_date { get; set; }
        public int? create_by { get; set; }
        public DateTime? update_date { get; set; }
        public int? update_by { get; set; }

        public string? start_time { get; set; }
        public string? end_time { get; set; }
        public string? spent_time { get; set; }

        public string? RunBy { get; set; }
    }
}
