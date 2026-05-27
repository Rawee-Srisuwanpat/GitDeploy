using Microsoft.SqlServer.Management.Smo;

namespace GitDeployWebApi.Model.User
{
    public class UserResModel : BaseStatus
    {
        public List<UserDtoModel> Payload { get; set; }
    }
}
