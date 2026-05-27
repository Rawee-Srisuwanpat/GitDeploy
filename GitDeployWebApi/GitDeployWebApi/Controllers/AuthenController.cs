using GitDeployWebApi.Model;
using GitDeployWebApi.Model.Login;
using GitDeployWebApi.Services.Implement;
using GitDeployWebApi.Services.Interface;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace GitDeployWebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthenController : ControllerBase
    {
        private readonly IAuthenService _authenService;
        public AuthenController(IAuthenService authenService)
        {
            this._authenService = authenService;
        }


        [HttpPost("Login")]
        public async Task<LoginResModel> Login(LoginReqModel req)
        {
            var res = new LoginResModel();
            try
            {
                return await _authenService.Login(req);
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }
        }


        [HttpPost("Test")]
        public async Task<LoginResModel> Test(LoginReqModel req)
        {
            var res = new LoginResModel();
            try
            {
                IServiceProvider _sp;
                //var service = (IAuthenService) _sp.GetService(Type.GetType("Login"));

                //service.Login(req);

                return await _authenService.Login(req);
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }
        }
    }
}
