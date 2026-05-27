namespace GitDeployWebApi.Model.ConnectionDbConfig
{
    public class ConnectionDbConfigReqModel
    {

        public long id { get; set; }
        public string db_name { get; set; }
        public string db_conection_string { get; set; }

        public int create_by { get; set; }
    }
}
