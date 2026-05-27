namespace GitDeployWebApi.Model
{
    public class PublishFileAsyncReqModel
    {
        public string trans_id { get; set; }
        public string Job_id { get; set; }

        public List<string> files { get; set; }

        public string databaseConStr { get; set; }

        public List<int> databaseConStrList { get; set; }

        public int create_by { get; set; }

        public string RunBy { get; set; } = "0";
    }

    public class PublishFileBatchReqModel
    {
        public string trans_id { get; set; }
        public string Job_id { get; set; }

        public List<BatchFile> files { get; set; }

        public string databaseConStr { get; set; }

        public List<int> databaseConStrList { get; set; }

        public string batch_id { get; set; }
    }

    public class BatchFile
    {
        public long Id { get; set; }
        public string branch_name { get; set; }
        public string file { get; set; }

        public int? file_status_is_active { get; set; }
        public int? file_status_is_oneTime { get; set; }
    }
}
