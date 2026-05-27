namespace GitDeployWebApi.Model
{
    public class GetConnectionResModel : BaseStatus
    {
        public List<GetConnectionDtoModel> result { get; set; }
    }
}
