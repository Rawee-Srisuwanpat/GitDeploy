using GitDeployWebApi.Model;
using GitDeployWebApi.Model.Login;

namespace GitDeployWebApi.Services.Interface
{
    public interface IAuthenService
    {
        public Task<LoginResModel> Login(LoginReqModel req);
    }
}
