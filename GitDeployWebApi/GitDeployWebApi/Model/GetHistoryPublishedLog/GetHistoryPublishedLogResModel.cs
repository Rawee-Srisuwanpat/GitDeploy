namespace GitDeployWebApi.Model.GetHistoryPublishedLog
{
    public class GetHistoryPublishedLogResModel : BaseStatus
    {
        public List<GetHistoryPublishedLogDtoModel> payload { get; set; }
    }
}
