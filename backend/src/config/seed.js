import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Post from '../models/Post.js';
import connectDB from './db.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Limpiar datos existentes
    await User.deleteMany({});
    await Post.deleteMany({});
    console.log('Base de datos limpiada con éxito.');

    // Crear Administrador
    const admin = new User({
      username: 'admin',
      email: 'admin@togthr.com',
      fullName: 'Administrador General',
      password: 'admin123', // Se hashea en pre-save
      role: 'Administrador',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
      bio: 'Cuenta oficial de administración para moderación de contenido y soporte técnico.',
    });
    await admin.save();

    // Crear Usuario A (Buen comportamiento)
    const userA = new User({
      username: 'carlos_dev',
      email: 'carlos@togthr.com',
      fullName: 'Carlos Mendoza',
      password: 'user123',
      role: 'Usuario',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
      bio: 'Desarrollador Full Stack. Apasionado por React, Node y el buen café ☕.',
    });
    await userA.save();

    // Crear Usuario B (Usuario infractor para pruebas de suspensión)
    const userB = new User({
      username: 'spammer_99',
      email: 'spammer@togthr.com',
      fullName: 'John Doe',
      password: 'user123',
      role: 'Usuario',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
      bio: 'Publicando ofertas increíbles de criptomonedas y links sospechosos.',
    });
    await userB.save();

    // Crear posts de Carlos (Normales)
    await Post.create({
      userId: userA._id,
      type: 'photo',
      contentUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
      caption: 'Mi espacio de desarrollo hoy. Diseñando el frontend en React con CSS esmerilado.',
      likes: [admin._id],
    });

    await Post.create({
      userId: userA._id,
      type: 'code',
      codeLanguage: 'typescript',
      codeContent: `// Tipo de usuario en TypeScript\nexport type UserRole = 'Administrador' | 'Usuario';\n\nexport interface User {\n  id: string;\n  username: string;\n  role: UserRole;\n  isSuspended: boolean;\n}`,
      caption: 'Resaltando tipos en TypeScript. Simple y tipado.',
      likes: [userB._id],
    });

    // Crear posts reportados para John Doe (User B) para detonar la regla de negocio.
    // La regla dice: suspensión elegible si totalReports >= 10 en más de 2 posts (mínimo 3 posts).
    
    // Post B1: 4 reportes
    await Post.create({
      userId: userB._id,
      type: 'photo',
      contentUrl: 'https://images.unsplash.com/photo-1621508654686-809f23efdabc?auto=format&fit=crop&w=800&q=80',
      caption: '¡GANA BITCOINS GRATIS HACIENDO CLICK EN EL ENLACE DE MI PERFIL YA MISMO!',
      likes: [],
      reports: [
        { reportedBy: userA._id, reason: 'Spam molesto y estafa' },
        { reportedBy: admin._id, reason: 'Enlace sospechoso' },
        { reportedBy: new mongoose.Types.ObjectId(), reason: 'Bot automatizado' },
        { reportedBy: new mongoose.Types.ObjectId(), reason: 'Contenido no deseado' },
      ],
    });

    // Post B2: 3 reportes
    await Post.create({
      userId: userB._id,
      type: 'video',
      contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      caption: 'Película completa descargada ilegalmente gratis sin acortadores',
      likes: [],
      reports: [
        { reportedBy: userA._id, reason: 'Derechos de autor / Copyright' },
        { reportedBy: admin._id, reason: 'Contenido protegido robado' },
        { reportedBy: new mongoose.Types.ObjectId(), reason: 'Piratería' },
      ],
    });

    // Post B3: 3 reportes
    // Total reportes acumulados = 4 + 3 + 3 = 10 reportes en 3 posts distintos (Cumple criterio)
    await Post.create({
      userId: userB._id,
      type: 'code',
      codeLanguage: 'javascript',
      codeContent: `while(true) {\n  // Bucle infinito malicioso\n  alert("SU SISTEMA TIENE UN VIRUS, LLAME AL SOPORTE");\n}`,
      caption: 'Script de JS para congelar el navegador de tus enemigos jajaja',
      likes: [],
      reports: [
        { reportedBy: userA._id, reason: 'Código malicioso y dañino' },
        { reportedBy: admin._id, reason: 'Phishing / Malware' },
        { reportedBy: new mongoose.Types.ObjectId(), reason: 'Código potencialmente peligroso' },
      ],
    });

    console.log('---------------------------------------------------------');
    console.log('¡BASE DE DATOS SEMBRADA CON ÉXITO!');
    console.log('Cuentas creadas para pruebas:');
    console.log('1. Administrador:');
    console.log('   - Email: admin@togthr.com');
    console.log('   - Password: admin123');
    console.log('2. Usuario Regular (Comportamiento correcto):');
    console.log('   - Email: carlos@togthr.com');
    console.log('   - Password: user123');
    console.log('3. Usuario Infractor (Elegible para suspensión inmediata):');
    console.log('   - Email: spammer@togthr.com');
    console.log('   - Password: user123');
    console.log('   (Tiene 10 reportes en 3 posts distintos. Cumple la regla)');
    console.log('---------------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('Error al sembrar datos iniciales:', error.message);
    process.exit(1);
  }
};

seedData();
