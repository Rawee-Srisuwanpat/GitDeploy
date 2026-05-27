using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Repository.Implement
{
    public class GroupNameRepository : IGroupNameRepository
    {
        private readonly AppDbContext _context;
        public GroupNameRepository(AppDbContext _context)
        {
            this._context = _context;
        }
        public async Task<int> Delete(string group_code)
        {
            var item = _context.git_GroupName.Where(x => x.group_code == group_code && x.is_delete != 1).FirstOrDefault();

            item.is_delete = 1;
            item.update_date = DateTime.Now;

            var itemDetailList = _context.git_GroupDetail.Where(x => x.group_code == group_code && x.is_delete != 1) ;
            foreach (var itemDetail in itemDetailList)
            {
                itemDetail.is_delete = 1;
                itemDetail.update_date = DateTime.Now;
            }

            //_context.Remove(item);
            int result = _context.SaveChanges();
            return result;
        }

        public async Task<List<GetAllGroupNameDtoModel>> GetAll()
        {
            var result = new List<GetAllGroupNameDtoModel>();
            result = await _context.git_GroupName.Select(z => new GetAllGroupNameDtoModel
            {
                id = z.id,
                group_code = z.group_code,
                group_name = z.group_name,
                is_delete = z.is_delete,

            }).ToListAsync();
            return result;
        }

        public async Task<int> Insert(git_GroupName req)
        {
            var seq = _context.Database.SqlQuery<long>($"SELECT ISNULL(MAX(id),0) + 1 AS VALUE FROM dbo.git_GroupName").First();

            req.group_code += "-"+seq.ToString();

            _context.Add(req);
            int result = _context.SaveChanges();
            return result;
        }

        public async Task<int> Update(git_GroupName req)
        {
            _context.Update(req);
            int result = _context.SaveChanges();
            return result;
        }
    }
}
