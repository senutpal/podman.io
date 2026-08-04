import { useState, useEffect } from 'react';

interface BlogPost {
  id: number;
  title: {
    rendered: string;
  };
  author_info: {
    author_link: string;
    display_name: string;
  };
  wbDate: string;
  jetpack_featured_media_url: string;
  link: string;
  excerpt: {
    rendered: string;
  };
}

interface UseBlogPostsReturn {
  data: BlogPost[];
  loading: boolean;
  error: boolean;
}

export const useBlogPosts = (limit: number = 4): UseBlogPostsReturn => {
  const [data, setData] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setError(false);
      try {
        const rawData = await fetch(
          `https://blog.podman.io/wp-json/wp/v2/posts?per_page=${limit}&_fields=id,author_info,title,wbDate,jetpack_featured_media_url,link,excerpt`,
          { signal: controller.signal },
        );
        if (!rawData.ok) {
          throw new Error(`Failed to fetch blog posts: ${rawData.status}`);
        }
        const jsonData = await rawData.json();
        if (!Array.isArray(jsonData)) {
          throw new Error('API response is not an array');
        }
        setData(jsonData);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    fetchData();
    return () => {
      controller.abort();
    };
  }, [limit]);

  return { data, loading, error };
};
