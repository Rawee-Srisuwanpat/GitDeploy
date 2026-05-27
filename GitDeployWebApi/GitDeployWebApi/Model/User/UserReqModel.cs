namespace GitDeployWebApi.Model.User
{
    public class UserReqModel
    {
        public string user_name { get; set; }
        public string first_name { get; set; }
        public string last_name { get; set; }
        public int is_active { get; set; }

        public int create_by { get; set; }
    }
}
