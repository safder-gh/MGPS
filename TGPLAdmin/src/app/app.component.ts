import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { ToastrService } from 'ngx-toastr';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  constructor(
    private updates: SwUpdate,
    private toastr: ToastrService,
  ) {}
  ngOnInit(): void {
    if (this.updates.isEnabled) {
      this.updates.versionUpdates
        .pipe(
          filter(
            (evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY',
          ),
        )
        .subscribe(() => {
          this.showUpdateToast();
        });
    }
  }
  showUpdateToast() {
    const toast = this.toastr.info(
      'Click to reload',
      'New version available 🚀',
      {
        timeOut: 0, // 🔥 stays until user clicks
        extendedTimeOut: 0,
        closeButton: true,
        tapToDismiss: false,
      },
    );

    toast.onTap.subscribe(() => {
      location.reload();
    });
  }
  title = 'TGPL-Admin';
}
