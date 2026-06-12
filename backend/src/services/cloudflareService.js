import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';

let s3Client = null;
const getS3Client = () => {
  if (s3Client) return s3Client;
  if (
    process.env.APP_R2_ENDPOINT &&
    process.env.APP_R2_ACCESS_KEY_ID &&
    process.env.APP_R2_SECRET_ACCESS_KEY
  ) {
    s3Client = new S3Client({
      endpoint: process.env.APP_R2_ENDPOINT,
      region: 'auto',
      credentials: {
        accessKeyId: process.env.APP_R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.APP_R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
};

export const cloudflareService = {
  async uploadFile(file) {
    if (!file) {
      throw new Error('No se ha proporcionado ningún archivo para subir.');
    }

    const client = getS3Client();
    const isR2Enabled = 
      process.env.APP_R2_UPLOAD_ENABLED === 'true' && 
      client && 
      process.env.APP_R2_BUCKET;

    if (isR2Enabled) {
      try {
        const fileExtension = file.originalname.split('.').pop() || 'jpg';
        const uniqueKey = `${crypto.randomBytes(16).toString('hex')}-${Date.now()}.${fileExtension}`;

        const params = {
          Bucket: process.env.APP_R2_BUCKET,
          Key: uniqueKey,
          Body: file.buffer,
          ContentType: file.mimetype,
        };

        const command = new PutObjectCommand(params);
        await client.send(command);

        const publicBase = (process.env.APP_R2_PUBLIC_BASE_URL || '').replace(/\/$/, '');
        if (publicBase) {
          return `${publicBase}/${uniqueKey}`;
        } else {
          return `${process.env.APP_R2_ENDPOINT}/${process.env.APP_R2_BUCKET}/${uniqueKey}`;
        }
      } catch (error) {
        console.error('Error al subir archivo a Cloudflare R2:', error);
        throw new Error('Error al subir el archivo al almacenamiento R2: ' + error.message);
      }
    }

    console.log('Cloudflare R2 no configurado en .env. Usando URL de recurso de prueba.');
    const isVideo = file.mimetype.startsWith('video/');
    
    if (isVideo) {
      return 'https://www.w3schools.com/html/mov_bbb.mp4';
    } else {
      const randomId = Math.floor(Math.random() * 1000);
      return `https://picsum.photos/id/${randomId}/800/800`;
    }
  }
};
export default cloudflareService;
