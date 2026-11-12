import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Product {
  id: number;
  name: string;
  brand: string;
  description: string;
  price: number;
  image_url?: string;
  rating: number;
  reviews_count?: number;
  skin_types: string[];
  concerns: string[];
  category_id: number;
  category?: { id: number; name: string; slug: string; icon?: string };
  ingredients_summary?: string;
  am_routine?: boolean;
  pm_routine?: boolean;
  step_order?: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  products_count?: number;
}

export interface ProductsResponse {
  data: Product[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export interface ProductFilters {
  search?: string;
  category_id?: number | string;
  skin_type?: string;
  concern?: string;
  page?: number;
  per_page?: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getProducts(params: ProductFilters = {}): Observable<ProductsResponse> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach((k) => {
      const value = (params as Record<string, unknown>)[k];
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(k, String(value));
      }
    });
    return this.http.get<ProductsResponse>(`${this.base}/products`, { params: httpParams });
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/categories`);
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/products/${id}`);
  }

  getFeatured(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/products/featured`);
  }

  getRecommended(skinType: string = 'normal'): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/products/recommended`, {
      params: new HttpParams().set('skin_type', skinType),
    });
  }
}
