import 'dart:io';
import 'dart:typed_data';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:flutter_easyloading/flutter_easyloading.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:frs/comm/alertHelper.dart';
import 'package:frs/comm/appBar.dart';
import 'package:frs/comm/drawer.dart';
import 'package:frs/comm/showDialogScal.dart';
import 'package:frs/controller/ContractController.dart';
import 'package:frs/controller/MapStateController.dart';
import 'package:frs/events/saveVisitfeeEvent.dart';
import 'package:frs/models/UploadFileModel.dart';
import 'package:frs/utils/userProvider.dart';
import 'package:geolocator/geolocator.dart';
import 'package:get/get.dart';
import 'package:latlong2/latlong.dart';
import 'package:provider/provider.dart';

class VisitFeeDetailScreen extends StatefulWidget {
  const VisitFeeDetailScreen({super.key});

  @override
  State<VisitFeeDetailScreen> createState() => _VisitFeeDetailScreenState();
}

class _VisitFeeDetailScreenState extends State<VisitFeeDetailScreen> {
  //late Future<Position> location_Future;
  MapController _mapController = MapController();
  final mapStateController = Get.put(MapStateController());

  List<PlatformFile> files1 = [];
  List<PlatformFile> files2 = [];
  List<PlatformFile> files3 = [];

  List<String> fileName = [];

  final GlobalKey<FormState> _formKey = GlobalKey<FormState>();
  Position? _currentPosition;
  double lat = 0.0;
  double long = 0.0;

  TextEditingController remask_Controller = TextEditingController();
  @override
  void initState() {
    super.initState();
    getLocation();
  }

  @override
  Widget build(BuildContext context) {
    
    final userProvider = Provider.of<UserProvider>(context, listen: true);
    return Scaffold(
      appBar: appBar(username: userProvider.username),
      drawer: const DrawerComp(),
      body: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(
                width: 10.0,
              ),
              const Text(
                'ก่อนบันทึกตรวจสอบ Location ทุกครั้ง / รูปภาพอย่างน้อย 1 รูป',
                style: TextStyle(color: Colors.red),
              ),
              const Divider(),
              Row(
                children: [
                  const SizedBox(
                    width: 10.0,
                  ),
                  const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Remasks *'),
                        Text('หมายเหตุที่ลงพื้นที่'),
                      ]),
                  const SizedBox(width: 10.0),
                  Expanded(
                    child: TextFormField(
                      controller: remask_Controller,
                      keyboardType: TextInputType.multiline,
                      minLines: 4,
                      maxLines: null,
                      //expands: true,
                      decoration: const InputDecoration(
                        hintText: "Requied",
                        hintStyle: TextStyle(
                            color: Colors.grey,
                            fontWeight: FontWeight.w100,
                            fontSize: 14.0),
                        fillColor: Colors.cyan,
                      ),
                      // validator: (value) {
                      //   if (value == null || value.isEmpty) {
                      //     return 'กรุณากรอกหมายเหตุที่ลงพื้นที่';
                      //   }
                      //   return null;
                      // },
                    ),
                  ),
                ],
              ),
              const Divider(),
              Row(
                children: [
                  const SizedBox(
                    width: 10.0,
                  ),
                  const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Img Upload *'),
                      Text('อัปโหลดรูปภาพ'),
                    ],
                  ),
                  const SizedBox(
                    width: 30.0,
                  ),
                  const Text('Requied', style: TextStyle(color: Colors.grey)),
                  const SizedBox(
                    width: 10.0,
                  ),
                  IconButton(
                      onPressed: () {
                        if (files1.isEmpty) {
                          uploadFileFn();
                        } else if (files2.isEmpty) {
                          uploadFileFn();
                        } else if (files3.isEmpty) {
                          uploadFileFn();
                        }
                      },
                      icon: const Icon(
                        Icons.cloud_upload,
                        color: Colors.blue,
                        size: 40.0,
                      ))
                ],
              ),
              Row(
                children: [
                  files1.isEmpty
                      ? CreatePreviewImage()
                      : CreateRealImage(files1.single.path ?? '', 1),
                      //: CreateRealImage(mapStateController.fileName1.value ?? '', 1),
                  files2.isEmpty
                      ? CreatePreviewImage()
                      : CreateRealImage(files2.single.path ?? '', 2),
                      //: CreateRealImage(mapStateController.fileName2.value ?? '', 1),
                  files3.isEmpty
                      ? CreatePreviewImage()
                      : CreateRealImage(files3.single.path ?? '', 3)
                      //: CreateRealImage(mapStateController.fileName3.value ?? '', 1),
                ],
              ),
              Divider(),
              Row(
                children: [
                  Text(
                      'Current Location : ${mapStateController.latitude.value.toString()},${mapStateController.longitude.value.toString()}'),
                ],
              ),
              const Divider(),
              SizedBox(
                height: 300,
                child: FlutterMap(
                  mapController: _mapController,
                  options:  MapOptions(
                    //initialCenter: LatLng(13.726562, 100.539859),
                    initialCenter: LatLng(mapStateController.latitude.value, mapStateController.longitude.value),
                    initialZoom: 19,
                    minZoom: 0,
                    maxZoom: 19,
                  ),
                  children: [
                    TileLayer(
                      urlTemplate:
                          'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                      // userAgentPackageName:
                      // 'com.example.app',
                      maxZoom: 19,
                    ),
                    //CurrentLocationLayer() ,
                     MarkerLayer(markers: [
                      Marker(
                        //point: LatLng(13.726562, 100.539859),
                        point: LatLng(mapStateController.latitude.value, mapStateController.longitude.value),
                        child: const Icon(
                          Icons.location_on,
                          size: 40.0,
                          color: Colors.blue,
                        ),
                      )
                    ]),
                    Align(
                      alignment: Alignment.bottomRight,
                      child: Padding(
                        padding: const EdgeInsets.all(20.0),
                        child: FloatingActionButton(
                          onPressed: () {
                            debugPrint('OK');
                            _mapController.move(
                               // LatLng(13.9140361, 99.7461436), 10);

                                //LatLng(lat, long),10);
                                LatLng(mapStateController.latitude.value, mapStateController.longitude.value),19);
                          },
                          child: const Icon(Icons.gps_fixed),
                        ),
                      ),
                    )
                  ],
                ),
              ),
              const SizedBox(
                height: 10.0,
              ),
              Container(
                color: Colors.blue,
                width: double.infinity,
                child: TextButton(
                    onPressed: () {
                      debugPrint('click save');
                      saveData();
                    },
                    child: const Text(
                      'Save',
                      style: TextStyle(color: Colors.white),
                    )),
              )
            ],
          ),
        ),
      ),
    );
  }

  Padding CreateRealImage(String path, int index) {
    return Padding(
      padding: const EdgeInsets.all(8.0),
      child: Stack(alignment: Alignment.topRight, children: [
        Image.file(
          File(path),
          cacheWidth: 100,
          cacheHeight: 100,
        ),
        IconButton(
            onPressed: () {
              debugPrint('on delete index : $index');
              if (index == 1) {
                files1.clear();
                //fileName.remove(files1.first.name);

                //mapStateController.resetFileName1();
              } else if (index == 2) {
                files2.clear();
                //fileName.remove(files2.first.name);
                //mapStateController.resetFileName2();
              } else if (index == 3) {
                files3.clear();
                //fileName.remove(files3.first.name);
                //mapStateController.resetFileName3();
              }

              setState(() {
                
              });

            },
            icon: const Icon(
              Icons.delete,
              color: Colors.red,
            ))
      ]),
    );
  }

  Padding CreatePreviewImage() {
    return Padding(
      padding: const EdgeInsets.all(8.0),
      child: GestureDetector(
        onTap: () {
          uploadFileFn();
        },
        child: const Image(
          image: AssetImage('assets/img/landscape.png'),
          width: 40.0,
          height: 40.0,
        ),
      ),
    );
  }

  void getLocation() async {
    _currentPosition = await Geolocator.getCurrentPosition();
    mapStateController.setValue(_currentPosition!.latitude, _currentPosition!.longitude);
  }

  void uploadFileFn() async {
    FilePickerResult? result = await FilePicker.platform
        .pickFiles(allowMultiple: false, type: FileType.image);
    
    if (result != null) {
      //File file = File(result.files.single.path!);
      
      // debugPrint(file.path);
      // debugPrint('result name : ${result.files.single.name}');
      // debugPrint('identifier name : ${result.files.single.identifier}');
      // debugPrint('xFile name : ${result.files.single.xFile.name}');
      // debugPrint('file Size : ${result.files.single.size.toString()}');
      // debugPrint('file name : ${fileName.toString()}');

      // if (fileName.contains(result.files.single.name)) {
      //   debugPrint('Duplicate file');
      // }

      if (files1.isEmpty) {
        files1.add(result.files.single);
        fileName.add(result.files.single.name);
        //mapStateController.setFileName1(files1.single.path ?? '' );
      } else if (files2.isEmpty) {
        files2.add(result.files.single);
        fileName.add(result.files.single.name);
        //mapStateController.setFileName2(files2.single.path ?? '' );
      } else if (files3.isEmpty) {
        files3.add(result.files.single);
        fileName.add(result.files.single.name);
        //mapStateController.setFileName3(files3.single.path ?? '' );
      }
       setState(() {});
      
    } else {
      // User canceled the picker
    }
  }

  void saveData() async {
    final controller = Get.put(Contractcontroller());
    String enteredText = remask_Controller.text;
    if (enteredText.isEmpty) {
      openDialogScal(context, 'Warning', 'กรุณากรอกหมายเหตุที่ลงพื้นที่');
      return;
    }
    if (enteredText.length > 1000) {
      openDialogScal(context, 'Warning', 'กรุณากรอกหมายเหตุที่ลงพื้นที่ไม่เกิน 1000 ตัวอักษร');
      return;
    }

    if (files1.isEmpty && files2.isEmpty && files3.isEmpty) {
      openDialogScal(context, 'Warning', 'กรุณาอัปโหลดรูปภาพ');
      return;
    }

    // if(files1.length == 0) {
    //     ScaffoldMessenger.of(context).showSnackBar(
    //      const SnackBar(content: Text('รูปภาพมีขนาด 0 byte กรุณาอัปโหลดรูปภาพใหม่')),
    //   );
    //   return ;
    // }

    //  if(files2.length == 0) {
    //     ScaffoldMessenger.of(context).showSnackBar(
    //      const SnackBar(content: Text('รูปภาพมีขนาด 0 byte กรุณาอัปโหลดรูปภาพใหม่')),
    //   );
    //   return ;
    // }

    //  if(files3.length == 0) {
    //     ScaffoldMessenger.of(context).showSnackBar(
    //      const SnackBar(content: Text('รูปภาพมีขนาด 0 byte กรุณาอัปโหลดรูปภาพใหม่')),
    //   );
    //   return ;
    // }

    String latlong =
        '${_currentPosition?.latitude},${_currentPosition?.longitude}';
    String contract_no = controller.contract_no.value;

    //debugPrint('Before Go');
    //debugPrint('files1 first path : ${files1.first.path}');
    Uploadfilemodel? fileModel1;
    if (files1.isEmpty) {
      fileModel1 = null;
    } else {
      Uint8List tmp1 = await File(files1.first.path ?? '').readAsBytes();
      //debugPrint('files1 first readAsBytes : ${tmp1.toString()}');
      fileModel1 = Uploadfilemodel(tmp1, files1.first.name);
      debugPrint('model : ${fileModel1.fileName}');
    }

    Uploadfilemodel? fileModel2;
    if (files2.isEmpty) {
      fileModel2 = null;
    } else {
      Uint8List tmp2 = await File(files2.first.path ?? '').readAsBytes();
      //debugPrint('files1 first readAsBytes : ${tmp1.toString()}');
      fileModel2 = Uploadfilemodel(tmp2, files2.first.name);
      //debugPrint('model : ${fileModel2.fileName}');
    }

    Uploadfilemodel? fileModel3;
    if (files3.isEmpty) {
      fileModel3 = null;
    } else {
      Uint8List tmp3 = await File(files3.first.path ?? '').readAsBytes();
      //debugPrint('files1 first readAsBytes : ${tmp1.toString()}');
      fileModel3 = Uploadfilemodel(tmp3, files3.first.name);
      debugPrint('model : ${fileModel3.fileName}');
    }

    await saveVisitFeeService(context, contract_no, enteredText, latlong,
            fileModel1, fileModel2, fileModel3)
        .then((response) {
      EasyLoading.dismiss();
    }).catchError((error) {
      alertDialog(context, error.toString());
    });
  }
}
