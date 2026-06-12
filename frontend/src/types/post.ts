export interface Post {
  id: string;
  userId: string;
  username: string;
  userFullName: string;
  userAvatarUrl?: string;
  type: 'photo' | 'video' | 'code';
  contentUrl?: string;
  codeContent?: string;
  codeLanguage?: string;
  caption: string;
  likes: string[];
  reports: string[];
  createdAt: string;
  commentsCount: number;
}
