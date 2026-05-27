using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Repository.Implement
{
    public class ConnectionConfigRepository : IConnectionConfigRepository
    {
        private readonly AppDbContext _context;
        public ConnectionConfigRepository(AppDbContext _context)
        {
            this._context = _context;
        }


        public async Task<int> Delete(long id)
        {
            var item = _context.git_DbGit_config.Where(x => x.Id == id).FirstOrDefault();

            item.IsActive = 0;
            item.update_date = DateTime.Now;

            //_context.Remove(item);
            int result = _context.SaveChanges();
            return result;
        }

        public async Task<List<GetConnectionDtoModel>> GetAll()
        {
            var result = new List<GetConnectionDtoModel>();
            result = await _context.git_DbGit_config.Select(z => new GetConnectionDtoModel
            {
                Id = z.Id,
                Name = z.db_name
            }).ToListAsync();
            return result;
        }

        public async Task<int> Insert(git_DbGit_config queuePublish)
        {
            _context.Add(queuePublish);
            int result = _context.SaveChanges();
            return result;
        }

        public async Task<int> Update(git_DbGit_config queuePublish)
        {
            _context.Update(queuePublish);
            int result = _context.SaveChanges();
            return result;
        }
    }
}
