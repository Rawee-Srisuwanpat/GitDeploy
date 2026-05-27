using GitDeployWebApi.Model.GetHistoryPublishedLog;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.ScriptReplacePath;

namespace GitDeployWebApi.Repository.Interface
{
    public interface IScriptReplacePathRepository
    {
        public Task<List<ScriptReplacePathDtoModel>> GetAll();

        public Task<bool> ExecuteSql(string content, string file_name, PublishFileAsyncReqModel req);

        public Task<(bool, long)> ExecuteSqlSmo(string content, string file_name, PublishFileAsyncReqModel req);

        public int Update(long cur_id, Model.FileStatus file);
    }
}
