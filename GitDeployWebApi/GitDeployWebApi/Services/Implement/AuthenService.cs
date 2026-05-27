using GitDeployWebApi.Model.Login;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Interface;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;
using System.DirectoryServices.AccountManagement;
using System.Net;


namespace GitDeployWebApi.Services.Implement
{
    public class AuthenService : IAuthenService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        public AuthenService(IServiceScopeFactory scopeFactory)
        {
            _scopeFactory = scopeFactory;
        }
        public async Task<LoginResModel> Login(LoginReqModel req)
        {
            var res = new LoginResModel();
            if (loginAD(req))
            {
                var users = await getAllUsers(req);

                if (users.Any(z => z.user_name.ToUpper() == req.user_name.ToUpper() && z.is_active == 1))
                {
                    res.status_code = "00";
                    res.status_text = "OK";
                    res.status_description = "Successfully";

                    res.payload = users.Where(z => z.user_name.ToUpper() == req.user_name.ToUpper()).ToList();
                }
                else
                {
                    res.status_code = "99";
                    res.status_text = "Failed";
                    res.status_description = "Not found User";
                    res.payload = [];
                }
            }
            else
            {
                res.status_code = "99";
                res.status_text = "Failed";
                res.status_description = "Login AD UnSuccessfully";
                res.payload = [];
            }
            return res;
        }

        private async Task<List<LoginDtoModel>> getAllUsers(LoginReqModel req)
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IAuthenRepository>();
                
                return await repo.GetAll();
            }
        }

        private bool loginAD(LoginReqModel req)
        {
            bool isValid = false;
            try
            {
                using (PrincipalContext pc = new PrincipalContext(ContextType.Domain, "SCAL"))
                {
                    // validate the credentials
                    isValid = pc.ValidateCredentials(req.user_name, req.password);
                }
            }
            catch (Exception)
            {
                throw;
            }

            
            return isValid;
        }
    }
}
