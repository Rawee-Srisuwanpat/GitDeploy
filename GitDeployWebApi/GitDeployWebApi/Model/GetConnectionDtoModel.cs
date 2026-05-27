namespace GitDeployWebApi.Model
{
    public class GetConnectionDtoModel
    {
        public long Id { get; set; }
        public string? Name { get; set; }

        public string? ConnectionStr { get; set; }
    }
}
