import Link from 'next/link';
import { Post, User, Comment, PostPageProps } from '@/types';

// تابع برای تولید مسیرهای استاتیک
export async function generateStaticParams(): Promise<Array<{ id: string }>> {
  // تولید ۲۰ پست اول به صورت استاتیک
  const posts = await fetch('https://dummyjson.com/posts?limit=20').then((res) => res.json());
  
  return posts.posts.map((post: Post) => ({
    id: post.id.toString(),
  }));
}

// تابع برای دریافت داده‌های پست
async function getPostData(id: string): Promise<{ post: Post; user: User | null; comments: Comment[] }> {
  const [postRes, commentsRes] = await Promise.all([
    fetch(`https://dummyjson.com/posts/${id}`, { 
      next: { revalidate: 60 } 
    }),
    fetch(`https://dummyjson.com/posts/${id}/comments`, { 
      next: { revalidate: 60 } 
    })
  ]);

  if (!postRes.ok) {
    throw new Error('Failed to fetch post');
  }

  const post: Post = await postRes.json();
  
  // دریافت اطلاعات کاربر
  let user: User | null = null;
  try {
    const userRes = await fetch(`https://dummyjson.com/users/${post.userId}`, {
      next: { revalidate: 60 }
    });
    if (userRes.ok) {
      user = await userRes.json();
    }
  } catch (error) {
    console.error('Error fetching user:', error);
  }

  let comments: Comment[] = [];
  try {
    const commentsData = commentsRes.ok ? await commentsRes.json() : { comments: [] };
    comments = commentsData.comments || [];
  } catch (error) {
    console.error('Error fetching comments:', error);
  }

  return {
    post,
    user,
    comments
  };
}

export default async function PostDetail({ params }: PostPageProps) {
  const { id } = params;
  
  try {
    const { post, user, comments } = await getPostData(id);

    return (
      <div className="container mx-auto px-4 py-8">
        <Link 
          href="/"
          className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
        >
          <span>←</span>
          بازگشت به صفحه اصلی
        </Link>
        
        <article className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h1 className="text-3xl font-bold mb-4 text-gray-800">{post.title}</h1>
          
          <div className="flex flex-wrap gap-4 mb-6 text-sm text-gray-600">
            {user && (
              <span className="flex items-center gap-1">
                <span className="text-gray-400">👤</span>
                نویسنده: {user.firstName} {user.lastName}
              </span>
            )}
            <span className="flex items-center gap-1">
              <span className="text-gray-400">👁️</span>
              بازدید: {post.reactions?.views || 0}
            </span>
            <span className="flex items-center gap-1">
              <span className="text-gray-400">👍</span>
              لایک: {post.reactions?.likes || 0}
            </span>
            <span className="flex items-center gap-1">
              <span className="text-gray-400">👎</span>
              دیسلایک: {post.reactions?.dislikes || 0}
            </span>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag: string, index: number) => (
              <span 
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
          
          <div className="prose max-w-none mb-8">
            <p className="text-gray-700 leading-8 whitespace-pre-line text-justify">
              {post.body}
            </p>
          </div>
          
          <div className="border-t pt-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">
              نظرات ({comments.length})
            </h2>
            <div className="space-y-4">
              {comments.length > 0 ? (
                comments.map((comment: Comment) => (
                  <div key={comment.id} className="bg-gray-50 p-4 rounded-lg border-0 shadow-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-800">{comment.user.username}</span>
                      <span className="text-sm text-gray-500">
                        {new Date(comment.postedAt).toLocaleDateString('fa-IR')}
                      </span>
                    </div>
                    <p className="text-gray-700 leading-6">{comment.body}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-3xl mb-2">💬</div>
                  <p className="text-gray-600">هنوز نظری ثبت نشده است.</p>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    );
  } catch (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Link 
          href="/"
          className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
        >
          <span>←</span>
          بازگشت به صفحه اصلی
        </Link>
        <div className="text-center py-12">
          <div className="text-red-500 text-5xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">خطا در بارگذاری پست</h2>
          <p className="text-gray-600">پست مورد نظر یافت نشد یا خطایی در دریافت اطلاعات رخ داده است.</p>
        </div>
      </div>
    );
  }
}

// متادیتا برای SEO
export async function generateMetadata({ params }: PostPageProps) {
  try {
    const { post } = await getPostData(params.id);
    return {
      title: `${post.title} | وبلاگ ساده`,
      description: post.body.substring(0, 160) + '...',
    };
  } catch (error) {
    return {
      title: 'پست یافت نشد | وبلاگ ساده',
      description: 'پست مورد نظر وجود ندارد',
    };
  }
}