import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product, Category } from '../../services/product.service';
import { FavoriteService } from '../../services/favorite.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  template: `
    <section class="page-hero">
      <div class="hero-shapes"><div class="hs hs1"></div><div class="hs hs2"></div></div>
      <div class="container">
        <span class="page-badge">✦ Curated For You</span>
        <h1 class="page-title">Shop <span class="heading-gradient">Skincare</span></h1>
        <p class="page-sub">Dermatologist-loved products matched to your skin type and concerns.</p>
      </div>
    </section>

    <div class="container toolbar">
      <div class="search-wrap">
        <i class="bi bi-search"></i>
        <input
          type="text"
          class="form-control-glow search-input"
          placeholder="Search products or brands..."
          [(ngModel)]="search"
          (keyup.enter)="applySearch()"
        />
        <button class="btn-primary-glow search-btn" (click)="applySearch()">Search</button>
      </div>

      <div class="filter-row">
        <div class="skin-chips">
          @for (type of skinTypes; track type) {
            <button
              class="filter-chip"
              [class.active]="filters.skin_type === type"
              (click)="toggleSkinType(type)"
            >{{ type | titlecase }}</button>
          }
        </div>
        <select class="form-control-glow cat-select" [(ngModel)]="filters.category_id" (change)="load(1)">
          <option value="">All Categories</option>
          @for (cat of categories(); track cat.id) {
            <option [value]="cat.id">{{ cat.name }} ({{ cat.products_count || 0 }})</option>
          }
        </select>
      </div>

      @if (filters.skin_type || filters.category_id || search) {
        <div class="active-filters">
          <span class="results-count">{{ total() }} product(s) found</span>
          <button class="clear-btn" (click)="clearFilters()">
            <i class="bi bi-x-circle"></i> Clear filters
          </button>
        </div>
      }
    </div>

    <section class="container products-area">
      @if (loading()) {
        <div class="loading-state">
          <div class="spinner-glow"></div>
          <p>Finding your perfect products...</p>
        </div>
      } @else if (products().length === 0) {
        <div class="empty-state card-glass">
          <div class="empty-icon">🔍</div>
          <h3>No products found</h3>
          <p>Try adjusting your filters or search terms.</p>
          <button class="btn-outline-rose" (click)="clearFilters()">Reset Filters</button>
        </div>
      } @else {
        <div class="products-grid">
          @for (product of products(); track product.id) {
            <div class="glow-product-card fade-in-up">
              <div class="card-img-wrap">
                <button
                  class="fav-btn"
                  [class.active]="isFavorite(product.id)"
                  (click)="toggleFavorite(product)"
                  [title]="authService.isAuthenticated() ? 'Save to favorites' : 'Sign in to save'"
                >
                  <i class="bi" [class.bi-heart-fill]="isFavorite(product.id)" [class.bi-heart]="!isFavorite(product.id)"></i>
                </button>
                <a [routerLink]="['/products', product.id]">
                  <img [src]="product.image_url || placeholder(product.name)" [alt]="product.name" loading="lazy" />
                </a>
              </div>
              <div class="card-body-glow">
                <span class="badge-category">{{ product.category?.name || 'Skincare' }}</span>
                <h5 class="product-name">{{ product.name }}</h5>
                <p class="product-brand">{{ product.brand }}</p>
                <div class="product-footer">
                  <div class="product-rating">
                    <i class="bi bi-star-fill"></i>
                    <span>{{ product.rating | number:'1.1-1' }}</span>
                    <small>({{ product.reviews_count || 0 }})</small>
                  </div>
                  <span class="product-price">PKR {{ product.price | number:'1.0-0' }}</span>
                </div>
                <a [routerLink]="['/products', product.id]" class="btn-primary-glow card-cta">
                  View Details
                </a>
              </div>
            </div>
          }
        </div>

        @if (lastPage() > 1) {
          <div class="pagination">
            <button class="page-btn" [disabled]="page() === 1" (click)="load(page() - 1)">
              <i class="bi bi-chevron-left"></i>
            </button>
            <span class="page-info">Page {{ page() }} of {{ lastPage() }}</span>
            <button class="page-btn" [disabled]="page() === lastPage()" (click)="load(page() + 1)">
              <i class="bi bi-chevron-right"></i>
            </button>
          </div>
        }
      }
    </section>
  `,
  styles: [`
    .page-hero {
      position: relative;
      padding: 4rem 0 2.5rem;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
      overflow: hidden;
      text-align: center;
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
    .page-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 700; margin-bottom: 0.5rem; }
    .heading-gradient { background: linear-gradient(135deg, #c97b9e, #8b2252); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .page-sub { color: #6c5a66; font-size: 1rem; }

    .toolbar { padding-top: 2rem; }
    .search-wrap {
      display: flex; gap: 0.75rem; max-width: 720px; margin: 0 auto 1.5rem;
      position: relative;
    }
    .search-wrap i {
      position: absolute; left: 1.1rem; top: 50%; transform: translateY(-50%);
      color: #c97b9e; font-size: 1rem; pointer-events: none;
    }
    .search-input { flex: 1; padding-left: 2.6rem; }
    .search-btn { white-space: nowrap; }
    .filter-row {
      display: flex; align-items: center; justify-content: space-between;
      gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem;
    }
    .skin-chips { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .filter-chip {
      background: #fff; border: 1.5px solid rgba(201,123,158,0.25); color: #6c5a66;
      padding: 0.45rem 1rem; border-radius: 50px; font-size: 0.85rem; font-weight: 600;
      cursor: pointer; transition: all 0.25s ease;
    }
    .filter-chip:hover { border-color: #c97b9e; color: #8b2252; }
    .filter-chip.active { background: linear-gradient(135deg, #c97b9e, #8b2252); color: #fff; border-color: transparent; }
    .cat-select { min-width: 200px; }
    .active-filters { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
    .results-count { color: #6c5a66; font-size: 0.88rem; font-weight: 500; }
    .clear-btn { background: none; border: none; color: #8b2252; font-weight: 600; font-size: 0.85rem; cursor: pointer; }

    .products-area { padding: 2rem 2rem 5rem; }
    .products-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
    .card-img-wrap { position: relative; overflow: hidden; background: #fbf6f7; height: 230px; display: flex; align-items: center; justify-content: center; }
    .card-img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
    .glow-product-card:hover .card-img-wrap img { transform: scale(1.08); }
    .card-body-glow { padding: 1.2rem; display: flex; flex-direction: column; flex: 1; }
    .product-name { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.08rem; font-weight: 700; margin: 0.5rem 0 0.25rem; color: #1a1a2e; }
    .product-brand { color: #6c5a66; font-size: 0.82rem; margin-bottom: 0.75rem; }
    .product-footer { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem; margin-top: auto; }
    .product-rating { display: flex; align-items: center; gap: 0.3rem; font-size: 0.88rem; font-weight: 600; color: #1a1a2e; }
    .product-rating i { color: #d4af37; }
    .product-rating small { color: #9b8a95; font-weight: 400; }
    .product-price { font-weight: 700; color: #8b2252; font-size: 0.95rem; }
    .card-cta { width: 100%; padding: 0.6rem; font-size: 0.86rem; }
    .loading-state { text-align: center; padding: 5rem 0; color: #6c5a66; display: flex; flex-direction: column; gap: 1rem; align-items: center; }
    .empty-state { max-width: 460px; margin: 3rem auto; padding: 3rem 2rem; text-align: center; }
    .empty-icon { font-size: 3rem; margin-bottom: 1rem; }
    .empty-state h3 { margin-bottom: 0.5rem; }
    .empty-state p { color: #6c5a66; margin-bottom: 1.5rem; }

    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 3rem; }
    .page-btn {
      width: 42px; height: 42px; border-radius: 50%; border: 1.5px solid rgba(201,123,158,0.3);
      background: #fff; color: #8b2252; cursor: pointer; transition: all 0.25s;
    }
    .page-btn:hover:not(:disabled) { background: #8b2252; color: #fff; }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .page-info { font-size: 0.9rem; font-weight: 600; color: #6c5a66; }

    @media (max-width: 1100px) { .products-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 768px) {
      .products-grid { grid-template-columns: repeat(2, 1fr); }
      .search-wrap { flex-direction: column; }
      .search-wrap i { top: 1.6rem; }
    }
    @media (max-width: 480px) { .products-grid { grid-template-columns: 1fr; } }
  `]
})
export class ProductsComponent implements OnInit {
  productService = inject(ProductService);
  favoriteService = inject(FavoriteService);
  authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  page = signal(1);
  lastPage = signal(1);
  total = signal(0);
  search = '';
  favoriteIds = signal<number[]>([]);

  skinTypes = ['oily', 'dry', 'combination', 'sensitive', 'normal'];

  filters: { skin_type: string; category_id: string | number } = {
    skin_type: '',
    category_id: '',
  };

  ngOnInit() {
    this.route.queryParamMap.subscribe((params) => {
      this.filters.skin_type = params.get('skin_type') || '';
      this.filters.category_id = params.get('category_id') || '';
      this.search = params.get('search') || '';
      this.load(1);
    });

    this.productService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats),
      error: () => {},
    });

    if (this.authService.isAuthenticated()) {
      this.favoriteService.getFavorites().subscribe({
        next: (favs) => this.favoriteIds.set(favs.map((f) => f.id)),
        error: () => {},
      });
    }
  }

  load(page = 1) {
    this.loading.set(true);
    this.page.set(page);
    this.productService
      .getProducts({
        page,
        per_page: 12,
        search: this.search,
        skin_type: this.filters.skin_type,
        category_id: this.filters.category_id,
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.data || []);
          this.lastPage.set(res.last_page || 1);
          this.total.set(res.total || 0);
          this.loading.set(false);
        },
        error: () => {
          this.products.set([]);
          this.loading.set(false);
        },
      });
  }

  applySearch() {
    this.load(1);
  }

  toggleSkinType(type: string) {
    this.filters.skin_type = this.filters.skin_type === type ? '' : type;
    this.load(1);
  }

  clearFilters() {
    this.search = '';
    this.filters = { skin_type: '', category_id: '' };
    this.router.navigate(['/products']);
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().includes(id);
  }

  toggleFavorite(product: Product) {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.favoriteService.toggleFavorite(product.id).subscribe({
      next: (res) => {
        this.favoriteIds.update((ids) =>
          res.favorited ? [...ids, product.id] : ids.filter((id) => id !== product.id)
        );
      },
    });
  }

  placeholder(name: string): string {
    return `https://placehold.co/400x400/f8e8f0/8b2252?text=${encodeURIComponent(name.substring(0, 14))}`;
  }
}
