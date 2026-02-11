import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GoogleMapLoaderService {
  // test
  // test2
  private loaded = false;
  constructor() {}
  load(apiKey: string): Promise<void> {
    if (this.loaded) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap&libraries=places&v=weekly&loading=async`;
      script.async = true;
      script.defer = true;

      (window as any).initMap = () => {
        this.loaded = true;
        resolve();
      };

      script.onerror = (error) => reject(error);

      document.head.appendChild(script);
    });
  }
}
