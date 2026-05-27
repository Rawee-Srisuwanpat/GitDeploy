using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllBranchNameInGit;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.GetHistoryPublishedLog;
using GitDeployWebApi.Model.GetRawFileInGit;

namespace GitDeployWebApi.Services.Interface
{
    public interface IPublishFileService
    {
        public Task<(List<string>, string)> GetFilesFromGit(GetFilesFromGitReqModel req);

        public Task<(List<string>, string)> GetFilesFromGitBranch(GetFilesFromGitReqModel req);

        public  Task<(List<string>, string)> GetFilesFromRemote(GetFilesFromGitReqModel req);

        public void PublishFile(PublishFileAsyncReqModel req);

        public string StartJob(PublishFileAsyncReqModel req);

        public string StartJob2(PublishFileBatchReqModel req);

        public bool CancelJob(string jobId);
        public JobInfo GetJob(string jobId);

        public Task<List<GetConnectionDtoModel>> GetConnection();

        public Task<List<GetHistoryPublishedLogDtoModel>> GetHistoryPublishedLog();

        public Task<List<GetAllBranchNameInGitDto>> GetAllBranchNameInGit();

        public Task<string> GetRawFileInGit(GetRawFileInGitReqModel req);

        public Task<string> GetRawFileInGitDiff(GetRawFileInGitReqModel req);

        //public Task<List<GetAllGroupNameDtoModel>> GetAllGroupName();
    }
}
