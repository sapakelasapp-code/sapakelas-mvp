import { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState(null)
  const [pesan, setPesan] = useState('')
  const [nilaiList, setNilaiList] = useState([])
  const [siswaList, setSiswaList] = useState([])
  const [absensiList, setAbsensiList] = useState([])
  const [bayarList, setBayarList] = useState([])
  const [pengumumanList, setPengumumanList] = useState([])
  const [laporanList, setLaporanList] = useState([])
  const [auditList, setAuditList] = useState([])

  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [statusAbsensi, setStatusAbsensi] = useState('Hadir')
  const [siswaPilih, setSiswaPilih] = useState('')

  const [jenisTagihan, setJenisTagihan] = useState('SPP')
  const [nominal, setNominal] = useState('150000')
  const [siswaBayar, setSiswaBayar] = useState('')

  const [judulPengumuman, setJudulPengumuman] = useState('')
  const [isiPengumuman, setIsiPengumuman] = useState('')
  const [darurat, setDarurat] = useState(false)

  const [jenisLaporan, setJenisLaporan] = useState('Perundungan')
  const [isiLaporan, setIsiLaporan] = useState('')
  const [anonim, setAnonim] = useState(true)
  const [balasan, setBalasan] = useState({})

  useEffect(() => { cekSesi() }, [])

  async function catatAudit(aksi, kategori, detail) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from('audit_log').insert({ pelaku_id: user.id, aksi, kategori, detail })
    } catch (e) {}
  }

  async function cekSesi() {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(data)
    }
  }

  async function login(e) {
    e.preventDefault()
    setPesan('Memeriksa...')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setPesan('Login gagal: ' + error.message); return }
    const { data: profil } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
    if (!profil) {
      setPesan('Login berhasil, tapi profil belum ditemukan.')
      await supabase.auth.signOut()
      return
    }
    setProfile(profil)
    setPesan('Berhasil login sebagai ' + profil.peran)
    catatAudit('Login', 'Auth', 'Login sebagai ' + profil.peran)
  }

  async function logout() {
    await catatAudit('Logout', 'Auth', 'Logout')
    await supabase.auth.signOut()
    setProfile(null)
    setNilaiList([]); setSiswaList([]); setAbsensiList([]); setBayarList([]); setPengumumanList([]); setLaporanList([]); setAuditList([])
    setEmail(''); setPassword('')
  }

  async function cekNilai() {
    const { data, error } = await supabase.from('nilai').select('*')
    if (error) { alert('Error: ' + error.message); return }
    setNilaiList(data || [])
    alert('Jumlah nilai yang dikirim server: ' + (data?.length || 0))
  }

  async function cekSiswa() {
    const { data, error } = await supabase.from('siswa').select('*').order('nama')
    if (error) { alert('Error: ' + error.message); return }
    setSiswaList(data || [])
    if (!siswaPilih && data?.length > 0) setSiswaPilih(data[0].id)
    if (!siswaBayar && data?.length > 0) setSiswaBayar(data[0].id)
    alert('Jumlah siswa yang dikirim server: ' + (data?.length || 0))
  }

  async function cekAbsensi() {
    const { data, error } = await supabase.from('absensi').select('*, siswa:siswa_id(nama, kelas)').order('tanggal', { ascending: false })
    if (error) { alert('Error: ' + error.message); return }
    setAbsensiList(data || [])
    alert('Jumlah absensi yang dikirim server: ' + (data?.length || 0))
  }

  async function tambahAbsensi(e) {
    e.preventDefault()
    if (!siswaPilih) { alert('Pilih siswa dulu, tekan Cek Data Siswa'); return }
    const { error } = await supabase.from('absensi').insert({ siswa_id: siswaPilih, tanggal, status: statusAbsensi })
    if (error) { alert('Gagal tambah absensi: ' + error.message); return }
    await catatAudit('Tambah Absensi', 'Absensi', statusAbsensi + ' tanggal ' + tanggal)
    alert('Absensi berhasil disimpan')
    cekAbsensi()
  }

  async function konfirmasiAbsensi(id) {
    const { error } = await supabase.from('absensi').update({ dikonfirmasi_orang_tua: true }).eq('id', id)
    if (error) { alert('Gagal konfirmasi: ' + error.message); return }
    alert('Terima kasih, absensi sudah dikonfirmasi')
    cekAbsensi()
  }

  async function cekBayar() {
    const { data, error } = await supabase.from('pembayaran').select('*, siswa:siswa_id(nama, kelas)').order('created_at', { ascending: false })
    if (error) { alert('Error: ' + error.message); return }
    setBayarList(data || [])
    alert('Jumlah tagihan yang dikirim server: ' + (data?.length || 0))
  }

  async function tambahTagihan(e) {
    e.preventDefault()
    if (!siswaBayar) { alert('Pilih siswa dulu, tekan Cek Data Siswa'); return }
    const noBukti = 'INV-' + Date.now().toString().slice(-6)
    const { error } = await supabase.from('pembayaran').insert({
      siswa_id: siswaBayar, jenis_tagihan: jenisTagihan, nominal: Number(nominal), status: 'Belum Lunas', no_bukti: noBukti
    })
    if (error) { alert('Gagal tambah tagihan: ' + error.message); return }
    await catatAudit('Buat Tagihan', 'Pembayaran', jenisTagihan + ' Rp ' + nominal)
    alert('Tagihan berhasil dibuat, No. Bukti: ' + noBukti)
    cekBayar()
  }

  async function ubahStatusBayar(id, statusBaru) {
    const { error } = await supabase.from('pembayaran').update({ status: statusBaru }).eq('id', id)
    if (error) { alert('Gagal ubah status: ' + error.message); return }
    await catatAudit('Ubah Status Pembayaran', 'Pembayaran', 'Jadi ' + statusBaru)
    cekBayar()
  }

  async function cekPengumuman() {
    const { data, error } = await supabase.from('pengumuman').select('*, konfirmasi_baca(profile_id)').order('created_at', { ascending: false })
    if (error) { alert('Error: ' + error.message); return }
    setPengumumanList(data || [])
    alert('Jumlah pengumuman: ' + (data?.length || 0))
  }

  async function tambahPengumuman(e) {
    e.preventDefault()
    if (!judulPengumuman || !isiPengumuman) { alert('Isi judul dan isi pengumuman dulu'); return }
    const { error } = await supabase.from('pengumuman').insert({
      judul: judulPengumuman, isi: isiPengumuman, target: 'Semua', darurat: darurat, dibuat_oleh: profile.id
    })
    if (error) { alert('Gagal buat pengumuman: ' + error.message); return }
    await catatAudit('Buat Pengumuman', 'Pengumuman', judulPengumuman)
    alert('Pengumuman berhasil dibuat')
    setJudulPengumuman(''); setIsiPengumuman(''); setDarurat(false)
    cekPengumuman()
  }

  async function tandaiBaca(pengumumanId) {
    const { error } = await supabase.from('konfirmasi_baca').insert({ pengumuman_id: pengumumanId, profile_id: profile.id })
    if (error) { alert('Gagal tandai baca: ' + error.message); return }
    alert('Terima kasih, sudah ditandai dibaca')
    cekPengumuman()
  }

  // --- Lapor Aman ---
  async function cekLaporan() {
    const { data, error } = await supabase.from('laporan_aman').select('*, siswa:siswa_id(nama, kelas)').order('created_at', { ascending: false })
    if (error) { alert('Error: ' + error.message); return }
    setLaporanList(data || [])
    alert('Jumlah laporan yang dikirim server: ' + (data?.length || 0))
  }

  async function kirimLaporan(e) {
    e.preventDefault()
    if (!isiLaporan) { alert('Isi laporan dulu'); return }
    // Siswa / Orang Tua lapor untuk anaknya sendiri
    const siswaId = profile.anak_id
    if (!siswaId) { alert('Akun ini tidak terhubung ke siswa. Login sebagai Siswa / Orang Tua Andi.'); return }
    const { error } = await supabase.from('laporan_aman').insert({
      siswa_id: siswaId, jenis: jenisLaporan, isi: isiLaporan, anonim: anonim, status: 'Diterima'
    })
    if (error) { alert('Gagal kirim laporan: ' + error.message); return }
    await catatAudit('Kirim Lapor Aman', 'Lapor Aman', jenisLaporan)
    alert('Laporan berhasil dikirim. Terima kasih, laporanmu aman.')
    setIsiLaporan('')
    cekLaporan()
  }

  async function tanggapiLaporan(id) {
    const isiBalasan = balasan[id] || ''
    if (!isiBalasan) { alert('Isi balasan dulu'); return }
    const { error } = await supabase.from('laporan_aman').update({ balasan: isiBalasan, status: 'Ditindaklanjuti' }).eq('id', id)
    if (error) { alert('Gagal tanggapi: ' + error.message); return }
    await catatAudit('Tanggapi Lapor Aman', 'Lapor Aman', 'Laporan ' + id + ' ditindaklanjuti')
    alert('Balasan berhasil disimpan')
    cekLaporan()
  }

  async function selesaikanLaporan(id) {
    const { error } = await supabase.from('laporan_aman').update({ status: 'Selesai' }).eq('id', id)
    if (error) { alert('Gagal selesaikan: ' + error.message); return }
    cekLaporan()
  }

  // --- Audit ---
  async function cekAudit() {
    const { data, error } = await supabase.from('audit_log').select('*, pelaku:pelaku_id(nama, peran)').order('created_at', { ascending: false }).limit(50)
    if (error) { alert('Error: ' + error.message); return }
    setAuditList(data || [])
    alert('Jumlah jejak audit: ' + (data?.length || 0))
  }

  const bisaTambahAbsensi = ['Kepsek', 'Guru', 'Operator'].includes(profile?.peran)
  const bisaKonfirmasi = ['Orang Tua'].includes(profile?.peran)
  const bisaKelolaBayar = ['Kepsek', 'Bendahara', 'Operator'].includes(profile?.peran)
  const bisaBuatPengumuman = ['Kepsek', 'Guru', 'Operator'].includes(profile?.peran)
  const bisaLapor = ['Siswa', 'Orang Tua'].includes(profile?.peran)
  const bisaTanganiLaporan = ['Kepsek', 'Guru'].includes(profile?.peran)
  const bisaLihatAudit = ['Kepsek', 'Operator'].includes(profile?.peran)

  if (!profile) {
    return (
      <div style={{ maxWidth: 400, margin: '40px auto', fontFamily: 'sans-serif' }}>
        <h1>SapaKelas — Login</h1>
        <form onSubmit={login}>
          <div><label>Email</label><br />
            <input value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: 8 }} />
          </div>
          <div style={{ marginTop: 12 }}><label>Password</label><br />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: 8 }} />
          </div>
          <button type="submit" style={{ marginTop: 16, padding: '10px 20px' }}>Masuk</button>
        </form>
        <p>{pesan}</p>
        <p style={{ fontSize: 12, color: '#666' }}>
          Akun uji: kepsek / guru / bendahara / operator / siswa / orangtua @sapakelas.sch.id — password demo12345
        </p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>Halo, {profile.nama}</h1>
      <p>Peran: {profile.peran}</p>
      <p>Email: {profile.email}</p>
      <button onClick={logout}>Keluar</button>
      <button onClick={cekNilai} style={{ marginLeft: 12 }}>Cek Nilai</button>
      <button onClick={cekSiswa} style={{ marginLeft: 12 }}>Cek Data Siswa</button>
      <button onClick={cekAbsensi} style={{ marginLeft: 12 }}>Cek Absensi</button>
      <button onClick={cekBayar} style={{ marginLeft: 12 }}>Cek Pembayaran</button>
      <button onClick={cekPengumuman} style={{ marginLeft: 12 }}>Cek Pengumuman</button>
      <button onClick={cekLaporan} style={{ marginLeft: 12 }}>Cek Lapor Aman</button>
      {bisaLihatAudit && <button onClick={cekAudit} style={{ marginLeft: 12 }}>Cek Audit Log</button>}

      {nilaiList.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3>Nilai:</h3>
          {nilaiList.map(n => <p key={n.id}>{n.mapel} — Nilai Akhir: {n.nilai_akhir}</p>)}
        </div>
      )}

      {siswaList.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3>Data Siswa:</h3>
          {siswaList.map(s => <p key={s.id}>{s.nama} — {s.nisn} — {s.kelas}</p>)}
        </div>
      )}

      {bisaTambahAbsensi && (
        <div style={{ marginTop: 24, border: '1px solid #ddd', padding: 16 }}>
          <h3>Tambah Absensi</h3>
          <form onSubmit={tambahAbsensi}>
            <select value={siswaPilih} onChange={e => setSiswaPilih(e.target.value)} style={{ width: '100%', padding: 8 }}>
              {siswaList.map(s => <option key={s.id} value={s.id}>{s.nama} — {s.kelas}</option>)}
            </select>
            <div style={{ marginTop: 12 }}>
              <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} style={{ padding: 8 }} />
              <select value={statusAbsensi} onChange={e => setStatusAbsensi(e.target.value)} style={{ padding: 8, marginLeft: 8 }}>
                <option>Hadir</option><option>Alpa</option><option>Izin</option><option>Sakit</option><option>Telat</option>
              </select>
            </div>
            <button type="submit" style={{ marginTop: 12, padding: '10px 20px' }}>Simpan Absensi</button>
          </form>
        </div>
      )}

      {absensiList.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3>Absensi:</h3>
          {absensiList.map(a => (
            <p key={a.id}>
              {a.tanggal} — {a.siswa?.nama} — {a.status} — {a.dikonfirmasi_orang_tua ? '✅ Sudah' : '⏳ Belum'}
              {bisaKonfirmasi && !a.dikonfirmasi_orang_tua && (
                <button onClick={() => konfirmasiAbsensi(a.id)} style={{ marginLeft: 8 }}>Konfirmasi</button>
              )}
            </p>
          ))}
        </div>
      )}

      {bisaKelolaBayar && (
        <div style={{ marginTop: 24, border: '1px solid #ddd', padding: 16 }}>
          <h3>Buat Tagihan</h3>
          <form onSubmit={tambahTagihan}>
            <select value={siswaBayar} onChange={e => setSiswaBayar(e.target.value)} style={{ width: '100%', padding: 8 }}>
              {siswaList.map(s => <option key={s.id} value={s.id}>{s.nama} — {s.kelas}</option>)}
            </select>
            <div style={{ marginTop: 12 }}>
              <select value={jenisTagihan} onChange={e => setJenisTagihan(e.target.value)} style={{ padding: 8 }}>
                <option>SPP</option><option>Uang Buku</option><option>Kegiatan</option><option>Seragam</option>
              </select>
              <input value={nominal} onChange={e => setNominal(e.target.value)} style={{ padding: 8, marginLeft: 8, width: 140 }} />
            </div>
            <button type="submit" style={{ marginTop: 12, padding: '10px 20px' }}>Buat Tagihan</button>
          </form>
        </div>
      )}

      {bayarList.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3>Pembayaran:</h3>
          {bayarList.map(b => (
            <p key={b.id}>{b.no_bukti} — {b.siswa?.nama} — {b.jenis_tagihan} — Rp {Number(b.nominal).toLocaleString('id-ID')} — {b.status}
              {bisaKelolaBayar && b.status !== 'Lunas' && (
                <button onClick={() => ubahStatusBayar(b.id, 'Lunas')} style={{ marginLeft: 8 }}>Tandai Lunas</button>
              )}
            </p>
          ))}
        </div>
      )}

      {bisaBuatPengumuman && (
        <div style={{ marginTop: 24, border: '1px solid #ddd', padding: 16 }}>
          <h3>Buat Pengumuman</h3>
          <form onSubmit={tambahPengumuman}>
            <input value={judulPengumuman} onChange={e => setJudulPengumuman(e.target.value)} placeholder="Judul pengumuman" style={{ width: '100%', padding: 8 }} />
            <textarea value={isiPengumuman} onChange={e => setIsiPengumuman(e.target.value)} placeholder="Isi pengumuman" style={{ width: '100%', padding: 8, marginTop: 8 }} />
            <label style={{ display: 'block', marginTop: 8 }}>
              <input type="checkbox" checked={darurat} onChange={e => setDarurat(e.target.checked)} /> Pengumuman Darurat
            </label>
            <button type="submit" style={{ marginTop: 12, padding: '10px 20px' }}>Kirim Pengumuman</button>
          </form>
        </div>
      )}

      {pengumumanList.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3>Pengumuman:</h3>
          {pengumumanList.map(p => {
            const sudahBaca = (p.konfirmasi_baca || []).some(k => k.profile_id === profile.id)
            return (
              <div key={p.id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 12 }}>
                <b>{p.darurat ? '🚨 ' : ''}{p.judul}</b>
                <p>{p.isi}</p>
                <p style={{ fontSize: 12, color: '#666' }}>Sudah dibaca oleh {p.konfirmasi_baca?.length || 0} orang</p>
                {!sudahBaca
                  ? <button onClick={() => tandaiBaca(p.id)}>Saya Sudah Baca</button>
                  : <span>✅ Sudah dibaca</span>}
              </div>
            )
          })}
        </div>
      )}

      {bisaLapor && (
        <div style={{ marginTop: 24, border: '2px solid #f59e0b', padding: 16 }}>
          <h3>🔒 Lapor Aman — Laporanmu dirahasiakan</h3>
          <p style={{ fontSize: 12, color: '#666' }}>Hanya Kepsek / Guru yang menangani yang bisa membaca. Bendahara / Operator tidak bisa.</p>
          <form onSubmit={kirimLaporan}>
            <select value={jenisLaporan} onChange={e => setJenisLaporan(e.target.value)} style={{ width: '100%', padding: 8 }}>
              <option>Perundungan</option><option>Kekerasan</option><option>Pelecehan</option><option>Lainnya</option>
            </select>
            <textarea value={isiLaporan} onChange={e => setIsiLaporan(e.target.value)} placeholder="Ceritakan apa yang terjadi... kamu aman." style={{ width: '100%', padding: 8, marginTop: 8 }} />
            <label style={{ display: 'block', marginTop: 8 }}>
              <input type="checkbox" checked={anonim} onChange={e => setAnonim(e.target.checked)} /> Kirim sebagai Anonim
            </label>
            <button type="submit" style={{ marginTop: 12, padding: '10px 20px' }}>Kirim Laporan Aman</button>
          </form>
        </div>
      )}

      {laporanList.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3>Lapor Aman:</h3>
          {laporanList.map(l => (
            <div key={l.id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 12 }}>
              <b>{l.jenis} — {l.status}</b>
              <p>{l.anonim ? '(Anonim) ' : ''}{l.isi}</p>
              <p style={{ fontSize: 12, color: '#666' }}>Pelapor: {l.anonim ? 'Disembunyikan' : (l.siswa?.nama || '-')}</p>
              {l.balasan && <p><b>Balasan Kepsek / Guru:</b> {l.balasan}</p>}
              {bisaTanganiLaporan && (
                <div>
                  <input
                    value={balasan[l.id] || ''}
                    onChange={e => setBalasan({ ...balasan, [l.id]: e.target.value })}
                    placeholder="Tulis balasan / tindakan..."
                    style={{ width: '100%', padding: 8 }}
                  />
                  <button onClick={() => tanggapiLaporan(l.id)} style={{ marginTop: 8 }}>Kirim Balasan</button>
                  {l.status !== 'Selesai' && (
                    <button onClick={() => selesaikanLaporan(l.id)} style={{ marginLeft: 8 }}>Tandai Selesai</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {bisaLihatAudit && (
        <div style={{ marginTop: 24, border: '1px solid #ddd', padding: 16 }}>
          <h3>Jejak Audit (Kepsek / Operator)</h3>
          <p style={{ fontSize: 12, color: '#666' }}>Semua aksi penting tercatat di sini.</p>
          {auditList.length === 0 && <p style={{ fontSize: 12 }}>Tekan Cek Audit Log untuk melihat.</p>}
          {auditList.map(a => (
            <p key={a.id} style={{ fontSize: 13 }}>
              {new Date(a.created_at).toLocaleString('id-ID')} — {a.pelaku?.nama || '-'} ({a.pelaku?.peran || '-'}) — {a.aksi} — {a.detail || ''}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}