import { getAllPosts } from "@/lib/posts";
import BlogDashboard from "@/components/BlogDashboard";

export default function HomePage() {
  const posts = getAllPosts();

  return <BlogDashboard posts={posts} />;
}