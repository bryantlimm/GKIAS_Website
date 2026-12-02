'use client';

import React, { useEffect, useRef, useState } from 'react';
import { db, storage } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

const bannerDocRef = doc(db, 'settings', 'bannerSection');

export default function BannerEditor() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const loadBanner = async () => {
      try {
        const snapshot = await getDoc(bannerDocRef);
        if (snapshot.exists()) {
          const data = snapshot.data();
          const urls = data.imageUrls;
          setImageUrls(Array.isArray(urls) ? urls : []);
          setTitle(typeof data.title === 'string' ? data.title : '');
          setDescription(typeof data.description === 'string' ? data.description : '');
        }
      } catch (error) {
        console.error(error);
        setMessage({ type: 'error', text: 'Gagal memuat banner.' });
      } finally {
        setLoading(false);
      }
    };
    loadBanner();
  }, []);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setMessage(null);

    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const storageRef = ref(storage, `banner_images/${Date.now()}_${i}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        uploadedUrls.push(await getDownloadURL(snapshot.ref));
      }
      setImageUrls((current) => [...current, ...uploadedUrls]);
      setMessage({ type: 'success', text: `${uploadedUrls.length} foto berhasil diunggah.` });
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'Gagal mengunggah foto banner.' });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= imageUrls.length) return;

    setImageUrls((current) => {
      const reordered = [...current];
      [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
      return reordered;
    });
  };

  const removePhoto = (index: number) => {
    setImageUrls((current) => current.filter((_, photoIndex) => photoIndex !== index));
  };

  const saveBanner = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await setDoc(bannerDocRef, { title, description, imageUrls }, { merge: true });
      setMessage({ type: 'success', text: 'Urutan banner berhasil disimpan.' });
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'Gagal menyimpan banner.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p style={{ color: '#94a3b8' }}>Memuat banner...</p>;

  return (
    <div style={{ fontFamily: "'Nunito', sans-serif" }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: '#1e293b' }}>Banner Utama</h2>
        <p style={{ margin: '5px 0 0', fontSize: 13, color: '#94a3b8' }}>
          Foto akan ditampilkan sebagai carousel di bawah hero section.
        </p>
        <p style={{ margin: '5px 0 0', fontSize: 13, color: '#94a3b8' }}>
          Kalo ga ada foto section nya ilang jadi kl lagi ga ada event apa2 di kosongin aja yak thx
        </p>
      </div>

      {message && (
        <div style={{
          marginBottom: 16, padding: '10px 12px', borderRadius: 8,
          background: message.type === 'success' ? '#f0fdf4' : '#fff5f5',
          color: message.type === 'success' ? '#16a34a' : '#dc2626',
          fontSize: 13, fontWeight: 700,
        }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gap: 12, marginBottom: 18 }}>
        <label style={{ display: 'grid', gap: 6, color: '#64748b', fontSize: 12, fontWeight: 700 }}>
          JUDUL BANNER
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Masukkan judul banner"
            style={{ width: '100%', boxSizing: 'border-box', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: 13, color: '#1e293b' }}
          />
        </label>

        <label style={{ display: 'grid', gap: 6, color: '#64748b', fontSize: 12, fontWeight: 700 }}>
          DESKRIPSI BANNER
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Masukkan deskripsi banner"
            rows={4}
            style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: 13, color: '#1e293b', fontFamily: 'inherit' }}
          />
        </label>
      </div>

      <div
        onClick={() => !uploading && inputRef.current?.click()}
        style={{
          border: '2px dashed #cbd5e1', borderRadius: 12, padding: '24px 16px',
          textAlign: 'center', cursor: uploading ? 'not-allowed' : 'pointer',
          background: '#f8fafc', marginBottom: 16,
        }}
      >
        <p style={{ margin: 0, fontWeight: 700, color: '#64748b', fontSize: 13 }}>
          {uploading ? 'Mengunggah foto...' : 'Klik untuk memilih satu atau beberapa foto'}
        </p>
        <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: 11 }}>PNG, JPG, atau WebP</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(event) => uploadFiles(event.target.files)}
      />

      {imageUrls.length === 0 ? (
        <p style={{ color: '#94a3b8', fontSize: 13, margin: '20px 0' }}>
          Belum ada foto banner. Banner tetap ditampilkan jika judul atau deskripsi diisi.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {imageUrls.map((url, index) => (
            <div
              key={`${url}-${index}`}
              style={{
                display: 'grid', gridTemplateColumns: '110px 1fr auto', alignItems: 'center', gap: 12,
                border: '1px solid #e2e8f0', borderRadius: 10, padding: 8, background: '#fff',
              }}
            >
              <img src={url} alt={`Banner ${index + 1}`} style={{ width: '110px', height: '68px', objectFit: 'cover', borderRadius: 7 }} />
              <div>
                <strong style={{ display: 'block', color: '#334155', fontSize: 13 }}>Banner {index + 1}</strong>
                <span style={{ color: '#94a3b8', fontSize: 11 }}>{index === 0 ? 'Ditampilkan pertama' : `Urutan ${index + 1}`}</span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" disabled={index === 0} onClick={() => movePhoto(index, -1)} style={{ width: 32, height: 32, border: '1px solid #e2e8f0', borderRadius: 7, background: '#fff', cursor: index === 0 ? 'not-allowed' : 'pointer' }}>↑</button>
                <button type="button" disabled={index === imageUrls.length - 1} onClick={() => movePhoto(index, 1)} style={{ width: 32, height: 32, border: '1px solid #e2e8f0', borderRadius: 7, background: '#fff', cursor: index === imageUrls.length - 1 ? 'not-allowed' : 'pointer' }}>↓</button>
                <button type="button" onClick={() => removePhoto(index)} style={{ width: 32, height: 32, border: 'none', borderRadius: 7, background: '#fee2e2', color: '#dc2626', cursor: 'pointer' }}>×</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #e8ecf0' }}>
        <button
          type="button"
          disabled={saving || uploading}
          onClick={saveBanner}
          style={{
            border: 'none', borderRadius: 8, background: '#3b5bdb', color: '#fff',
            padding: '10px 18px', fontWeight: 700, fontSize: 13,
            cursor: saving || uploading ? 'not-allowed' : 'pointer',
            opacity: saving || uploading ? 0.65 : 1,
          }}
        >
          {saving ? 'Menyimpan...' : 'Simpan Banner'}
        </button>
      </div>
    </div>
  );
}
