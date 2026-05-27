using Microsoft.AspNetCore.SignalR;

namespace GitDeployWebApi.Hubs
{
    public class JobHub : Hub
    {
        public async Task JoinJob(string jobId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, jobId);
        }
    }
}
