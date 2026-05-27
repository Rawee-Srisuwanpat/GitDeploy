using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Interface;

namespace GitDeployWebApi.Services.Implement
{
    public class GroupNameService : IGroupNameService
    {
        private readonly IServiceScopeFactory _scopeFactory;

        public GroupNameService(IServiceScopeFactory scopeFactory)
        {
            _scopeFactory = scopeFactory;
        }


        public async Task<int> Delete(string id)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IGroupNameRepository>();


            var result = await repo.Delete(id);
            return result;
        }

        public async Task<List<GetAllGroupNameDtoModel>> GetAll()
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IGroupNameRepository>();
                return await repo.GetAll();
            }
        }

        public async Task<int> Insert(GetAllGroupNameReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IGroupNameRepository>();

            var existing = repo.GetAll().Result.Where(z => z.group_name == req.group_name && z.is_delete != 1).ToList();

            if ((existing != null) && (existing.Count > 0))
            {
                throw new Exception("Group name already exists");
            }


          


            var itemAdd = new git_GroupName()
            {
                group_name = req.group_name,
                group_code = "G"+ DateTime.Now.ToString("yyMMdd"),

                is_delete = 0,
               
                create_date = DateTime.Now,
                update_date = DateTime.Now,
                create_by = req.create_by,
                update_by = req.create_by,
            };


            var result = await repo.Insert(itemAdd);
            return result;
        }

        public async Task<int> Update(GetAllGroupNameReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IGroupNameRepository>();


            var existing = repo.GetAll().Result.Where(z => z.group_code != req.group_code && z.group_name == req.group_name && z.is_delete != 1).ToList();
            if (existing.Count > 0)
            {
                throw new Exception("Group name Duplicate");
            }

            existing = repo.GetAll().Result.Where(z => z.group_code == req.group_code && z.is_delete != 1).ToList();

            if ((existing == null) || (existing.Count == 0))
            {
                throw new Exception("Group name not exists");
            }



            var itemAdd = new git_GroupName()
            {
                id = existing.First().id,
                group_name = req.group_name,
                group_code = existing.FirstOrDefault().group_code,
                is_delete = existing.FirstOrDefault().is_delete,
                create_date = existing.FirstOrDefault().create_date,
                update_date = DateTime.Now,
                create_by = existing.FirstOrDefault().create_by,
                update_by = req.create_by,
            };


            var result = await repo.Update(itemAdd);
            return result;
        }
    }
}
