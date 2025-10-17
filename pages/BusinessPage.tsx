import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { MOCK_BUSINESSES } from '../constants';
import Avatar from '../components/ui/Avatar';
import PostCard from '../components/posts/PostCard';
import { Post } from '../types';
import CommentModal from '../components/posts/CommentModal';
import { useLocalization } from '../context/LocalizationContext';

const BusinessPage: React.FC = () => {
    // In a real app, you'd fetch business data based on the ID.
    const { id } = useParams();
    const { t } = useLocalization();
    const business = MOCK_BUSINESSES[0];
    const [commentingPost, setCommentingPost] = useState<Post | null>(null);

    if (!business) {
        return <div className="text-center p-8">{t('businessPage.notFound')}</div>;
    }

    return (
        <>
            <div>
                <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-gray-200 dark:border-slate-700">
                    <div className="flex flex-col md:flex-row items-center">
                        <Avatar src={business.avatar} alt={business.name} size="lg" />
                        <div className="md:ml-8 mt-4 md:mt-0 text-center md:text-left">
                            <h1 className="text-3xl font-bold">{business.name}</h1>
                            <p className="text-accent font-semibold">{business.category}</p>
                            <p className="text-gray-500 dark:text-slate-400 mt-2 max-w-md">{business.description}</p>
                            <div className="mt-4 space-x-2">
                                <button className="bg-accent hover:bg-accent-hover text-white font-semibold py-2 px-4 rounded-md">Follow</button>
                                <button className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-md">Message</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    <h2 className="text-2xl font-bold mb-4">{t('businessPage.latestPosts')}</h2>
                    {/* FIX: Added onCommentClick prop to PostCard to enable commenting functionality. */}
                    <div className="space-y-6">
                        {business.posts.map(post => (
                            <PostCard key={post.id} post={post} onCommentClick={setCommentingPost} />
                        ))}
                    </div>
                </div>
            </div>
            {commentingPost && (
                <CommentModal
                  post={commentingPost}
                  onClose={() => setCommentingPost(null)}
                />
            )}
        </>
    );
};

export default BusinessPage;