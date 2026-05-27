namespace GitDeployWebApi.Model.GetAllGroupDetail
{
    public class EditGroupDetailReqModel
    {
        public long id { get; set; }

        public int? is_active { get; set; }
        public int? is_run_onetime { get; set; }

        public List<long> list_id { get; set; }

        public int create_by { get; set; }

    }
}
