import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  image_url?: string;
  author?: string;
  category?: string;
  published_at?: string;
  read_time?: number;
  tags?: string[];
  created_at?: string;
}

@Injectable({ providedIn: 'root' })
export class ArticleService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getArticles(category?: string): Observable<Article[]> {
    let params = new HttpParams();
    if (category) {
      params = params.set('category', category);
    }
    return this.http.get<Article[]>(`${this.base}/articles`, { params });
  }

  getArticle(slug: string): Observable<Article> {
    return this.http.get<Article>(`${this.base}/articles/${slug}`);
  }
}
