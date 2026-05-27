using GitDeployWebApi.Model.User;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Interface;

namespace GitDeployWebApi.Services.Implement
{
    public class UserService : IUserService
    {
        private readonly IServiceScopeFactory _scopeFactory;

        public UserService(IServiceScopeFactory scopeFactory)
        {
            _scopeFactory = scopeFactory;
        }
       
        public async Task<List<UserDtoModel>> GetAll()
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IUserRepository>();
                return await repo.GetAll();
            }
        }

        public async Task<UserResModel> Insert(UserReqModel req)
        {
            var res = new UserResModel();
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IUserRepository>();

                var user_list = await repo.GetAll();

                if (user_list.Any(z => z.user_name == req.user_name))
                {
                    res.status_code = "99";
                    res.status_text = "User Duplicate";
                    res.status_description = "User Duplicate";
                    return res;
                }

                int i = await repo.Insert(req);

                if (i == 1)
                {
                    res.status_code = "00";
                    res.status_text = "Ok";
                    res.status_description = "Insert Success";
                    return res;
                }
                else {
                    res.status_code = "99";
                    res.status_text = "Failed";
                    res.status_description = "Insert Failed";
                    return res;
                }

            }
        }

        public async Task<UserResModel> Update(UserReqModel req)
        {
            var res = new UserResModel();
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IUserRepository>();

                var user_list = await repo.GetAll();

                if (!user_list.Any(z => z.user_name == req.user_name))
                {
                    res.status_code = "99";
                    res.status_text = "User Not found";
                    res.status_description = "User Not found";
                    return res;
                }

                int i = await repo.Update(req);

                if (i == 1)
                {
                    res.status_code = "00";
                    res.status_text = "Ok";
                    res.status_description = "Update Success";
                    return res;
                }
                else
                {
                    res.status_code = "99";
                    res.status_text = "Failed";
                    res.status_description = "Insert Failed";
                    return res;
                }

            }
        }
    }
}
