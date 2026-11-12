import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ArticleService, Article } from '../../services/article.service';

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="detail-page">
      <div class="container">
        <a routerLink="/articles" class="back-link"><i class="bi bi-arrow-left"></i> Back to articles</a>

        @if (loading()) {
          <div class="loading-state"><div class="spinner-glow"></div><p>Loading article...</p></div>
        } @else if (!article()) {
          <div class="empty-state card-glass">
            <h3>Article not found</h3>
            <a routerLink="/articles" class="btn-primary-glow mt-3">Browse Articles</a>
          </div>
        } @else {
          <article class="article-wrap">
            <header class="article-header">
              <span class="badge-category">{{ article()!.category }}</span>
              <h1>{{ article()!.title }}</h1>
              <div class="article-meta">
                <span><i class="bi bi-clock"></i> {{ article()!.read_time || 5 }} min read</span>
                <span><i class="bi bi-calendar3"></i> {{ article()!.created_at | date:'longDate' }}</span>
                <span><i class="bi bi-person"></i> Glowify Team</span>
              </div>
              @if (article()!.tags?.length) {
                <div class="tag-row">
                  @for (tag of article()!.tags; track tag) {
                    <span class="tag">#{{ tag }}</span>
                  }
                </div>
              }
            </header>

            <img class="hero-img" [src]="article()!.image_url || placeholder(article()!.title)" [alt]="article()!.title" />

            <div class="article-content" [innerHTML]="article()!.content"></div>

            <div class="article-footer">
              <a routerLink="/articles" class="btn-outline-rose"><i class="bi bi-arrow-left"></i> More Articles</a>
              <a routerLink="/quiz" class="btn-primary-glow"><i class="bi bi-magic"></i> Take the Skin Quiz</a>
            </div>
          </article>
        }
      </div>
    </div>
  `,
  styles: [`
    .detail-page { padding: 2.5rem 0 5rem; background: linear-gradient(135deg, #fdf5f7 0%, #fdfaf8 100%); min-height: 100vh; }
    .container { max-width: 860px; margin: 0 auto; padding: 0 2rem; }
    .back-link { display: inline-flex; align-items: center; gap: 0.4rem; color: #8b2252; font-weight: 600; font-size: 0.9rem; margin-bottom: 1.75rem; }
    .loading-state { text-align: center; padding: 5rem 0; color: #6c5a66; display: flex; flex-direction: column; gap: 1rem; align-items: center; }
    .empty-state { max-width: 440px; margin: 3rem auto; padding: 3rem 2rem; text-align: center; }
    .mt-3 { margin-top: 1rem; }
    .article-wrap { background: #fff; border-radius: 24px; padding: 3rem; box-shadow: 0 12px 40px rgba(201,123,158,0.12); border: 1px solid rgba(201,123,158,0.15); }
    .article-header { text-align: center; margin-bottom: 2rem; }
    .article-header h1 { font-family: 'Cormorant Garamond', Georgia, serif; font-size: clamp(1.8rem, 4vw, 2.7rem); line-height: 1.2; margin: 0.9rem 0 1rem; }
    .article-meta { display: flex; gap: 1.25rem; justify-content: center; flex-wrap: wrap; font-size: 0.82rem; color: #9b8a95; margin-bottom: 1rem; }
    .article-meta i { margin-right: 0.3rem; }
    .tag-row { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
    .tag { background: rgba(201,123,158,0.1); color: #8b2252; padding: 0.25rem 0.7rem; border-radius: 50px; font-size: 0.76rem; font-weight: 600; }
    .hero-img { width: 100%; border-radius: 18px; margin-bottom: 2rem; max-height: 380px; object-fit: cover; }
    .article-content { color: #4a3a46; font-size: 1.02rem; line-height: 1.85; }
    .article-content :is(h1, h2, h3) { font-family: 'Cormorant Garamond', Georgia, serif; color: #1a1a2e; margin: 1.75rem 0 0.75rem; line-height: 1.3; }
    .article-content h2 { font-size: 1.6rem; }
    .article-content h3 { font-size: 1.3rem; }
    .article-content p { margin-bottom: 1.1rem; }
    .article-content :is(ul, ol) { margin: 0 0 1.1rem 1.5rem; }
    .article-content li { margin-bottom: 0.4rem; }
    .article-content strong { color: #1a1a2e; }
    .article-content a { color: #8b2252; text-decoration: underline; }
    .article-footer { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-top: 2.5rem; padding-top: 1.75rem; border-top: 1px solid rgba(201,123,158,0.15); }
    @media (max-width: 600px) { .article-wrap { padding: 1.75rem 1.25rem; } }
  `]
})
export class ArticleDetailComponent implements OnInit {
  private articleService = inject(ArticleService);
  private route = inject(ActivatedRoute);

  article = signal<Article | null>(null);
  loading = signal(true);

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug') || '';
    this.articleService.getArticle(slug).subscribe({
      next: (article) => {
        this.article.set(article);
        this.loading.set(false);
      },
      error: () => {
        this.article.set(null);
        this.loading.set(false);
      },
    });
  }

  placeholder(title: string): string {
    return `https://placehold.co/1000x500/f8e8f0/8b2252?text=${encodeURIComponent(title.substring(0, 20))}`;
  }
}
