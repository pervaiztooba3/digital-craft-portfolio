import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product } from './product.service';

export interface FavoriteToggleResponse {
  favorited: boolean;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getFavorites(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/favorites`);
  }

  toggleFavorite(productId: number): Observable<FavoriteToggleResponse> {
    return this.http.post<FavoriteToggleResponse>(
      `${this.base}/favorites/${productId}`,
      {}
    );
  }
}
