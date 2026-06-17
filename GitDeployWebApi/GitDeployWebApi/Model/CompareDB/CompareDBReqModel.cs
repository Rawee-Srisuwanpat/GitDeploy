namespace GitDeployWebApi.Model.CompareDB
{
    public class CompareDBReqModel
    {
        public string baseline_db { get; set; }
        public string destination_db { get; set; }

        public string is_skip_baseline_db { get; set; }

        public string is_skip_destination_db { get; set; }
    }
}
