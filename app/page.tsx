'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Post, PostsResponse, SearchParams } from '@/types';

// تابع برای دریافت پست‌ها
async function getPosts(limit: number = 5, skip: number = 0): Promise<PostsResponse> {
  const res = await fetch(`https://dummyjson.com/posts?limit=${limit}&skip=${skip}`, {
    next: { revalidate: 60 }
  });
  if (!res.ok) throw new Error('Failed to fetch data');
  return res.json();
}

// تابع برای جستجو
async function searchPosts(query: string): Promise<PostsResponse> {
  const res = await fetch(`https://dummyjson.com/posts/search?q=${query}`, {
    next: { revalidate: 60 }
  });
  if (!res.ok) throw new Error('Failed to search posts');
  return res.json();
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1');
  const q = searchParams.get('q') || '';

  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>(q);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPosts();
  }, [page, q]);

  async function loadPosts(): Promise<void> {
    setIsLoading(true);
    setError(null);
    try {
      let data: PostsResponse;
      if (q) {
        // حالت جستجو
        data = await searchPosts(q);
      } else {
        // حالت عادی با صفحه‌بندی
        const skip = (page - 1) * 5;
        data = await getPosts(5, skip);
      }
      setPosts(data.posts);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطایی رخ داده است');
      console.error('Error loading posts:', err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSearch = (e: React.FormEvent): void => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push('/');
    }
  };

  const handlePageChange = (newPage: number): void => {
    router.push(`/?page=${newPage}`);
  };

  const totalPages = Math.ceil(total / 5);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8">
          <div className="text-red-600 text-xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-red-600">خطا در بارگذاری</h2>
          <p className="text-gray-600 mt-2">{error}</p>
          <button
            onClick={loadPosts}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">وبلاگ ما</h1>
      
      {/* بخش جستجو */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در پست ها..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? '...' : 'جستجو'}
          </button>
        </form>
        {q && (
          <div className="mt-2 flex items-center gap-2">
            <span className="text-gray-600">نتایج جستجو برای: "{q}"</span>
            <button 
              onClick={() => {
                setSearchQuery('');
                router.push('/');
              }}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              (پاک کردن جستجو)
            </button>
          </div>
        )}
      </div>

      {/* لیست پست ها */}
      <div className="grid gap-6">
        {posts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-4">📝</div>
            <p className="text-gray-600">پستی یافت نشد.</p>
          </div>
        ) : (
          posts.map((post) => (
            <article 
              key={post.id} 
              className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow"
            >
              <h2 className="text-2xl font-semibold mb-3 text-gray-800">{post.title}</h2>
              <p className="text-gray-600 mb-4 leading-relaxed">
                {post.body.split(' ').slice(0, 30).join(' ')}...
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.slice(0, 3).map((tag, index) => (
                  <span 
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>👁️ {post.reactions.views || 0}</span>
                  <span>👍 {post.reactions.likes}</span>
                  <span>👎 {post.reactions.dislikes}</span>
                </div>
                <Link 
                  href={`/posts/${post.id}`}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  مطالعه بیشتر
                </Link>
              </div>
            </article>
          ))
        )}
      </div>

      {/* صفحه بندی (فقط زمانی که جستجو نکرده‌ایم) */}
      {!q && totalPages > 1 && (
        <div className="flex justify-center mt-8 gap-2">
          {page > 1 && (
            <button
              onClick={() => handlePageChange(page - 1)}
              className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              disabled={isLoading}
            >
              قبلی
            </button>
          )}
          
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            let pageNum: number;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (page <= 3) {
              pageNum = i + 1;
            } else if (page >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = page - 2 + i;
            }

            return (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                className={`px-4 py-2 rounded-md transition-colors ${
                  pageNum === page
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
                disabled={isLoading}
              >
                {pageNum}
              </button>
            );
          })}
          
          {page < totalPages && (
            <button
              onClick={() => handlePageChange(page + 1)}
              className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              disabled={isLoading}
            >
              بعدی
            </button>
          )}
        </div>
      )}
    </div>
  );
}