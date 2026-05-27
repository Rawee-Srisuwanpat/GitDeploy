using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupDetail;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Interface;

namespace GitDeployWebApi.Services.Implement
{
    public class GroupDetailService : IGroupDetailService
    {
        private readonly IServiceScopeFactory _scopeFactory;

        public GroupDetailService(IServiceScopeFactory scopeFactory)
        {
            _scopeFactory = scopeFactory;
        }


        public async Task<List<GetAllGroupDetailDtoModel>> Delete(EditGroupDetailReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IGroupDetailRepository>();

            var resultList = new List<GetAllGroupDetailDtoModel>();
            foreach (var id in req.list_id)
            {
                string fileName = "";
                try
                {
                    var existing = repo.GetAll().Result.Where(z => z.id == id).ToList();
                    if ((existing == null) || (existing.Count == 0))
                    {
                        throw new Exception("Group Detail not exists");
                    }

                    fileName = existing.FirstOrDefault().file_name ?? "";

                    var result = await repo.Delete(id);
                    var item = new GetAllGroupDetailDtoModel();
                    item.file_name = fileName;
                    item.status_data_by_row = "Success";
                    item.status_data_by_row_desc = "Successfully";
                    resultList.Add(item);
                }
                catch (Exception ex)
                {
                    var item = new GetAllGroupDetailDtoModel();
                    item.file_name = fileName;
                    item.status_data_by_row = "Error";
                    item.status_data_by_row_desc = ex.Message.ToString();
                    resultList.Add(item);
                }
            }
                
            return resultList;
        }

        public async Task<List<GetAllGroupDetailDtoModel>> GetAll()
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IGroupDetailRepository>();
                return await repo.GetAll();
            }
        }

        public async Task<List<GetAllGroupDetailDtoModel>> Insert(GetAllGroupDetailReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IGroupDetailRepository>();

            var resultList = new List<GetAllGroupDetailDtoModel>();
            foreach (var itemFileName in req.file_name_list)
            {
                try
                {
                    var existing = repo.GetAll().Result.Where(z => z.group_code == req.group_code && z.file_name == itemFileName.file_name).ToList();

                    if ((existing != null) && (existing.Count > 0))
                    {
                        throw new Exception("File name already exists");
                    }



                    var itemAdd = new git_GroupDetail()
                    {
                        file_name = itemFileName.file_name,
                        group_code = req.group_code,
                        branch_name = itemFileName.branch_name,

                        is_active = itemFileName.is_active,
                        is_run_onetime = itemFileName.is_run_onetime,

                        is_delete = 0,

                        create_date = DateTime.Now,
                        update_date = DateTime.Now,
                        create_by = req.create_by,
                        update_by = req.create_by,
                    };


                    var result =await repo.Insert(itemAdd);

                    var item = new GetAllGroupDetailDtoModel();
                    item.file_name = itemFileName.file_name;
                    item.status_data_by_row = "Success";
                    item.status_data_by_row_desc = "Successfully";
                    resultList.Add(item);
                }
                catch (Exception ex)
                {
                    var item = new GetAllGroupDetailDtoModel();
                    item.file_name = itemFileName.file_name;
                    item.status_data_by_row = "Error";
                    item.status_data_by_row_desc = ex.Message.ToString();
                    resultList.Add(item);
                }
                
            }
            return resultList;
        }

        public async Task<List<GetAllGroupDetailDtoModel>> Update(EditGroupDetailReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IGroupDetailRepository>();

            var resultList = new List<GetAllGroupDetailDtoModel>();
            foreach (var id in req.list_id)
            {
                string fileName = "";
                try
                {
                    var existing = repo.GetAll().Result.Where(z => z.id == id).ToList();
                    if ((existing == null) || (existing.Count == 0))
                    {
                        throw new Exception("Group Detail not exists");
                    }

                    fileName = existing.FirstOrDefault().file_name ?? "";

                    var itemAdd = new git_GroupDetail()
                    {
                        id = existing.FirstOrDefault().id,
                        group_code = existing.FirstOrDefault().group_code,
                        is_active = req.is_active,
                        is_run_onetime = req.is_run_onetime,

                        branch_name = existing.FirstOrDefault().branch_name,
                        file_name = existing.FirstOrDefault().file_name,

                        is_delete = existing.FirstOrDefault().is_delete,
                        create_date = existing.FirstOrDefault().create_date,
                        update_date = DateTime.Now,
                        create_by = existing.FirstOrDefault().create_by,
                        update_by = req.create_by,
                    };


                    var result = await repo.Update(itemAdd);

                    var item = new GetAllGroupDetailDtoModel();
                    item.file_name = fileName;
                    item.status_data_by_row = "Success";
                    item.status_data_by_row_desc = "Successfully";
                    resultList.Add(item);
                }
                catch (Exception ex)
                {
                    var item = new GetAllGroupDetailDtoModel();
                    item.file_name = fileName;
                    item.status_data_by_row = "Error";
                    item.status_data_by_row_desc = ex.Message.ToString();
                    resultList.Add(item);
                }
               


            }


            return resultList;
        }
    }
}
