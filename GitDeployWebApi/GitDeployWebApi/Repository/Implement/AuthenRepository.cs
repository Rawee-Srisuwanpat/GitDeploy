using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.Login;
using GitDeployWebApi.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Repository.Implement
{
    public class AuthenRepository : IAuthenRepository
    {
        private readonly AppDbContext _context;
        public AuthenRepository(AppDbContext _context)
        {
            this._context = _context;
        }
        public Task<int> Delete(string id)
        {
            throw new NotImplementedException();
        }

        public async Task<List<LoginDtoModel>> GetAll()
        {
            var result = new List<LoginDtoModel>();
            result = await _context.git_M_User.Select(z => new LoginDtoModel
            {
               id = z.id,
               user_name = z.user_name,
               is_active = z.is_active,
               first_name = z.first_name,
               last_name = z.last_name,
               create_by = z.create_by,
               create_date = z.create_date,
               update_by = z.update_by,
               update_date = z.update_date,
            }).ToListAsync();
            return result;
        }

        public Task<int> Insert(LoginReqModel req)
        {
            throw new NotImplementedException();
        }

        public Task<int> Update(LoginReqModel req)
        {
            throw new NotImplementedException();
        }
    }
}
