import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  getDoc 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { INITIAL_SEED_BOOKS } from '../data/seedBooks';
import { AdminWhitelistEntry, AppSettings } from '../types';

export const DEFAULT_SCHOOL_CLASSES = [
  'X-1', 'X-2', 'X-3', 'X-4', 'X-5', 'X-6',
  'XI-1', 'XI-2', 'XI-3', 'XI-4', 'XI-5', 'XI-6',
  'XII-1', 'XII-2', 'XII-3', 'XII-4', 'XII-5', 'XII-6'
];

export const DEFAULT_ADMIN_WHITELIST: AdminWhitelistEntry[] = [
  { 
    email: 'rizkykurniawan241105@gmail.com', 
    name: 'Super Admin / Pengembang (Rizky Kurniawan)', 
    role: 'admin', 
    addedAt: new Date().toISOString() 
  },
  { 
    email: 'admin@sekolah.sch.id', 
    name: 'Admin Perpustakaan SMAN 1 Salem', 
    role: 'admin', 
    addedAt: new Date().toISOString() 
  },
  { 
    email: 'guru@sekolah.sch.id', 
    name: 'Koordinator Guru Literasi', 
    role: 'admin', 
    addedAt: new Date().toISOString() 
  }
];

export interface SeedResult {
  success: boolean;
  booksSeeded: number;
  classesSeeded: boolean;
  settingsSeeded: boolean;
  adminsSeeded: number;
  message: string;
}

/**
 * Melakukan inisialisasi awal (seeding) otomatis / manual ke Firestore Database
 * Termasuk Koleksi Buku, Pengaturan Kelas, Jadwal Literasi, dan Akun Admin.
 */
export async function seedInitialFirestoreData(force: boolean = false): Promise<SeedResult> {
  const result: SeedResult = {
    success: true,
    booksSeeded: 0,
    classesSeeded: false,
    settingsSeeded: false,
    adminsSeeded: 0,
    message: '',
  };

  try {
    // 1. Inisialisasi Koleksi Buku ('books' dan 'buku')
    const booksSnap = await getDocs(collection(db, 'books'));
    if (booksSnap.empty || force) {
      for (const book of INITIAL_SEED_BOOKS) {
        await addDoc(collection(db, 'books'), {
          ...book,
          createdAt: new Date().toISOString(),
          status: 'published',
          isPublished: true,
        });
        result.booksSeeded++;
      }
    }

    // Juga pastikan koleksi 'buku' terisi jika Bahasa Indonesia digunakan
    const bukuSnap = await getDocs(collection(db, 'buku'));
    if (bukuSnap.empty || force) {
      for (const book of INITIAL_SEED_BOOKS) {
        await addDoc(collection(db, 'buku'), {
          ...book,
          createdAt: new Date().toISOString(),
          status: 'published',
          isPublished: true,
        });
      }
    }

    // 2. Inisialisasi Pengaturan Kelas ('school_settings/classes')
    const classesDocRef = doc(db, 'school_settings', 'classes');
    const classesSnap = await getDoc(classesDocRef);
    if (!classesSnap.exists() || force) {
      await setDoc(classesDocRef, {
        list: DEFAULT_SCHOOL_CLASSES,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      result.classesSeeded = true;
    }

    // 3. Inisialisasi Pengaturan Aplikasi & Jadwal Literasi
    const configDocRef = doc(db, 'app_settings', 'config');
    const configSnap = await getDoc(configDocRef);
    if (!configSnap.exists() || force) {
      const defaultSettings: AppSettings = {
        adminEmails: [
          'rizkykurniawan241105@gmail.com',
          'admin@sekolah.sch.id',
          'guru@sekolah.sch.id'
        ],
        classes: DEFAULT_SCHOOL_CLASSES,
        scheduleMode: 'schedule',
        isAccessOpenManual: true,
        activeDays: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
        activeStartTime: '07:00',
        activeEndTime: '08:00',
      };
      await setDoc(configDocRef, defaultSettings, { merge: true });
      result.settingsSeeded = true;
    }

    // 4. Inisialisasi Pengaturan Jadwal Literasi Spesifik ('pengaturan_aplikasi/jadwal_literasi')
    const jadwalDocRef = doc(db, 'pengaturan_aplikasi', 'jadwal_literasi');
    const jadwalSnap = await getDoc(jadwalDocRef);
    if (!jadwalSnap.exists() || force) {
      await setDoc(jadwalDocRef, {
        scheduleMode: 'schedule',
        isAccessOpenManual: true,
        activeDays: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
        activeStartTime: '07:00',
        activeEndTime: '08:00',
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    }

    // 5. Inisialisasi Whitelist Admin ('admin_whitelists')
    for (const item of DEFAULT_ADMIN_WHITELIST) {
      const key = item.email.toLowerCase().trim().replace(/[^a-zA-Z0-9]/g, '_');
      const adminDocRef = doc(db, 'admin_whitelists', key);
      const adminSnap = await getDoc(adminDocRef);
      if (!adminSnap.exists() || force) {
        await setDoc(adminDocRef, item, { merge: true });
        result.adminsSeeded++;
      }
    }

    result.message = `Inisialisasi berhasil: ${result.booksSeeded} buku ditambahkan, kelas & jadwal aktif dikonfigurasi.`;
    return result;
  } catch (err: any) {
    const errorMsg = err?.message || String(err);
    if (errorMsg.includes('permission') || errorMsg.includes('PERMISSION_DENIED')) {
      console.warn('Inisialisasi Firestore dilewati atau belum memiliki izin write. Pastikan Aturan Keamanan Firestore di Firebase Console diizinkan (allow read, write: if true;).');
      return {
        ...result,
        success: false,
        message: 'Akses Firestore terbatas. Pastikan Firestore Rules di Firebase Console sudah diizinkan.',
      };
    }
    console.warn('Peringatan saat seeding database Firebase:', errorMsg);
    return {
      ...result,
      success: false,
      message: `Gagal inisialisasi: ${errorMsg}`,
    };
  }
}
