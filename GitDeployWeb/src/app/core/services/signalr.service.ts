import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SignalrService {

  private hubConnection!: signalR.HubConnection;

  startConnection(jobId: string) {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(environment.signalR_Endpoint)
      .build();

    this.hubConnection.start().then(() => {
      console.log('SignalR Connected' ,jobId);

      // 👉 join group
      this.hubConnection.invoke('JoinJob', jobId);
    });
  }

  onReceiveLog(callback: (data: any) => void) {
    this.hubConnection.on('ReceiveLog', callback);
  }
}