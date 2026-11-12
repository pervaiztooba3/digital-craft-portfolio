import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ArticleService, Article } from '../../services/article.service';

@Component({
  selector: 'app-articles',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <section class="page-hero">
      <div class="hero-shapes"><div class="hs hs1"></div><div class="hs hs2"></div></div>
      <div class="container">
        <span class="page-badge">✦ The Glow Journal</span>
        <h1 class="page-title">Skincare <span class="heading-gradient">Articles</span></h1>
        <p class="page-sub">Expert-backed guides, ingredient science, and routines for every skin type.</p>
      </div>
    </section>

    <div class="container">
      @if (!loading() && categories().length) {
        <div class="category-tabs">
          <button class="filter-chip" [class.active]="activeCategory() === ''" (click)="filterBy('')">All</button>
          @for (cat of categories(); track cat) {
            <button class="filter-chip" [class.active]="activeCategory() === cat" (click)="filterBy(cat)">{{ cat }}</button>
          }
        </div>
      }

      @if (loading()) {
        <div class="loading-state"><div class="spinner-glow"></div><p>Loading articles...</p></div>
      } @else if (filtered().length === 0) {
        <div class="empty-state card-glass">
          <div class="empty-icon">📝</div>
          <h3>No articles yet</h3>
          <p>Check back soon for fresh skincare guides.</p>
        </div>
      } @else {
        <div class="articles-grid">
          @for (article of filtered(); track article.id) {
            <a [routerLink]="['/articles', article.slug]" class="article-card card-glass fade-in-up">
              <div class="article-img">
                <img [src]="article.image_url || placeholder(article.title)" [alt]="article.title" loading="lazy" />
                <span class="article-cat">{{ article.category }}</span>
              </div>
              <div class="article-body">
                <div class="article-meta">
                  <span><i class="bi bi-clock"></i> {{ article.read_time || 5 }} min read</span>
                  <span><i class="bi bi-calendar3"></i> {{ article.created_at | date:'mediumDate' }}</span>
                </div>
                <h3>{{ article.title }}</h3>
                <p>{{ article.excerpt }}</p>
                <span class="read-more">Read article <i class="bi bi-arrow-right"></i></span>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-hero {
      position: relative; padding: 4rem 0 2.5rem;
      background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%);
      overflow: hidden; text-align: center;
    }
    .hero-shapes { position: absolute; inset: 0; pointer-events: none; }
    .hs { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.45; }
    .hs1 { width: 420px; height: 420px; background: radial-gradient(circle, rgba(248,200,212,0.55), transparent 70%); top: -120px; left: 8%; }
    .hs2 { width: 300px; height: 300px; background: radial-gradient(circle, rgba(201,123,158,0.3), transparent 70%); bottom: -80px; right: 5%; }
    .container { max-width: 1180px; margin: 0 auto; padding: 0 2rem 5rem; position: relative; z-index: 1; }
    .page-badge {
      display: inline-block; background: rgba(201,123,158,0.12); color: #8b2252;
      border: 1px solid rgba(201,123,158,0.3); padding: 0.35rem 0.9rem;
      border-radius: 50px; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.9rem;
    }
    .page-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 700; margin-bottom: 0.5rem; }
    .heading-gradient { background: linear-gradient(135deg, #c97b9e, #8b2252); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .page-sub { color: #6c5a66; font-size: 1rem; }
    .category-tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; margin: 2.5rem 0; }
    .filter-chip {
      background: #fff; border: 1.5px solid rgba(201,123,158,0.25); color: #6c5a66;
      padding: 0.45rem 1rem; border-radius: 50px; font-size: 0.85rem; font-weight: 600;
      cursor: pointer; transition: all 0.25s ease;
    }
    .filter-chip:hover { border-color: #c97b9e; color: #8b2252; }
    .filter-chip.active { background: linear-gradient(135deg, #c97b9e, #8b2252); color: #fff; border-color: transparent; }
    .articles-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.75rem; }
    .article-card { text-decoration: none; overflow: hidden; display: flex; flex-direction: column; }
    .article-img { position: relative; height: 200px; overflow: hidden; }
    .article-img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
    .article-card:hover .article-img img { transform: scale(1.06); }
    .article-cat {
      position: absolute; top: 1rem; left: 1rem; background: rgba(255,255,255,0.92);
      color: #8b2252; padding: 0.3rem 0.75rem; border-radius: 50px; font-size: 0.75rem; font-weight: 700;
    }
    .article-body { padding: 1.4rem; display: flex; flex-direction: column; flex: 1; }
    .article-meta { display: flex; gap: 1rem; font-size: 0.78rem; color: #9b8a95; margin-bottom: 0.6rem; }
    .article-meta i { margin-right: 0.25rem; }
    .article-body h3 {
      font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.3rem; font-weight: 700;
      color: #1a1a2e; line-height: 1.25; margin-bottom: 0.6rem;
    }
    .article-body p { color: #6c5a66; font-size: 0.88rem; line-height: 1.6; flex: 1; margin-bottom: 1rem; }
    .read-more { color: #8b2252; font-weight: 700; font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.35rem; }
    .loading-state { text-align: center; padding: 5rem 0; color: #6c5a66; display: flex; flex-direction: column; gap: 1rem; align-items: center; }
    .empty-state { max-width: 440px; margin: 3rem auto; padding: 3rem 2rem; text-align: center; }
    .empty-icon { font-size: 3rem; margin-bottom: 1rem; }
    @media (max-width: 900px) { .articles-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px) { .articles-grid { grid-template-columns: 1fr; } }
  `]
})
export class ArticlesComponent implements OnInit {
  private articleService = inject(ArticleService);

  articles = signal<Article[]>([]);
  loading = signal(true);
  activeCategory = signal('');

  categories = computed(() => {
    const cats = this.articles().map((a) => a.category).filter((c): c is string => !!c);
    return Array.from(new Set(cats));
  });

  filtered = computed(() => {
    const cat = this.activeCategory();
    return cat ? this.articles().filter((a) => a.category === cat) : this.articles();
  });

  ngOnInit() {
    this.articleService.getArticles().subscribe({
      next: (articles) => {
        this.articles.set(articles || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  filterBy(cat: string) {
    this.activeCategory.set(cat);
  }

  placeholder(title: string): string {
    return `https://placehold.co/800x500/f8e8f0/8b2252?text=${encodeURIComponent(title.substring(0, 18))}`;
  }
}
