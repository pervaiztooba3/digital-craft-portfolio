import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  template: `
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-badge">✦ Your Glow Journey Starts Here</div>
        <h1 class="hero-title">
          Skincare that <span class="gradient-text">knows you</span> — <br>
          science that <span class="gradient-text">shows you</span>
        </h1>
        <p class="hero-sub">
          Discover your unique skin type, get a personalized routine, and shop products
          curated precisely for your needs. Glowify is your all-in-one skin intelligence platform.
        </p>
        <div class="hero-cta">
          <a routerLink="/quiz" class="btn-primary-glow btn-lg">
            <i class="bi bi-magic"></i> Take the Skin Quiz
          </a>
          <a routerLink="/products" class="btn-outline-rose btn-lg">
            Browse Products
          </a>
        </div>
        <div class="hero-stats">
          <div class="h-stat"><span class="h-stat-num">50K+</span><span class="h-stat-label">Happy Users</span></div>
          <div class="h-stat-divider"></div>
          <div class="h-stat"><span class="h-stat-num">200+</span><span class="h-stat-label">Products</span></div>
          <div class="h-stat-divider"></div>
          <div class="h-stat"><span class="h-stat-num">5</span><span class="h-stat-label">Skin Types</span></div>
        </div>
      </div>
      <div class="hero-visual">
        <div class="hero-card-float card-glass animate-float">
          <div class="float-card-icon">🌸</div>
          <div class="float-card-text">
            <strong>Oily Skin</strong>
            <span>AM Routine ready</span>
          </div>
        </div>
        <div class="hero-orb"></div>
        <div class="hero-card-float hero-card-2 card-glass animate-float-delay">
          <div class="float-card-icon">✨</div>
          <div class="float-card-text">
            <strong>Quiz Complete!</strong>
            <span>Your routine is ready</span>
          </div>
        </div>
        <div class="hero-emoji-1">🧴</div>
        <div class="hero-emoji-2">💆‍♀️</div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="section how-works-section">
      <div class="container-xl">
        <div class="section-header text-center">
          <p class="section-tag">How It Works</p>
          <h2 class="section-heading">Your glow in <span class="heading-gradient">3 simple steps</span></h2>
          <p class="sub-heading">From quiz to routine to results — Glowify makes skincare effortless</p>
        </div>
        <div class="steps-grid">
          <div class="step-card fade-in-up">
            <div class="step-number">1</div>
            <div class="step-icon">🔬</div>
            <h4>Take the Skin Quiz</h4>
            <p>Answer 8 quick questions about your skin. Our algorithm analyzes your unique profile instantly.</p>
          </div>
          <div class="step-card fade-in-up" style="animation-delay: 0.15s;">
            <div class="step-number">2</div>
            <div class="step-icon">📋</div>
            <h4>Get Your Routine</h4>
            <p>Receive a personalized AM & PM skincare routine with expert tips for every step.</p>
          </div>
          <div class="step-card fade-in-up" style="animation-delay: 0.3s;">
            <div class="step-number">3</div>
            <div class="step-icon">🛍️</div>
            <h4>Shop Smart Products</h4>
            <p>Browse products filtered to your exact skin type and save favorites for easy re-ordering.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="section products-section">
      <div class="container-xl">
        <div class="section-header-row">
          <div>
            <p class="section-tag">Top Picks</p>
            <h2 class="section-heading">Featured <span class="heading-gradient">Products</span></h2>
          </div>
          <a routerLink="/products" class="btn-outline-rose">View All <i class="bi bi-arrow-right"></i></a>
        </div>

        @if (loadingProducts()) {
          <div class="products-loading">
            <div class="spinner-glow"></div>
            <p>Loading products...</p>
          </div>
        } @else {
          <div class="products-grid">
            @for (product of featuredProducts(); track product.id) {
              <div class="glow-product-card">
                <div class="card-img-wrap">
                  <img [src]="product.image_url || getPlaceholder(product.name)" [alt]="product.name" loading="lazy" />
                </div>
                <div class="card-body-glow">
                  <span class="badge-category">{{ product.category?.name || 'Skincare' }}</span>
                  <h5 class="product-name">{{ product.name }}</h5>
                  <p class="product-brand">{{ product.brand }}</p>
                  <div class="product-footer">
                    <div class="product-rating">
                      <i class="bi bi-star-fill text-warning"></i>
                      <span>{{ product.rating?.toFixed(1) }}</span>
                    </div>
                    <span class="product-price">PKR {{ product.price?.toLocaleString() }}</span>
                  </div>
                  <a [routerLink]="['/products', product.id]" class="btn-primary-glow w-100 mt-2" style="font-size:0.88rem; padding: 0.6rem;">
                    View Details
                  </a>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </section>

    <!-- Skin Types Section -->
    <section class="section skin-types-section">
      <div class="container-xl">
        <div class="section-header text-center">
          <p class="section-tag">Know Your Skin</p>
          <h2 class="section-heading">Every skin type, <span class="heading-gradient">perfectly handled</span></h2>
          <p class="sub-heading">Glowify supports all skin types with tailored routines and curated product picks</p>
        </div>
        <div class="skin-types-grid">
          @for (type of skinTypes; track type.name) {
            <a routerLink="/products" [queryParams]="{skin_type: type.key}" class="skin-type-card card-glass">
              <div class="skin-type-emoji">{{ type.emoji }}</div>
              <h5>{{ type.name }}</h5>
              <p>{{ type.desc }}</p>
              <span class="skin-type-cta">Shop →</span>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="section testimonials-section">
      <div class="container-xl">
        <div class="section-header text-center">
          <p class="section-tag">Loved By Thousands</p>
          <h2 class="section-heading">Real results, <span class="heading-gradient">real stories</span></h2>
        </div>
        <div class="testimonials-grid">
          @for (t of testimonials; track t.name) {
            <div class="testimonial-card">
              <div class="stars">⭐⭐⭐⭐⭐</div>
              <p class="t-text">"{{ t.text }}"</p>
              <div class="t-author">
                <div class="t-avatar">{{ t.name[0] }}</div>
                <div>
                  <strong>{{ t.name }}</strong>
                  <span>{{ t.skin }}</span>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Newsletter -->
    <section class="newsletter-section">
      <div class="newsletter-inner card-glass">
        <div class="newsletter-icon">💌</div>
        <h3>Get skincare tips in your inbox</h3>
        <p>Join 50,000+ subscribers for weekly tips, new products & exclusive deals.</p>
        <form class="newsletter-form" (submit)="subscribeNewsletter($event)">
          <input
            type="email"
            class="form-control-glow"
            placeholder="your@email.com"
            [(ngModel)]="newsletterEmail"
            name="email"
            required
          />
          <button type="submit" class="btn-primary-glow" [disabled]="subscribing()">
            @if (subscribing()) { <span class="mini-spinner"></span> } @else { Subscribe }
          </button>
        </form>
        @if (subscribeMsg()) {
          <p class="subscribe-msg" [class.success]="subscribeSuccess()">{{ subscribeMsg() }}</p>
        }
      </div>
    </section>
  `,
  styles: [`
    /* Hero */
    .hero-section {
      min-height: calc(100vh - 72px);
      display: grid;
      grid-template-columns: 1fr 1fr;
      align-items: center;
      gap: 3rem;
      max-width: 1280px;
      margin: 0 auto;
      padding: 4rem 2rem 6rem;
      position: relative;
      overflow: hidden;
    }
    .hero-bg-shapes {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 0;
    }
    .shape {
      position: absolute;
      border-radius: 50%;
      filter: blur(60px);
      opacity: 0.45;
    }
    .shape-1 {
      width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(248,200,212,0.6) 0%, transparent 70%);
      top: -80px; right: 15%;
    }
    .shape-2 {
      width: 300px; height: 300px;
      background: radial-gradient(circle, rgba(201,123,158,0.35) 0%, transparent 70%);
      bottom: 10%; left: -80px;
    }
    .shape-3 {
      width: 200px; height: 200px;
      background: radial-gradient(circle, rgba(212,175,55,0.2) 0%, transparent 70%);
      top: 40%; right: 5%;
    }
    .hero-content { position: relative; z-index: 1; }
    .hero-badge {
      display: inline-block;
      background: rgba(201,123,158,0.12);
      color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3);
      padding: 0.4rem 1rem;
      border-radius: 50px;
      font-size: 0.85rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      margin-bottom: 1.5rem;
    }
    .hero-title {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(2.4rem, 4vw, 3.6rem);
      font-weight: 700;
      line-height: 1.1;
      color: #1a1a2e;
      margin-bottom: 1.25rem;
    }
    .gradient-text {
      background: linear-gradient(135deg, #c97b9e 0%, #8b2252 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-sub {
      color: #6c5a66;
      font-size: 1.05rem;
      line-height: 1.7;
      margin-bottom: 2rem;
      max-width: 500px;
    }
    .hero-cta {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 2.5rem;
    }
    .btn-lg { padding: 0.9rem 2rem; font-size: 1rem; }
    .hero-stats {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .h-stat { display: flex; flex-direction: column; }
    .h-stat-num {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.75rem;
      font-weight: 700;
      color: #8b2252;
      line-height: 1;
    }
    .h-stat-label { font-size: 0.8rem; color: #6c5a66; font-weight: 500; }
    .h-stat-divider {
      width: 1px; height: 40px;
      background: rgba(201,123,158,0.25);
    }

    /* Hero Visual */
    .hero-visual {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 420px;
    }
    .hero-orb {
      width: 320px; height: 320px;
      border-radius: 50%;
      background: var(--primary-gradient);
      opacity: 0.18;
      filter: blur(40px);
    }
    .hero-card-float {
      position: absolute;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.9rem 1.2rem;
      border-radius: 16px;
      min-width: 200px;
    }
    .hero-card-float { top: 40px; left: -20px; }
    .hero-card-2 { bottom: 60px; right: -20px; }
    .float-card-icon { font-size: 1.8rem; }
    .float-card-text { display: flex; flex-direction: column; }
    .float-card-text strong { font-size: 0.9rem; color: #1a1a2e; }
    .float-card-text span { font-size: 0.78rem; color: #6c5a66; }
    .hero-emoji-1 {
      position: absolute; top: 80px; right: 80px;
      font-size: 2.5rem;
      animation: float 5s ease-in-out infinite 1s;
    }
    .hero-emoji-2 {
      position: absolute; bottom: 80px; left: 80px;
      font-size: 2.5rem;
      animation: float 6s ease-in-out infinite 2s;
    }

    /* Sections */
    .section { padding: 5rem 0; }
    .container-xl { max-width: 1280px; margin: 0 auto; padding: 0 2rem; }
    .section-header { margin-bottom: 3rem; }
    .section-header-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      margin-bottom: 2.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .section-tag {
      color: #c97b9e;
      font-size: 0.82rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 0.5rem;
    }
    .text-center { text-align: center; }
    .text-center .sub-heading { margin: 0.75rem auto 0; }

    /* How It Works */
    .how-works-section { background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%); }
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;
    }
    .step-card { text-align: center; }
    .step-icon { font-size: 2.5rem; margin-bottom: 1rem; }
    .step-card h4 {
      font-size: 1.15rem;
      margin-bottom: 0.75rem;
      color: #1a1a2e;
    }
    .step-card p { color: #6c5a66; font-size: 0.93rem; }

    /* Products */
    .products-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 3rem;
      color: #6c5a66;
    }
    .products-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
    }
    .card-body-glow { padding: 1.2rem; }
    .product-name {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.05rem;
      font-weight: 700;
      margin: 0.5rem 0 0.25rem;
      color: #1a1a2e;
    }
    .product-brand { color: #6c5a66; font-size: 0.82rem; margin-bottom: 0.75rem; }
    .product-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }
    .product-rating { display: flex; align-items: center; gap: 0.3rem; font-size: 0.88rem; font-weight: 600; color: #1a1a2e; }
    .text-warning { color: #d4af37 !important; }
    .product-price { font-weight: 700; color: #8b2252; font-size: 0.95rem; }
    .w-100 { width: 100%; }
    .mt-2 { margin-top: 0.5rem; }

    /* Skin Types */
    .skin-types-section { background: linear-gradient(135deg, rgba(248,200,212,0.12) 0%, transparent 60%); }
    .skin-types-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 1.25rem;
    }
    .skin-type-card {
      padding: 2rem 1.25rem;
      text-align: center;
      text-decoration: none;
      cursor: pointer;
      display: block;
    }
    .skin-type-card:hover { text-decoration: none; }
    .skin-type-emoji { font-size: 2.5rem; margin-bottom: 0.75rem; }
    .skin-type-card h5 {
      font-size: 0.95rem;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 0.5rem;
    }
    .skin-type-card p { font-size: 0.82rem; color: #6c5a66; line-height: 1.5; }
    .skin-type-cta {
      display: inline-block;
      margin-top: 0.75rem;
      color: #8b2252;
      font-weight: 600;
      font-size: 0.85rem;
    }

    /* Testimonials */
    .testimonials-section { background: #fdf5f7; }
    .testimonials-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    .stars { font-size: 1rem; margin-bottom: 1rem; }
    .t-text {
      font-size: 0.95rem;
      color: #6c5a66;
      line-height: 1.65;
      font-style: italic;
      flex: 1;
      margin-bottom: 1.5rem;
    }
    .t-author {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .t-avatar {
      width: 42px; height: 42px;
      border-radius: 50%;
      background: var(--primary-gradient);
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700;
      font-size: 1rem;
      flex-shrink: 0;
    }
    .t-author strong { display: block; font-size: 0.92rem; color: #1a1a2e; }
    .t-author span { font-size: 0.8rem; color: #c97b9e; }

    /* Newsletter */
    .newsletter-section {
      max-width: 1280px;
      margin: 0 auto;
      padding: 2rem 2rem 5rem;
    }
    .newsletter-inner {
      padding: 3.5rem 3rem;
      text-align: center;
      background: linear-gradient(135deg, rgba(248,200,212,0.3) 0%, rgba(255,255,255,0.9) 100%);
    }
    .newsletter-icon { font-size: 2.5rem; margin-bottom: 1rem; }
    .newsletter-inner h3 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.9rem;
      margin-bottom: 0.5rem;
      color: #1a1a2e;
    }
    .newsletter-inner p { color: #6c5a66; margin-bottom: 1.75rem; }
    .newsletter-form {
      display: flex;
      gap: 0.75rem;
      max-width: 480px;
      margin: 0 auto;
    }
    .newsletter-form .form-control-glow { flex: 1; }
    .subscribe-msg {
      margin-top: 0.75rem;
      font-size: 0.9rem;
      color: #c93b58;
    }
    .subscribe-msg.success { color: #2b995e; }
    .mini-spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,0.4);
      border-top-color: #fff;
      border-radius: 50%;
      display: inline-block;
      animation: spin 0.7s linear infinite;
    }

    /* Responsive */
    @media (max-width: 1100px) {
      .products-grid { grid-template-columns: repeat(3, 1fr); }
      .skin-types-grid { grid-template-columns: repeat(3, 1fr); }
    }
    @media (max-width: 768px) {
      .hero-section { grid-template-columns: 1fr; padding: 3rem 1.5rem 4rem; }
      .hero-visual { display: none; }
      .steps-grid { grid-template-columns: 1fr; }
      .products-grid { grid-template-columns: repeat(2, 1fr); }
      .skin-types-grid { grid-template-columns: repeat(2, 1fr); }
      .testimonials-grid { grid-template-columns: 1fr; }
      .newsletter-form { flex-direction: column; }
    }
    @media (max-width: 480px) {
      .products-grid { grid-template-columns: 1fr; }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-12px); }
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class HomeComponent implements OnInit {
  private productService = inject(ProductService);
  private http = inject(HttpClient);

  featuredProducts = signal<Product[]>([]);
  loadingProducts = signal(true);
  newsletterEmail = '';
  subscribing = signal(false);
  subscribeMsg = signal('');
  subscribeSuccess = signal(false);

  skinTypes = [
    { key: 'oily', name: 'Oily', emoji: '✨', desc: 'Shine control & pore-minimizing formulas' },
    { key: 'dry', name: 'Dry', emoji: '🌸', desc: 'Rich hydration & barrier repair' },
    { key: 'combination', name: 'Combination', emoji: '🌿', desc: 'Balanced care for mixed zones' },
    { key: 'sensitive', name: 'Sensitive', emoji: '🌷', desc: 'Gentle, calming, fragrance-free picks' },
    { key: 'normal', name: 'Normal', emoji: '💎', desc: 'Maintenance routines for perfect skin' },
  ];

  testimonials = [
    { name: 'Aisha K.', skin: 'Oily Skin', text: 'I finally found a routine that actually works! The skin quiz nailed my skin type in seconds. My pores look so much smaller now.' },
    { name: 'Maryam S.', skin: 'Sensitive Skin', text: 'As someone with sensitive skin, I was always afraid to try new products. Glowify\'s recommendations have never irritated my skin once!' },
    { name: 'Fatima R.', skin: 'Combination Skin', text: 'The daily checklist feature is a game-changer. I\'ve been consistent with my routine for 30 days and the results are visible.' },
  ];

  ngOnInit() {
    this.productService.getFeatured().subscribe({
      next: (products) => {
        this.featuredProducts.set(products.slice(0, 8));
        this.loadingProducts.set(false);
      },
      error: () => this.loadingProducts.set(false)
    });
  }

  getPlaceholder(name: string): string {
    return `https://placehold.co/400x300/f8c8d4/8b2252?text=${encodeURIComponent(name.substring(0, 12))}`;
  }

  subscribeNewsletter(e: Event) {
    e.preventDefault();
    if (!this.newsletterEmail) return;
    this.subscribing.set(true);
    this.http.post(`${environment.apiUrl}/newsletter/subscribe`, { email: this.newsletterEmail }).subscribe({
      next: () => {
        this.subscribeMsg.set('🎉 You\'re subscribed! Check your inbox soon.');
        this.subscribeSuccess.set(true);
        this.subscribing.set(false);
        this.newsletterEmail = '';
      },
      error: () => {
        this.subscribeMsg.set('Something went wrong. Please try again.');
        this.subscribeSuccess.set(false);
        this.subscribing.set(false);
      }
    });
  }
}
