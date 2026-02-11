import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppStateService } from './shared/services/app-state.service';
import { LoaderService } from './shared/services/loader.service';
import { CommonModule } from '@angular/common';
import { SessionService } from '../app/shared/services/session.service';
import { fromEvent } from 'rxjs';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'secusense';
  constructor(
    private appState: AppStateService,
    public loaderService: LoaderService, // public sessionService: SessionService
  ) {
    this.appState.updateState({
      menuColor: 'dark',
      headerColor: 'color',
    });
  }
  isOffline = false;
  ngOnInit(): void {
    window.addEventListener('offline', () => {
      this.loaderService.hide();
      this.isOffline = true;
      // console.log("You are offline.");
    });

    window.addEventListener('online', () => {
      this.isOffline = false;
      // console.log("You are online.");
    });
  }
}
