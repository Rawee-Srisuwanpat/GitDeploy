using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.GetHistoryPublishedLog;

namespace GitDeployWebApi.Repository.Interface
{
    public interface IPublishFileRepository
    {
        public long Insert(git_queuePublish queuePublish);

        public int Update(long cur_id, Model.FileStatus file);

        public int Delete();

        public Task<List<GetHistoryPublishedLogDtoModel>> GetAll();

        public Task<bool> ExecuteSql(string content,string file_name, PublishFileAsyncReqModel req);

        public Task<(bool,long)> ExecuteSqlSmo(string content, string file_name, PublishFileAsyncReqModel req);

        public Task<List<GetConnectionDtoModel>> GetConnectionString();

        //public Task<List<GetAllGroupNameDtoModel>> GetAllGroupName();
    }
}
