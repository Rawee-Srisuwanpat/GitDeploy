using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllGroupDetail;
using GitDeployWebApi.Model.ScriptReplacePath;
using GitDeployWebApi.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Repository.Implement
{
    public class ScriptReplacePathRepository : IScriptReplacePathRepository
    {
        private readonly AppDbContext _context;
        public ScriptReplacePathRepository(AppDbContext _context)
        {
            this._context = _context;
        }


        public Task<bool> ExecuteSql(string content, string file_name, PublishFileAsyncReqModel req)
        {
            throw new NotImplementedException();
        }

        public Task<(bool, long)> ExecuteSqlSmo(string content, string file_name, PublishFileAsyncReqModel req)
        {
            throw new NotImplementedException();
        }

        public async Task<List<ScriptReplacePathDtoModel>> GetAll()
        {
            var result = new List<ScriptReplacePathDtoModel>();
            result = await(
                from d in _context.git_script
                select new ScriptReplacePathDtoModel
                {
                    Id = d.Id ,
                    text_sql = d.text_sql
                }).ToListAsync();
            return result;
        }

        public int Update(long cur_id, FileStatus file)
        {
            throw new NotImplementedException();
        }
    }
}
