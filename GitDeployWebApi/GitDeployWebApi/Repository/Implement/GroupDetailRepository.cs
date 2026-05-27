using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupDetail;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Repository.Implement
{
    public class GroupDetailRepository : IGroupDetailRepository
    {
        private readonly AppDbContext _context;
        public GroupDetailRepository(AppDbContext _context)
        {
            this._context = _context;
        }


        public async Task<int> Delete(long id)
        {
            var item = _context.git_GroupDetail.Where(x => x.id == id).FirstOrDefault();

            item.is_delete = 1;
            item.update_date = DateTime.Now;

            //_context.Remove(item);
            int result = _context.SaveChanges();
            return result;
        }

        public async Task<List<GetAllGroupDetailDtoModel>> GetAll()
        {
            var result = new List<GetAllGroupDetailDtoModel>();
            result = await (
                from d in _context.git_GroupDetail
                join g in _context.git_GroupName
                on  d.group_code equals g.group_code into gj
                from g in gj.DefaultIfEmpty()
                where d.is_delete != 1

                select new GetAllGroupDetailDtoModel
            {
                id = d.id,
                group_code = d.group_code,

                group_name = g != null ? g.group_name : null,
                branch_name = d.branch_name,
                file_name = d.file_name,

                is_active = d.is_active,
                is_run_onetime = d.is_run_onetime,

                is_delete = d.is_delete,
                create_date = d.create_date,
                create_by = d.create_by,
                update_by = d.update_by,
                update_date = d.update_date,

            }).ToListAsync();
            return result;
        }

        public async Task<int> Insert(git_GroupDetail req)
        {
            //var seq = _context.Database.SqlQuery<long>($"SELECT ISNULL(MAX(id),0) + 1 AS VALUE FROM dbo.git_GroupName").First();

            //req.group_code += seq.ToString();

            _context.Add(req);
            int result = _context.SaveChanges();
            return result;
        }

        public async Task<int> Update(git_GroupDetail req)
        {
            _context.Update(req);
            int result = _context.SaveChanges();
            return result;
        }
    }
}
