import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService, Product } from '../../services/product.service';
import { FavoriteService } from '../../services/favorite.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="detail-page">
      <div class="container">
        <a routerLink="/products" class="back-link"><i class="bi bi-arrow-left"></i> Back to products</a>

        @if (loading()) {
          <div class="loading-state"><div class="spinner-glow"></div><p>Loading product...</p></div>
        } @else if (!product()) {
          <div class="empty-state card-glass">
            <h3>Product not found</h3>
            <a routerLink="/products" class="btn-primary-glow mt-3">Browse Products</a>
          </div>
        } @else {
          <div class="detail-grid">
            <div class="image-card card-glass">
              <img [src]="product()!.image_url || placeholder(product()!.name)" [alt]="product()!.name" />
              <div class="image-badges">
                @if (product()!.am_routine) { <span class="routine-badge am">☀️ AM</span> }
                @if (product()!.pm_routine) { <span class="routine-badge pm">🌙 PM</span> }
              </div>
            </div>

            <div class="info-col">
              <span class="badge-category">{{ product()!.category?.name || 'Skincare' }}</span>
              <h1 class="product-title">{{ product()!.name }}</h1>
              <p class="product-brand">by {{ product()!.brand }}</p>

              <div class="rating-row">
                <span class="stars"><i class="bi bi-star-fill"></i> {{ product()!.rating | number:'1.1-1' }}</span>
                <span class="reviews">{{ product()!.reviews_count || 0 }} reviews</span>
                @if (product()!.step_order) {
                  <span class="step-pill">Step {{ product()!.step_order }} in routine</span>
                }
              </div>

              <div class="price-row">
                <span class="price">PKR {{ product()!.price | number:'1.0-0' }}</span>
              </div>

              <p class="description">{{ product()!.description }}</p>

              @if (product()!.ingredients_summary) {
                <div class="info-block">
                  <h4>Key Ingredients</h4>
                  <p>{{ product()!.ingredients_summary }}</p>
                </div>
              }

              @if (product()!.skin_types?.length) {
                <div class="info-block">
                  <h4>Best For Skin Types</h4>
                  <div class="tag-row">
                    @for (t of product()!.skin_types; track t) {
                      <span class="tag skin-tag">{{ t | titlecase }}</span>
                    }
                  </div>
                </div>
              }

              @if (product()!.concerns?.length) {
                <div class="info-block">
                  <h4>Targets</h4>
                  <div class="tag-row">
                    @for (c of product()!.concerns; track c) {
                      <span class="tag">{{ c | titlecase }}</span>
                    }
                  </div>
                </div>
              }

              <div class="action-row">
                <button class="btn-primary-glow" (click)="toggleFavorite()">
                  <i class="bi" [class.bi-heart-fill]="isFavorite()" [class.bi-heart]="!isFavorite()"></i>
                  {{ isFavorite() ? 'Saved to Favorites' : 'Save to Favorites' }}
                </button>
                <a routerLink="/quiz" class="btn-outline-rose"><i class="bi bi-magic"></i> Find My Routine</a>
              </div>

              @if (!authService.isAuthenticated()) {
                <p class="login-hint"><a routerLink="/login">Sign in</a> to save favorites and build your routine.</p>
              }
            </div>
          </div>

          @if (related().length) {
            <section class="related-section">
              <h2 class="section-heading">You may also <span class="heading-gradient">love</span></h2>
              <div class="related-grid">
                @for (p of related(); track p.id) {
                  <a [routerLink]="['/products', p.id]" class="related-card card-glass">
                    <img [src]="p.image_url || placeholder(p.name)" [alt]="p.name" />
                    <div class="related-body">
                      <h5>{{ p.name }}</h5>
                      <span>{{ p.brand }}</span>
                      <strong>PKR {{ p.price | number:'1.0-0' }}</strong>
                    </div>
                  </a>
                }
              </div>
            </section>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .detail-page { padding: 2.5rem 0 5rem; background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%); min-height: 100vh; }
    .container { max-width: 1180px; margin: 0 auto; padding: 0 2rem; }
    .back-link { display: inline-flex; align-items: center; gap: 0.4rem; color: #8b2252; font-weight: 600; font-size: 0.9rem; margin-bottom: 1.75rem; }
    .loading-state { text-align: center; padding: 5rem 0; color: #6c5a66; display: flex; flex-direction: column; gap: 1rem; align-items: center; }
    .empty-state { max-width: 440px; margin: 3rem auto; padding: 3rem 2rem; text-align: center; }
    .mt-3 { margin-top: 1rem; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 3rem; align-items: start; }
    .image-card { padding: 1rem; position: relative; }
    .image-card img { width: 100%; border-radius: 14px; object-fit: cover; display: block; }
    .image-badges { position: absolute; top: 1.5rem; left: 1.5rem; display: flex; gap: 0.5rem; }
    .routine-badge { padding: 0.3rem 0.7rem; border-radius: 50px; font-size: 0.75rem; font-weight: 700; }
    .routine-badge.am { background: #fff6d9; color: #8a6a00; }
    .routine-badge.pm { background: #e7e9ff; color: #2b2f8a; }
    .product-title { font-size: clamp(1.8rem, 3vw, 2.5rem); font-weight: 700; margin: 0.6rem 0 0.25rem; }
    .product-brand { color: #6c5a66; font-size: 0.95rem; margin-bottom: 1rem; }
    .rating-row { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .stars { display: inline-flex; align-items: center; gap: 0.3rem; font-weight: 700; color: #1a1a2e; }
    .stars i { color: #d4af37; }
    .reviews { color: #9b8a95; font-size: 0.86rem; }
    .step-pill { background: rgba(201,123,158,0.12); color: #8b2252; padding: 0.25rem 0.7rem; border-radius: 50px; font-size: 0.78rem; font-weight: 600; }
    .price-row { margin-bottom: 1.25rem; }
    .price { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2rem; font-weight: 700; color: #8b2252; }
    .description { color: #5a4a56; line-height: 1.75; margin-bottom: 1.5rem; }
    .info-block { margin-bottom: 1.25rem; }
    .info-block h4 { font-size: 0.98rem; font-weight: 700; margin-bottom: 0.5rem; color: #1a1a2e; }
    .info-block p { color: #6c5a66; font-size: 0.9rem; line-height: 1.6; }
    .tag-row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .tag { background: rgba(201,123,158,0.1); color: #8b2252; padding: 0.3rem 0.75rem; border-radius: 50px; font-size: 0.78rem; font-weight: 600; }
    .skin-tag { text-transform: capitalize; }
    .action-row { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1.75rem; }
    .login-hint { margin-top: 1rem; font-size: 0.85rem; color: #9b8a95; }
    .login-hint a { font-weight: 600; }
    .related-section { margin-top: 4rem; }
    .related-section .section-heading { margin-bottom: 1.5rem; }
    .related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; }
    .related-card { text-decoration: none; overflow: hidden; }
    .related-card img { width: 100%; height: 160px; object-fit: cover; }
    .related-body { padding: 1rem; }
    .related-body h5 { font-size: 0.95rem; color: #1a1a2e; margin-bottom: 0.25rem; }
    .related-body span { display: block; font-size: 0.8rem; color: #6c5a66; margin-bottom: 0.5rem; }
    .related-body strong { color: #8b2252; font-size: 0.9rem; }
    @media (max-width: 900px) {
      .detail-grid { grid-template-columns: 1fr; gap: 2rem; }
      .related-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  private productService = inject(ProductService);
  private favoriteService = inject(FavoriteService);
  authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  product = signal<Product | null>(null);
  related = signal<Product[]>([]);
  loading = signal(true);
  favoriteIds = signal<number[]>([]);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProduct(id);

    if (this.authService.isAuthenticated()) {
      this.favoriteService.getFavorites().subscribe({
        next: (favs) => this.favoriteIds.set(favs.map((f) => f.id)),
        error: () => {},
      });
    }
  }

  loadProduct(id: number) {
    this.loading.set(true);
    this.productService.getProduct(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.loading.set(false);
        const skinType = product.skin_types?.[0] || 'normal';
        this.productService.getRecommended(skinType).subscribe({
          next: (items) => this.related.set(items.filter((p) => p.id !== product.id).slice(0, 4)),
          error: () => {},
        });
      },
      error: () => {
        this.product.set(null);
        this.loading.set(false);
      },
    });
  }

  isFavorite(): boolean {
    const p = this.product();
    return p ? this.favoriteIds().includes(p.id) : false;
  }

  toggleFavorite() {
    const p = this.product();
    if (!p) return;
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.favoriteService.toggleFavorite(p.id).subscribe({
      next: (res) => {
        this.favoriteIds.update((ids) =>
          res.favorited ? [...ids, p.id] : ids.filter((id) => id !== p.id)
        );
      },
    });
  }

  placeholder(name: string): string {
    return `https://placehold.co/600x600/f8e8f0/8b2252?text=${encodeURIComponent(name.substring(0, 16))}`;
  }
}
