import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FavoriteService } from '../../services/favorite.service';
import { Product } from '../../services/product.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <section class="page-hero">
      <div class="hero-shapes"><div class="hs hs1"></div><div class="hs hs2"></div></div>
      <div class="container">
        <span class="page-badge">✦ Saved For You</span>
        <h1 class="page-title">My <span class="heading-gradient">Favorites</span></h1>
        <p class="page-sub">Your hand-picked skincare lineup — ready whenever you are.</p>
      </div>
    </section>

    <div class="container favorites-body">
      @if (loading()) {
        <div class="loading-state card-glass">
          <div class="spinner-glow"></div>
          <p>Loading your favorites...</p>
        </div>
      } @else if (favorites().length === 0) {
        <div class="empty-state card-glass">
          <div class="empty-icon">💗</div>
          <h3>No favorites yet</h3>
          <p>Tap the heart on any product to save it here for later.</p>
          <a routerLink="/products" class="btn-primary-glow">
            <i class="bi bi-bag"></i> Browse Products
          </a>
        </div>
      } @else {
        <div class="fav-topbar">
          <span class="fav-count">{{ favorites().length }} saved product(s)</span>
          <a routerLink="/products" class="btn-outline-rose small-btn">
            <i class="bi bi-plus-lg"></i> Add More
          </a>
        </div>

        <div class="fav-grid">
          @for (product of favorites(); track product.id) {
            <div class="fav-card card-glass fade-in-up">
              <div class="fav-img-wrap">
                <button
                  class="remove-btn"
                  (click)="remove(product)"
                  [disabled]="removing() === product.id"
                  title="Remove from favorites"
                >
                  <i class="bi bi-heart-fill"></i>
                </button>
                <a [routerLink]="['/products', product.id]">
                  <img
                    [src]="product.image_url || placeholder(product.name)"
                    [alt]="product.name"
                    loading="lazy"
                  />
                </a>
              </div>
              <div class="fav-body">
                <span class="badge-category">{{ product.category?.name || 'Skincare' }}</span>
                <h5 class="fav-name">{{ product.name }}</h5>
                <p class="fav-brand">{{ product.brand }}</p>
                <div class="fav-footer">
                  <div class="fav-rating">
                    <i class="bi bi-star-fill"></i>
                    <span>{{ product.rating | number:'1.1-1' }}</span>
                    <small>({{ product.reviews_count || 0 }})</small>
                  </div>
                  <span class="fav-price">PKR {{ product.price | number:'1.0-0' }}</span>
                </div>
                <a [routerLink]="['/products', product.id]" class="btn-primary-glow fav-cta">
                  View Details
                </a>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-hero {
      position: relative; padding: 6rem 0 2.5rem;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
      overflow: hidden; text-align: center;
    }
    .hero-shapes { position: absolute; inset: 0; pointer-events: none; }
    .hs { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.45; }
    .hs1 { width: 420px; height: 420px; background: radial-gradient(circle, rgba(248,200,212,0.55), transparent 70%); top: -120px; right: 8%; }
    .hs2 { width: 300px; height: 300px; background: radial-gradient(circle, rgba(201,123,158,0.3), transparent 70%); bottom: -80px; left: 5%; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 2rem; position: relative; z-index: 1; }
    .page-badge {
      display: inline-block; background: rgba(201,123,158,0.12); color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3); padding: 0.35rem 0.9rem;
      border-radius: 50px; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.9rem;
    }
    .page-title { font-size: clamp(1.9rem, 4vw, 2.8rem); font-weight: 700; margin-bottom: 0.5rem; }
    .page-sub { color: #6c5a66; font-size: 1rem; }

    .favorites-body { padding: 2.5rem 2rem 5rem; }
    .loading-state { text-align: center; padding: 4rem 2rem; color: #6c5a66; display: flex; flex-direction: column; gap: 1rem; align-items: center; }
    .empty-state { max-width: 460px; margin: 2rem auto; padding: 3rem 2rem; text-align: center; }
    .empty-icon { font-size: 3rem; margin-bottom: 1rem; }
    .empty-state h3 { margin-bottom: 0.5rem; color: #1a1a2e; }
    .empty-state p { color: #6c5a66; margin-bottom: 1.5rem; }

    .fav-topbar { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
    .fav-count { font-size: 0.88rem; font-weight: 600; color: #6c5a66; }
    .small-btn { padding: 0.5rem 1rem; font-size: 0.85rem; }

    .fav-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
    .fav-card { overflow: hidden; padding: 0; display: flex; flex-direction: column; }
    .fav-img-wrap { position: relative; height: 220px; background: #fbf6f7; overflow: hidden; }
    .fav-img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; }
    .fav-card:hover .fav-img-wrap img { transform: scale(1.06); }
    .remove-btn {
      position: absolute; top: 0.75rem; right: 0.75rem; z-index: 2;
      width: 38px; height: 38px; border-radius: 50%; border: none;
      background: rgba(255,255,255,0.95); color: #c93b58; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 12px rgba(139,34,82,0.15); transition: all 0.2s ease;
    }
    .remove-btn:hover { transform: scale(1.08); background: #fff; }
    .remove-btn:disabled { opacity: 0.5; cursor: wait; }

    .fav-body { padding: 1.2rem; display: flex; flex-direction: column; flex: 1; }
    .badge-category {
      display: inline-block; width: fit-content; background: rgba(201,123,158,0.12);
      color: #8b2252; padding: 0.2rem 0.65rem; border-radius: 50px;
      font-size: 0.7rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em;
    }
    .fav-name { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.08rem; font-weight: 700; margin: 0.55rem 0 0.2rem; color: #1a1a2e; }
    .fav-brand { color: #6c5a66; font-size: 0.82rem; margin-bottom: 0.8rem; }
    .fav-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; margin-bottom: 0.85rem; }
    .fav-rating { display: flex; align-items: center; gap: 0.3rem; font-size: 0.86rem; font-weight: 600; color: #1a1a2e; }
    .fav-rating i { color: #d4af37; }
    .fav-rating small { color: #9b8a95; font-weight: 400; }
    .fav-price { font-weight: 700; color: #8b2252; font-size: 0.92rem; }
    .fav-cta { width: 100%; padding: 0.6rem; font-size: 0.86rem; text-align: center; }

    @media (max-width: 1100px) { .fav-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 768px) { .fav-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 520px) {
      .fav-grid { grid-template-columns: 1fr; }
      .favorites-body { padding: 1.5rem 1rem 3rem; }
      .container { padding: 0 1rem; }
    }
  `]
})
export class FavoritesComponent implements OnInit {
  private favoriteService = inject(FavoriteService);

  favorites = signal<Product[]>([]);
  loading = signal(true);
  removing = signal<number | null>(null);

  ngOnInit() {
    this.favoriteService.getFavorites().subscribe({
      next: (products) => {
        this.favorites.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.favorites.set([]);
        this.loading.set(false);
      },
    });
  }

  remove(product: Product) {
    this.removing.set(product.id);
    this.favoriteService.toggleFavorite(product.id).subscribe({
      next: () => {
        this.favorites.update((list) => list.filter((p) => p.id !== product.id));
        this.removing.set(null);
      },
      error: () => this.removing.set(null),
    });
  }

  placeholder(name: string): string {
    return `https://placehold.co/400x400/f8e8f0/8b2252?text=${encodeURIComponent(name.substring(0, 14))}`;
  }
}
