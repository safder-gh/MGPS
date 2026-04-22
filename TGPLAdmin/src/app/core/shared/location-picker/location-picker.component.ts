import {
  Component,
  AfterViewInit,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { MapCommandService } from './MapCommandService';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/leaflet/marker-icon-2x.png',
  iconUrl: 'assets/leaflet/marker-icon.png',
  shadowUrl: 'assets/leaflet/marker-shadow.png',
});
@Component({
  selector: 'app-location-picker',
  templateUrl: './location-picker.component.html',
  imports: [CommonModule],
})
export class LocationPickerComponent implements AfterViewInit {
  constructor(
    private mapCmd: MapCommandService,
    private toastr: ToastrService
  ) {}
  private sub!: Subscription;
  @Output() locationSelected = new EventEmitter<any>();
  @ViewChild('search')
  searchInput!: ElementRef<HTMLInputElement>;
  map!: L.Map;
  marker!: L.Marker;
  isGettingLocation: boolean = false;

  ngAfterViewInit(): void {
    this.initMap();
  }
  // onShown() {
  //   setTimeout(() => {
  //     this.map.invalidateSize();
  //   }, 0);
  // }
  initMap() {
    this.map = L.map('map').setView([31.5204, 74.3587], 13);
    this.sub = this.mapCmd.onInvalidate().subscribe(() => {
      this.openMap();
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(this.map);

    this.marker = L.marker([31.5204, 74.3587], { draggable: true }).addTo(
      this.map,
    );
    this.marker.on('dragend', () => {
      const { lat, lng } = this.marker.getLatLng();
      this.marker.setLatLng([lat, lng]);
      this.reverseGeocode();
    });

    // 🔥 Map click → move marker → emit
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      this.marker.setLatLng([lat, lng]);
      this.reverseGeocode();
    });
    // 🔥 FIX
    setTimeout(() => {
      this.map.invalidateSize();
    }, 0);
  }

  async searchLocation(query: string) {
    if (!query) return;

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`;

    const res = await fetch(url, {
      headers: { 'User-Agent': 'YourAppName' },
    });

    const data = await res.json();
    if (!data.length) return;

    const lat = +data[0].lat;
    const lng = +data[0].lon;

    this.moveMarker(lat, lng, data[0].display_name);
  }

  async reverseGeocode() {
    const pos = this.marker.getLatLng();

    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}`;

    const res = await fetch(url, {
      headers: { 'User-Agent': 'YourAppName' },
    });

    const data = await res.json();
    this.emitLocation(pos.lat, pos.lng, data.display_name);
  }

  moveMarker(lat: number, lng: number, address?: string) {
    this.marker.setLatLng([lat, lng]);
    this.map.setView([lat, lng], 15);

    if (address) {
      this.emitLocation(lat, lng, address);
    } else {
      this.reverseGeocode();
    }
  }

  emitLocation(lat: number, lng: number, address: string) {
    this.locationSelected.emit({ lat, lng, address });
  }
  setLocation(lat: number, lng: number, address?: string) {
    if (lat && lng) {
      this.marker.setLatLng([lat, lng]);
      this.map.setView([lat, lng], 15);

      if (this.searchInput && address) {
        this.searchInput.nativeElement.value = address;
      }
    }
  }
  public openMap() {
    if (!this.map) {
      this.initMap();
    } else {
      setTimeout(() => {
        this.map.invalidateSize();
      }, 0);
    }
  }

  useCurrentLocation(): void {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      this.toastr.error(
        'Geolocation is not supported by your browser. Please use a modern browser.',
        'Error'
      );
      return;
    }

    // Set loading state
    this.isGettingLocation = true;

    // Request current position
    navigator.geolocation.getCurrentPosition(
      // Success callback
      (position: GeolocationPosition) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Move marker to current location
        this.moveMarker(lat, lng);

        // Reset loading state
        this.isGettingLocation = false;

        // Show success message
        this.toastr.success('Location found and set on map', 'Success');
      },
      // Error callback
      (error: GeolocationPositionError) => {
        this.isGettingLocation = false;

        let errorMessage = 'Unable to get your location. ';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage +=
              'Location permission was denied. Please enable location access in your browser settings.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out. Please try again.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
            break;
        }

        this.toastr.error(errorMessage, 'Location Error');
      },
      // Options
      {
        enableHighAccuracy: true, // Use GPS if available
        timeout: 10000, // 10 second timeout
        maximumAge: 0, // Don't use cached position
      }
    );
  }
}
