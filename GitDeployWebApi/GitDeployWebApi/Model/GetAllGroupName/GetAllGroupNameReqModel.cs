namespace GitDeployWebApi.Model.GetAllGroupName
{
    public class GetAllGroupNameReqModel
    {
        public long id { get; set; }

        public string? group_code { get; set; }
        public string? group_name { get; set; }

        public int create_by { get; set; }

    }
}
