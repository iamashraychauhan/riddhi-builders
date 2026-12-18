import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import posts from '../data/posts.js';
import Img from '../components/Img.jsx';
import Icon from '../components/Icon.jsx';
import PostCard from '../components/PostCard.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { Reveal } from '../components/Motion.jsx';
import NotFound from './NotFound.jsx';
import { SITE } from '../config/site.js';

export default function BlogPost() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useSeo({
    title: post?.title || 'Article not found',
    description: post?.excerpt || '',
    path: `/blog/${slug}`,
  });

  // Google reads this to show the article nicely in search results
  useEffect(() => {
    if (!post) return undefined;
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      datePublished: post.date,
      image: post.cover,
      publisher: { '@type': 'Organization', name: SITE.name },
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [post]);

  if (!post) return <NotFound />;
  const related = posts.filter((p) => p.slug !== slug).slice(0, 3);
  const share = `https://wa.me/?text=${encodeURIComponent(`${post.title} ${SITE.url}/blog/${post.slug}`)}`;

  return (
    <>
      <motion.div className="read-progress" style={{ scaleX: progress }} />
      <article>
        <header className="article-hero">
          <div className="container article-head">
            <nav className="breadcrumbs breadcrumbs--dark" aria-label="Breadcrumb">
              <Link to="/">Home</Link><span>/</span><Link to="/blog">Buyer's guide</Link>
            </nav>
            <span className="post-cat post-cat--static">{post.category}</span>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>{post.title}</motion.h1>
            <p className="article-meta">
              {new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} · {post.readMins} min read · {SITE.name}
            </p>
          </div>
          <motion.div className="container article-cover" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2 }}>
            <Img src={post.cover} alt={post.title} priority sizes="(max-width: 1240px) 100vw, 1240px" width={2000} />
          </motion.div>
        </header>

        <div className="container article-layout">
          <div className="prose">
            {post.body.map((b, i) => {
              if (b.h) return <Reveal key={i} as="h2">{b.h}</Reveal>;
              if (b.list) return <Reveal key={i} as="ul">{b.list.map((li) => <li key={li}>{li}</li>)}</Reveal>;
              return <Reveal key={i} as="p">{b.p}</Reveal>;
            })}
            <p className="disclaimer">This article is general information, not legal or financial advice.</p>
            <div className="article-share">
              <span>Found this useful?</span>
              <a href={share} target="_blank" rel="noreferrer" className="btn btn--ghost btn--sm"><Icon name="whatsapp" size={16} /> Share on WhatsApp</a>
            </div>
          </div>
          <aside className="article-side">
            <div className="sticky-card">
              <EnquiryForm compact source="contact" title="Talk to our team" />
            </div>
          </aside>
        </div>
      </article>

      <section className="section section--tint">
        <div className="container">
          <h2>Keep reading</h2>
          <div className="grid-3 post-grid">
            {related.map((p) => <PostCard key={p.slug} post={p} />)}
          </div>
        </div>
      </section>
    </>
  );
}
