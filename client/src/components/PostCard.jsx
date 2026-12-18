import { Link } from 'react-router-dom';
import Img from './Img.jsx';
import Icon from './Icon.jsx';

export default function PostCard({ post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="post-card">
      <div className="post-card-media">
        <Img src={post.cover} alt={post.title} width={800} />
        <span className="post-cat">{post.category}</span>
      </div>
      <div className="post-card-body">
        <small>{new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {post.readMins} min read</small>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <span className="link-arrow small">Read article <Icon name="arrow" size={14} /></span>
      </div>
    </Link>
  );
}
