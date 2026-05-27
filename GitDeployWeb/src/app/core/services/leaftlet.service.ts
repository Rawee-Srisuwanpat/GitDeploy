import { Injectable } from '@angular/core';
import { Observable, Subscriber, catchError, map, of, tap,  distinctUntilChanged, BehaviorSubject   } from 'rxjs';
import { ApiService } from './api.service';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';

// **NEW: Add interface for location data**
export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  source: 'cache' | 'fresh';
}

@Injectable({
    providedIn: 'root'
})
export class LeaftletService {

    // **NEW: Add private properties for hybrid functionality**
    private locationSubject = new BehaviorSubject<LocationData | null>(null);
    private watchId: number | null = null;
    private currentLocation: any = null; // เพิ่มตัวแปรเก็บพิกัดล่าสุด

    constructor(private http: HttpClient 
      ,private apiservice: ApiService) {}

    getCurrentPosition(): any {
        return new Observable((observer: Subscriber<any>) => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position: any) => {
              observer.next({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              });
              observer.complete();
            });
          } else {
            observer.error();
          }
        });
      }
      
    watchPosition(): Observable<{ latitude: number; longitude: number; accuracy: number }> {
      //return new Observable((observer: Subscriber<any>) => {
      return new Observable<{ latitude: number; longitude: number; accuracy: number }>((observer: Subscriber<any>) => {
        if (!navigator.geolocation) {
          observer.error('Geolocation is not supported by this browser.');
          return;
        }

        const watchId = navigator.geolocation.watchPosition(
          (position: GeolocationPosition) => {
            observer.next({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            });
          },
          (error: GeolocationPositionError) => {
              switch (error.code) {
                case error.PERMISSION_DENIED:
                  observer.error('ผู้ใช้ไม่อนุญาตให้เข้าถึงตำแหน่ง');
                  break;
                case error.POSITION_UNAVAILABLE:
                  observer.error('ไม่สามารถระบุตำแหน่งได้');
                  break;
                case error.TIMEOUT:
                  observer.error('หมดเวลาในการขอตำแหน่ง');
                  break;
                default:
                  observer.error('เกิดข้อผิดพลาดในการหาตำแหน่ง');
                  observer.error(error);
              }
          },
          {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 3000
          }
        );

        // Cleanup function (เมื่อ unsubscribe จะหยุด watch)
        return () => navigator.geolocation.clearWatch(watchId);
      }).pipe(
        distinctUntilChanged((prev, curr) =>
        prev.latitude === curr.latitude && prev.longitude === curr.longitude
    )
  );
    }

    // **NEW: Simple hybrid location for single request**
    getHybridLocation(): Promise<LocationData> {
        return this.getSingleHybridLocation();
    }

    // **NEW: Get single location with hybrid approach - shows quick location first, then accurate location**
    getSingleHybridLocation(): Promise<LocationData> {
        return new Promise((resolve, reject) => {
            let resolved = false;
            let quickLocationReceived = false;
            let quickLocationData: LocationData | null = null;

            // Timeout after 20 seconds
            const timeout = setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    if (quickLocationData) {
                        resolve(quickLocationData);
                    } else {
                        reject(new Error('Location timeout'));
                    }
                }
                this.stopWatching();
            }, 20000);

            // Quick location first (may be cached)
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    quickLocationData = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: position.timestamp,
                        source: 'cache'
                    };
                    quickLocationReceived = true;

                    // If accuracy is good enough (≤ 50m), resolve immediately
                    if (position.coords.accuracy <= 50 && (Date.now() - position.timestamp <= 60_000)) {
                        if (!resolved) {
                            resolved = true;
                            clearTimeout(timeout);
                            this.stopWatching();
                            resolve(quickLocationData);
                        }
                    }
                },
                () => {
                    quickLocationReceived = true;
                },
                {
                    enableHighAccuracy: false,
                    timeout: 5000,
                    maximumAge: 60000 // Accept 1-minute old cache
                }
            );

            // Start watching for better accuracy
            this.watchId = navigator.geolocation.watchPosition(
                (position) => {
                    const freshLocation: LocationData = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: position.timestamp,
                        source: 'fresh'
                    };

                    // Resolve with fresh location if it's better accuracy or after quick location received
                    if (!resolved && (
                        position.coords.accuracy <= 50 || // Good accuracy
                        (quickLocationReceived && position.coords.accuracy < (quickLocationData?.accuracy || Infinity))
                    )) {
                        resolved = true;
                        clearTimeout(timeout);
                        this.stopWatching();
                        resolve(freshLocation);
                    }
                },
                (error) => {
                    this.stopWatching();
                    navigator.geolocation.clearWatch(this.watchId!);
                    this.watchId = null;

                    if (!resolved && quickLocationReceived && quickLocationData) {
                        resolved = true;
                        clearTimeout(timeout);
                        resolve(quickLocationData);
                    } else if (!resolved && !quickLocationReceived) {
                        resolved = true;
                        clearTimeout(timeout);
                        reject(error);
                    }
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0 // Always get fresh location
                }
            );
        });
    }

    // **NEW: Stop watching location**
    stopWatching(): void {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
    }

      getLocationByApi() {
        //return this.http.get<any>('http://localhost:4200/collections?user_id=sangchai.ch&latlong=13.791793196348438, 100.63976315568759&loginid=349749B5-7C5C-4788-810F-3301CD48E646')
        const headers = new HttpHeaders({'responseType':'text'});
        return this.http.get<any>('/', {  headers  : headers } )
        //return this.http.get<any>('/#homeWebview', {  headers  : headers } )
        .pipe(
                tap(res => {
                    console.log(res)
                }),
                catchError( error => {
                    console.error(error);
                    return of(error)
                })
        )

      }

      getLocationTracking(param) {
        // let httpParam = new HttpParams();
        // Object.keys(param).forEach(key => {
        //   console.log(key)
      //   console.log(param)
        //   httpParam = httpParam.set(key, param)
        // })
        return this.apiservice.post(`/AccountDetail/getLocationTracking`, param).pipe(
            map((data: any) => {
                return data;
            })
        );
      }


      addLocationTracking(param) {
        console.log('do : ' , param)
        let httpParam = new HttpParams();
        Object.keys(param).forEach(key => {
          httpParam = httpParam.set(key, param[key])
        })

        console.log('do : ' , httpParam)
        return this.apiservice.get(`/AccountDetail/AddLocationTracking`,httpParam)
        .pipe(
          map((data: any) => {
            return data;
        })
        );
    }

    
    clearCache() {
        this.currentLocation = null;
    }
}
