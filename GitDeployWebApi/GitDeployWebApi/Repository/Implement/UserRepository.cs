using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.User;
using GitDeployWebApi.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Repository.Implement
{
    public class UserRepository : IUserRepository
    {
        private readonly AppDbContext _context;
        public UserRepository(AppDbContext _context)
        {
            this._context = _context;
        }


        public Task<int> Delete(long id)
        {
            throw new NotImplementedException();
        }

        public async Task<List<UserDtoModel>> GetAll()
        {
            var result = new List<UserDtoModel>();
            result = await _context.git_M_User.Select(z => new UserDtoModel
            {
                id = z.id,
                user_name = z.user_name,
                first_name = z.first_name,
                last_name = z.last_name,
                is_active = z.is_active,
                create_by = z.create_by,
                create_date = z.create_date,
                update_by = z.update_by,
                update_date = z.update_date
            }).ToListAsync();
            return result;
        }

        public async Task<int> Insert(UserReqModel req)
        {
            var item = new git_M_User()
            {
                user_name = req.user_name,
                first_name = req.first_name,
                last_name = req.last_name,
                is_active = req.is_active,
                create_by = req.create_by,
                create_date = DateTime.Now,
                update_by = req.create_by,
                update_date = DateTime.Now
            };
            _context.Add(item);
            int result = _context.SaveChanges();
            return result;
        }

        public async Task<int> Update(UserReqModel req)
        {
            var item = _context.git_M_User.First(z => z.user_name == req.user_name);

            item.first_name = req.first_name;
            item.last_name = req.last_name;
            item.is_active = req.is_active;
            item.update_by = req.create_by;
            item.update_date = DateTime.Now;

            int result = _context.SaveChanges();
            return result;
        }
    }
}
