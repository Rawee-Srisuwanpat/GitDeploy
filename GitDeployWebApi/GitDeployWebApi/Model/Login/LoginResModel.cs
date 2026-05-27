using Microsoft.SqlServer.Management.Smo;

namespace GitDeployWebApi.Model.Login
{
    public class LoginResModel : BaseStatus
    {
        public List<LoginDtoModel> payload { get; set; }
    }
}
