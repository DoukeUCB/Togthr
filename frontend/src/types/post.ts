export interface Post {
  id: string;
  userId: string;
  username: string;
  userFullName: string;
  userAvatarUrl?: string;
  type: 'photo' | 'video' | 'code';
  contentUrl?: string; // URL for photo or video
  codeContent?: string; // Code snippet text
  codeLanguage?: string; // e.g. javascript, python, css, typescript
  caption: string;
  likes: string[]; // array of userIds
  reports: string[]; // array of userIds who reported this post
  createdAt: string;
  commentsCount: number;
}
