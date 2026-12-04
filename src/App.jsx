// SapaKelas MVP - App.jsx PREMIUM - Versi Supabase
// File: src/App.jsx (timpa file lama dengan file ini)
// Cara pakai:
// 1. Unduh file ini, ganti namanya jadi App.jsx
// 2. Timpa src/App.jsx di VS Code
// 3. Pastikan .env berisi VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (key BARU)
// 4. Pastikan .gitignore berisi .env
// 5. git add src/App.jsx -> commit -> push -> tunggu Vercel Ready
// PENTING: Tampilan premium ini HANYA tampilan. Kunci peran sebenarnya ada di RLS Supabase.
// Pastikan RLS = ON di semua tabel, Sign up = OFF, Confirm Email = ON.

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://vzagzdrfgrllngjwkobi.supabase.co"
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_fUe6xnLXC8zBrX3Fdl_k2A_2gGqbuq-"
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// ---------- PREMIUM DESIGN SYSTEM ----------
const C = {
  bg:'#f1f5f9', card:'#ffffff', border:'#e2e8f0', text:'#0f172a', muted:'#64748b',
  primary:'#1e3a8a', primary2:'#1d4ed8', accent:'#dbeafe', softBlue:'#eff6ff',
  green:'#15803d', greenBg:'#f0fdf4', amber:'#b45309', amberBg:'#fffbeb',
  red:'#b91c1c', redBg:'#fef2f2', purple:'#7c3aed', purpleBg:'#f5f3ff',
  shadow:'0 4px 20px rgba(15,23,42,0.06)', shadowLg:'0 10px 30px rgba(15,23,42,0.08)',
}
const S = {
  page:{ fontFamily:"Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif", background:C.bg, minHeight:'100vh', color:C.text },
  header:{ background:'#fff', borderBottom:`1px solid ${C.border}`, position:'sticky', top:0, zIndex:10, boxShadow:'0 2px 12px rgba(15,23,42,0.04)' },
  headerIn:{ maxWidth:1160, margin:'0 auto', padding:'14px 20px', display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap' },
  logo:{ display:'flex', gap:12, alignItems:'center' },
  logoMark:{ width:42, height:42, borderRadius:12, background:C.primary, color:'#fff', display:'grid', placeItems:'center', fontWeight:800, fontSize:20, boxShadow:'0 4px 14px rgba(30,58,138,0.35)' },
  nav:{ maxWidth:1160, margin:'0 auto', padding:'14px 20px 0', display:'flex', gap:8, flexWrap:'wrap' },
  navBtn:(a)=>({ padding:'9px 16px', borderRadius:999, border:`1px solid ${a?C.primary:C.border}`, background:a?C.primary:'#fff', color:a?'#fff':C.text, fontWeight:600, cursor:'pointer', fontSize:14 }),
  main:{ maxWidth:1160, margin:'0 auto', padding:'18px 20px 40px' },
  card:{ background:C.card, border:`1px solid ${C.border}`, borderRadius:16, boxShadow:C.shadow, padding:18 },
  h2:{ margin:'0 0 6px', fontSize:22, letterSpacing:-0.3 },
  sub:{ color:C.muted, fontSize:14, margin:'0 0 14px' },
  btnPrimary:{ padding:'10px 16px', borderRadius:12, border:0, background:C.primary, color:'#fff', fontWeight:700, cursor:'pointer' },
  btnGhost:{ padding:'10px 14px', borderRadius:12, border:`1px solid ${C.border}`, background:'#fff', fontWeight:600, cursor:'pointer' },
  btnDanger:{ padding:'8px 12px', borderRadius:10, border:0, background:'#fef2f2', color:C.red, fontWeight:600, cursor:'pointer' },
  input:{ width:'100%', padding:'11px 12px', borderRadius:12, border:`1px solid ${C.border}`, fontSize:14, boxSizing:'border-box' },
  select:{ padding:'10px 12px', borderRadius:12, border:`1px solid ${C.border}`, background:'#fff', fontSize:14 },
  badge:(bg,fg)=>({ display:'inline-flex', alignItems:'center', gap:6, padding:'4px 10px', borderRadius:999, background:bg, color:fg, fontSize:12, fontWeight:700 }),
  dot:(col)=>({ width:8, height:8, borderRadius:99, background:col, display:'inline-block' }),
  kpiGrid:{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:14 },
  tableWrap:{ background:'#fff', border:`1px solid ${C.border}`, borderRadius:16, boxShadow:C.shadow, padding:16, overflowX:'auto', marginTop:16 },
  th:{ textAlign:'left', padding:'10px 8px', fontSize:13, color:C.muted, borderBottom:`1px solid ${C.border}` },
  td:{ padding:'11px 8px', borderBottom:'1px solid #f1f5f9', fontSize:14 },
  bannerWarn:{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:12, padding:'12px 14px', fontSize:13, color:'#92400e' },
  bannerInfo:{ background:C.softBlue, border:'1px solid #bfdbfe', borderRadius:12, padding:'12px 14px', fontSize:13, color:'#1e3a8a' },
}
const KELAS_LIST = ['1A','1B','2A','2B','3A','3B','4A','4B','5A','5B','6A','6B']
const DEMO_SISWA = ['Andi','Siti','Budi','Dewi','Eko']
function fmtRp(n){ return 'Rp ' + (Number(n)||0).toLocaleString('id-ID') }
function todayID(){ return new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) }
function avg(a){ if(!a.length) return null; return a.reduce((x,y)=>x+y,0)/a.length }

export default function App(){
  const [user,setUser] = useState(null)
  const [profile,setProfile] = useState(null)
  const [menu,setMenu] = useState('dashboard')
  const [siswa,setSiswa] = useState([])
  const [nilai,setNilai] = useState([])
  const [absensi,setAbsensi] = useState([])
  const [pembayaran,setPembayaran] = useState([])
  const [pengumuman,setPengumuman] = useState([])
  const [tugas,setTugas] = useState([])
  const [laporAman,setLaporAman] = useState([])
  const [loading,setLoading] = useState(false)
  const [pesan,setPesan] = useState('')
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [showOnboarding,setShowOnboarding] = useState(false)
  const [onboardingDone,setOnboardingDone] = useState({})
  const [demoAktif,setDemoAktif] = useState(false)
  const [semester,setSemester] = useState('Semester 1')
  const [tahunAjaran,setTahunAjaran] = useState('2025/2026')
  const [kelasFilter,setKelasFilter] = useState('Semua')
  const [catatanKepsek,setCatatanKepsek] = useState('')
  const [riwayat,setRiwayat] = useState([])
  const [tabSiswa,setTabSiswa] = useState('Aktif')

  const peran = profile?.peran || ''
  const kelasGuru = profile?.kelas || '1A'
  const anakNama = profile?.anak_nama || ''

  useEffect(()=>{ supabase.auth.getSession().then(({data})=>{ if(data.session) setUser(data.session.user) }) },[])
  useEffect(()=>{ if(user) loadAll() },[user])

  async function loadAll(){
    setLoading(true)
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if(prof) setProfile(prof)
    const s = await supabase.from('siswa').select('*').order('nama'); if(s.data) setSiswa(s.data)
    const n = await supabase.from('nilai').select('*'); if(n.data) setNilai(n.data)
    const a = await supabase.from('absensi').select('*'); if(a.data) setAbsensi(a.data)
    const p = await supabase.from('pembayaran').select('*'); if(p.data) setPembayaran(p.data)
    const pg = await supabase.from('pengumuman').select('*').order('created_at',{ascending:false}); if(pg.data) setPengumuman(pg.data)
    const t = await supabase.from('tugas').select('*'); if(t.data) setTugas(t.data)
    const la = await supabase.from('laporan_aman').select('*'); if(la.data) setLaporAman(la.data)
    setLoading(false)
  }
  async function login(e){ e.preventDefault(); setPesan(''); const { data, error } = await supabase.auth.signInWithPassword({ email, password }); if(error){ setPesan('Login gagal: '+error.message); return } setUser(data.user) }
  async function logout(){ await supabase.auth.signOut(); setUser(null); setProfile(null) }

  const siswaTerlihat = useMemo(()=>{
    if(peran==='Orang Tua'||peran==='Siswa') return siswa.filter(s=> s.nama===anakNama)
    if(peran==='Guru') return siswa.filter(s=> s.kelas===kelasGuru)
    return siswa
  },[siswa,peran,anakNama,kelasGuru])
  const siswaAktif = siswaTerlihat.filter(s=> s.status!=='Arsip')
  const siswaArsip = siswaTerlihat.filter(s=> s.status==='Arsip')
  const nilaiTerlihat = useMemo(()=>{
    if(peran==='Orang Tua'||peran==='Siswa') return nilai.filter(n=> n.nama_siswa===anakNama)
    if(peran==='Guru') return nilai.filter(n=> n.kelas===kelasGuru)
    return nilai
  },[nilai,peran,anakNama,kelasGuru])

  const kinerja = useMemo(()=>{
    const dn = peran==='Guru'? nilai.filter(n=> n.kelas===kelasGuru):nilai
    const da = peran==='Guru'? absensi.filter(a=> a.kelas===kelasGuru):absensi
    const rataNilai = avg(dn.map(n=> Number(n.nilai_akhir)||0))
    const hadir = da.filter(a=> a.status==='Hadir').length
    const persenHadir = da.length? Math.round(hadir/da.length*100):null
    const totalTagihan = pembayaran.reduce((a,b)=>a+(Number(b.nominal)||0),0)
    const terkumpul = pembayaran.filter(b=> b.status==='Lunas').reduce((a,b)=>a+(Number(b.nominal)||0),0)
    const persenBayar = totalTagihan? Math.round(terkumpul/totalTagihan*100):null
    const selesai = laporAman.filter(l=> l.status==='Selesai').length
    return { totalSiswa:siswaAktif.length, rataNilai, persenHadir, persenBayar, selesai, totalLapor:laporAman.length, totalTagihan, terkumpul, tunggakan:totalTagihan-terkumpul }
  },[nilai,absensi,pembayaran,laporAman,siswaAktif,peran,kelasGuru])

  const perKelas = useMemo(()=>{
    const list = peran==='Guru'? KELAS_LIST.filter(k=> k===kelasGuru):KELAS_LIST
    return list.map(k=>{
      const sw = siswa.filter(s=> s.kelas===k && s.status!=='Arsip')
      const nl = nilai.filter(n=> n.kelas===k).map(n=> Number(n.nilai_akhir)||0)
      const ab = absensi.filter(a=> a.kelas===k); const hd = ab.filter(a=> a.status==='Hadir').length
      const by = pembayaran.filter(b=> b.kelas===k); const tot = by.reduce((a,b)=>a+(Number(b.nominal)||0),0); const lun = by.filter(b=> b.status==='Lunas').reduce((a,b)=>a+(Number(b.nominal)||0),0)
      return { kelas:k, totalSiswa:sw.length, rataNilai:avg(nl), persenHadir:ab.length?Math.round(hd/ab.length*100):null, persenBayar:tot?Math.round(lun/tot*100):null, jumlahLapor:laporAman.filter(l=> l.kelas===k).length }
    }).filter(r=> r.totalSiswa>0||r.rataNilai!==null)
  },[siswa,nilai,absensi,pembayaran,laporAman,peran,kelasGuru])

  const pengingatH1 = useMemo(()=>{
    const besok = new Date(); besok.setDate(besok.getDate()+1); const bs = besok.toISOString().slice(0,10)
    const list=[]
    tugas.filter(t=> t.deadline===bs).forEach(t=> list.push({tipe:'Tugas', teks:`Besok deadline Tugas ${t.judul} - ${t.mapel||''} - Kelas ${t.kelas||''}`}))
    pembayaran.filter(p=> p.jatuh_tempo===bs && p.status!=='Lunas').forEach(p=> list.push({tipe:'Pembayaran', teks:`Besok jatuh tempo Tagihan ${p.jenis||''} ${fmtRp(p.nominal)} - ${p.nama_siswa}`}))
    return list
  },[tugas,pembayaran])

  async function pindahKelas(id, kelasBaru){
    const s = siswa.find(x=> x.id===id); if(!s) return
    if(!confirm(`Pindahkan ${s.nama} dari Kelas ${s.kelas} ke Kelas ${kelasBaru}? Nilai, Absensi, Pembayaran lama TETAP tersimpan.`)) return
    const { error } = await supabase.from('siswa').update({ kelas:kelasBaru }).eq('id', id)
    if(error){ alert('Gagal: '+error.message); return }
    setRiwayat(r=> [...r,{tgl:todayID(), teks:`Pindah dari Kelas ${s.kelas} ke Kelas ${kelasBaru} - ${s.nama}`}])
    loadAll()
  }
  async function arsipkanSiswa(id, alasan){
    const s = siswa.find(x=> x.id===id); if(!s) return
    if(!confirm(`Arsipkan ${s.nama} (${alasan})? Siswa TIDAK DIHAPUS, hanya diarsipkan.`)) return
    const { error } = await supabase.from('siswa').update({ status:'Arsip', alasan_keluar:alasan }).eq('id', id)
    if(error){ alert('Gagal: '+error.message); return }
    setRiwayat(r=> [...r,{tgl:todayID(), teks:`Arsip - ${s.nama} (${alasan})`}])
    loadAll()
  }
  async function aktifkanLagi(id){
    const { error } = await supabase.from('siswa').update({ status:'Aktif', alasan_keluar:null }).eq('id', id)
    if(error){ alert('Gagal: '+error.message); return } loadAll()
  }
  async function naikKelasMassal(kelasAsal, kelasTujuan){
    const daftar = siswa.filter(s=> s.kelas===kelasAsal && s.status!=='Arsip')
    if(!daftar.length){ alert('Tidak ada siswa di kelas asal.'); return }
    if(!confirm(`Naikkan ${daftar.length} siswa dari Kelas ${kelasAsal} ke Kelas ${kelasTujuan} untuk Tahun Ajaran ${tahunAjaran}? Data lama tidak akan hilang.`)) return
    const { error } = await supabase.from('siswa').update({ kelas:kelasTujuan }).in('id', daftar.map(d=> d.id))
    if(error){ alert('Gagal: '+error.message); return } alert(`${daftar.length} siswa berhasil naik kelas.`); loadAll()
  }

  const langkahPerPeran = {
    'Kepsek':['Lihat Dashboard Kinerja','Lihat Laporan Semester','Cek Laporan Aman','Isi Catatan Kepala Sekolah','Cek Pengumuman yang Belum Dibaca'],
    'Guru':['Isi Absensi Hari Ini','Isi 1 Nilai','Buat 1 Tugas dengan Deadline','Cek Pengumpulan Tugas','Lihat Rapor 1 Siswa'],
    'Bendahara':['Lihat Tunggakan Per Kelas','Catat 1 Pembayaran','Lihat Kwitansi','Kirim Pengingat Jatuh Tempo','Cek Bagian C Laporan Semester'],
    'Orang Tua':['Lihat Rapor Anak','Cek Absensi Anak Sebulan','Cek Tagihan & Tunggakan Anak','Cek Pengingat H-1','Cek Pengumuman Kelas'],
    'Siswa':['Lihat Tugasku','Kumpulkan 1 Tugas','Lihat Nilaiku','Cek Jadwal Besok','Cek Pengumuman'],
    'Operator':['Tambah 1 Siswa','Tambah 1 Kelas','Cek Semua Menu','Cek Audit Trail','Cek Backup Data'],
  }
  const langkah = langkahPerPeran[peran] || langkahPerPeran['Guru']
  const sudah = langkah.filter((_,i)=> onboardingDone[`${peran}-${i}`]).length

  if(!user){
    return (
      <div style={{...S.page, display:'grid', placeItems:'center', padding:20}}>
        <div style={{...S.card, maxWidth:440, width:'100%', padding:28, boxShadow:S.shadowLg}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}><div style={S.logoMark}>S</div><div><div style={{fontWeight:800,fontSize:22}}>SapaKelas</div><div style={{color:C.muted,fontSize:13}}>SDN 01 — Satu tempat untuk sekolah</div></div></div>
          <p style={{fontSize:14,lineHeight:1.6}}>Login dengan akun Supabase. Pastikan: Allow new users to sign up = OFF, Confirm Email = ON.</p>
          <form onSubmit={login}><label style={{fontSize:13,fontWeight:600}}>Email</label><input value={email} onChange={e=> setEmail(e.target.value)} style={{...S.input,margin:'6px 0 12px'}} placeholder="nama@sekolah.id" /><label style={{fontSize:13,fontWeight:600}}>Password</label><input type="password" value={password} onChange={e=> setPassword(e.target.value)} style={{...S.input,margin:'6px 0 14px'}} placeholder="••••••••" /><button style={{...S.btnPrimary,width:'100%',padding:13}}>Masuk →</button></form>
          {pesan && <p style={{color:C.red,fontSize:13}}>{pesan}</p>}
          <p style={{fontSize:12,color:C.muted,marginTop:12}}>Akun demo dibuat di Supabase Authentication. Jangan bagikan password.</p>
        </div>
      </div>
    )
  }

  const bisaPenuh = ['Kepsek','Operator'].includes(peran)
  const bisaGuru = peran==='Guru'
  const hanyaKeuangan = peran==='Bendahara'
  const tidakBisaKinerja = ['Orang Tua','Siswa'].includes(peran)
  const menus = ['dashboard','kinerja','nilai','siswa','pembayaran','absensi','pengumuman','tugas','kalender']

  return (
    <div style={S.page}>
      <header style={S.header}><div style={S.headerIn}>
        <div style={S.logo}><div style={S.logoMark}>S</div><div><div style={{fontWeight:800,fontSize:18,lineHeight:1}}>SapaKelas <span style={{fontWeight:400,color:C.muted,fontSize:13}}>— SDN 01</span></div><div style={{fontSize:12,color:C.muted}}>Nilai • Absensi • Pembayaran • Laporan</div></div></div>
        <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
          <span style={{...S.badge(C.accent,C.primary)}}><span style={S.dot(C.primary)}></span> {peran}{anakNama?` • Anak: ${anakNama}`:''}{peran==='Guru'?` • Kelas ${kelasGuru}`:''}</span>
          <button onClick={()=> setShowOnboarding(!showOnboarding)} style={S.btnGhost}>✦ Mulai di sini</button>
          <button onClick={logout} style={S.btnPrimary}>Keluar</button>
        </div>
      </div></header>

      <nav style={S.nav}>{menus.map(m=> <button key={m} onClick={()=> setMenu(m)} style={S.navBtn(menu===m)}>{m==='dashboard'?'Dashboard':m.charAt(0).toUpperCase()+m.slice(1)}</button>)}</nav>

      <main style={S.main}>
        {showOnboarding && (
          <section style={{...S.card,marginBottom:16}}>
            <div style={{display:'flex',justifyContent:'space-between'}}><div><h2 style={S.h2}>Mulai di sini — {peran} (10 Menit)</h2><p style={S.sub}>Ikuti 5 langkah ini, hari pertama langsung paham.</p></div><span style={S.badge(C.greenBg,C.green)}>{sudah} dari 5 selesai</span></div>
            <div style={{height:10,background:'#e2e8f0',borderRadius:99,overflow:'hidden'}}><div style={{width:`${sudah/5*100}%`,height:10,background:C.primary,borderRadius:99}} /></div>
            <p style={{fontSize:13,color:C.muted}}>Sisa ~{Math.max(0,10-sudah*2)} menit</p>
            {langkah.map((l,i)=> (
              <label key={i} style={{display:'flex',gap:12,padding:'12px 0',borderBottom:'1px solid #f1f5f9',cursor:'pointer'}}>
                <input type="checkbox" checked={!!onboardingDone[`${peran}-${i}`]} onChange={()=> setOnboardingDone(o=> ({...o,[`${peran}-${i}`]:!o[`${peran}-${i}`]}))} style={{width:18,height:18}} />
                <span><b>Langkah {i+1}:</b> {l} <span style={{color:C.muted,fontSize:13}}>— klik menu yang sesuai, lalu centang</span></span>
              </label>
            ))}
            <div style={{background:C.softBlue,borderRadius:12,padding:14,marginTop:14}}>
              <b>Panduan bergambar — {peran}</b><p style={{fontSize:13,margin:'6px 0'}}>Ikuti kartu panduan di preview. Video Panduan: Video akan ditambahkan oleh tim SapaKelas. Untuk sekarang, ikuti panduan bergambar.</p>
            </div>
            <div style={{background:'#f8fafc',border:`1px solid ${C.border}`,borderRadius:12,padding:14,marginTop:12}}>
              <b>Data Contoh: Kelas 1A — 5 Siswa Contoh (DEMO)</b>
              <p style={{fontSize:13,color:C.muted}}>Andi, Siti, Budi, Dewi, Eko — ditandai DEMO, tidak tercampur dengan data asli.</p>
              <button onClick={()=> setDemoAktif(true)} style={{...S.btnPrimary,marginRight:8}}>Pakai Data Contoh</button>
              <button onClick={()=> { if(confirm('Hapus semua data contoh? Data asli tidak akan terhapus.')) setDemoAktif(false) }} style={S.btnGhost}>Hapus Semua Data Contoh</button>
              {demoAktif && <p style={{fontSize:13}}>Data contoh aktif: {DEMO_SISWA.join(', ')} <span style={S.badge(C.amberBg,C.amber)}>DEMO</span></p>}
            </div>
          </section>
        )}

        {menu==='dashboard' && (
          <section>
            <h2 style={S.h2}>Dashboard</h2><p style={S.sub}>Ringkasan hari ini — {todayID()}</p>
            <div style={S.kpiGrid}>
              <KPI label="Total Siswa" value={kinerja.totalSiswa} sub="Siswa aktif" color={C.primary} />
              <KPI label="Rata-rata Nilai" value={kinerja.rataNilai!==null?kinerja.rataNilai.toFixed(1):'-'} sub={kinerja.rataNilai===null?'Belum ada data':'Dari semua nilai'} color={C.purple} />
              <KPI label="Rata-rata Kehadiran" value={kinerja.persenHadir!==null?kinerja.persenHadir+'%':'-'} sub={kinerja.persenHadir===null?'Belum ada data':'Hadir / Total'} color={C.green} />
              <KPI label="% Pembayaran Terkumpul" value={kinerja.persenBayar!==null?kinerja.persenBayar+'%':'-'} sub={kinerja.persenBayar===null?'Belum ada data':'Lunas / Total'} color={C.amber} />
              <KPI label="Laporan Aman Selesai" value={`${kinerja.selesai} dari ${kinerja.totalLapor}`} sub="Selesai / Total" color={C.red} />
            </div>
            <div style={{...S.card,marginTop:16}}>
              <div style={{display:'flex',justifyContent:'space-between'}}><b>Pengingat Besok (H-1) — Di Aplikasi</b><span style={S.badge(C.amberBg,C.amber)}>Belum terkirim via WhatsApp</span></div>
              <div style={S.bannerWarn}>Status: Pengingat muncul di aplikasi. Belum terkirim via WhatsApp / push. Orang tua perlu membuka aplikasi untuk melihatnya.</div>
              <div style={{marginTop:10}}>{pengingatH1.length===0 ? <p style={{color:C.muted}}>Belum ada data — tidak ada pengingat untuk besok.</p> : pengingatH1.map((p,i)=> <p key={i} style={{margin:'8px 0'}}>• {p.teks}</p>)}</div>
              <p style={{fontSize:13,color:C.muted}}>Cara Pengingat Sampai ke Orang Tua: Di dalam aplikasi — <b style={{color:C.green}}>AKTIF</b> | WhatsApp — <b>BELUM AKTIF</b> | Push HP — <b>BELUM AKTIF</b>. Jangan dijanjikan ke sekolah sebelum terbukti terkirim.</p>
              <p style={{fontSize:13,color:C.muted}}>Cara kirim manual: Guru / Operator menyampaikan teks pengingat lewat WhatsApp sekolah. Ini bukan pengiriman otomatis.</p>
            </div>
          </section>
        )}

        {menu==='kinerja' && (
          <section>
            <h2 style={S.h2}>Kinerja Sekolah</h2>
            <p style={S.sub}>Kamu login sebagai {peran} — {bisaPenuh?'kamu melihat se-sekolah':bisaGuru?`kamu hanya melihat Kelas ${kelasGuru}`:hanyaKeuangan?'kamu hanya melihat bagian keuangan':'kamu tidak bisa melihat laporan se-sekolah'}.</p>
            {tidakBisaKinerja ? (
              <div style={S.card}><p>Laporan se-sekolah hanya untuk Kepsek, Guru, Bendahara, dan Operator. Kamu bisa melihat Rapor anakmu di menu Nilai.</p><button onClick={()=> setMenu('nilai')} style={S.btnPrimary}>Lihat Rapor Anak →</button></div>
            ) : (
              <>
                <div style={S.kpiGrid}>
                  {hanyaKeuangan ? <KPI label="% Pembayaran Terkumpul" value={kinerja.persenBayar!==null?kinerja.persenBayar+'%':'-'} sub="Hanya Bendahara bagian keuangan" color={C.amber} /> : <>
                    <KPI label="Total Siswa" value={kinerja.totalSiswa} sub="Siswa aktif" color={C.primary} />
                    <KPI label="Rata-rata Nilai" value={kinerja.rataNilai!==null?kinerja.rataNilai.toFixed(1):'-'} sub={kinerja.rataNilai===null?'Belum ada data':''} color={C.purple} />
                    <KPI label="Rata-rata Kehadiran" value={kinerja.persenHadir!==null?kinerja.persenHadir+'%':'-'} sub={kinerja.persenHadir===null?'Belum ada data':''} color={C.green} />
                    <KPI label="% Pembayaran Terkumpul" value={kinerja.persenBayar!==null?kinerja.persenBayar+'%':'-'} sub={kinerja.persenBayar===null?'Belum ada data':''} color={C.amber} />
                    <KPI label="Laporan Aman Selesai" value={`${kinerja.selesai} dari ${kinerja.totalLapor}`} sub="Selesai / Total" color={C.red} />
                  </>}
                </div>
                {!hanyaKeuangan && (
                  <div style={S.tableWrap}><b>Perbandingan Per Kelas</b><p style={{fontSize:13,color:C.muted}}>Kelas dengan nilai / kehadiran / pembayaran terendah perlu perhatian.</p>
                    <table style={{width:'100%',borderCollapse:'collapse'}}><thead><tr><th style={S.th}>Kelas</th><th style={S.th}>Rata-rata Nilai</th><th style={S.th}>% Kehadiran</th><th style={S.th}>% Pembayaran</th><th style={S.th}>Laporan Aman</th><th style={S.th}>Status</th></tr></thead>
                    <tbody>{perKelas.map((r,i)=> <tr key={r.kelas} style={{background:i===0&&perKelas.length>1?'#fffbeb':'#fff'}}><td style={S.td}><b>{r.kelas}</b></td><td style={S.td}>{r.rataNilai!==null?r.rataNilai.toFixed(1):'-'}</td><td style={S.td}>{r.persenHadir!==null?r.persenHadir+'%':'-'}</td><td style={S.td}>{r.persenBayar!==null?r.persenBayar+'%':'-'}</td><td style={S.td}>{r.jumlahLapor}</td><td style={S.td}>{i===0&&perKelas.length>1?<span style={S.badge(C.amberBg,C.amber)}>Perlu Perhatian</span>:'-'}</td></tr>)}</tbody></table>
                  </div>
                )}
                <div style={{...S.card,marginTop:16}}>
                  <b>Laporan Semester 1 Halaman untuk Dinas</b>
                  <div style={{display:'flex',gap:8,marginTop:12,flexWrap:'wrap'}}>
                    <select value={semester} onChange={e=> setSemester(e.target.value)} style={S.select}><option>Semester 1</option><option>Semester 2</option></select>
                    <select value={tahunAjaran} onChange={e=> setTahunAjaran(e.target.value)} style={S.select}><option>2025/2026</option><option>2026/2027</option></select>
                    <select value={kelasFilter} onChange={e=> { if(peran==='Guru' && e.target.value!=='Semua' && e.target.value!==kelasGuru){ alert('Kamu hanya bisa melihat laporan kelasmu.'); return } setKelasFilter(e.target.value) }} style={S.select}><option>Semua</option>{KELAS_LIST.map(k=> <option key={k}>{k}</option>)}</select>
                  </div>
                  <div style={{border:`1px solid ${C.border}`,borderRadius:12,padding:20,marginTop:14,background:'#fff'}}>
                    <div style={{textAlign:'center'}}><div style={{fontWeight:800,fontSize:18}}>SapaKelas — SDN 01</div><div style={{fontWeight:800,letterSpacing:1,marginTop:4}}>LAPORAN KINERJA SEKOLAH</div><div style={{color:C.muted,fontSize:13}}>{semester} • {tahunAjaran} • Kelas {kelasFilter} • {todayID()}</div></div>
                    <hr style={{border:`1px solid ${C.border}`,margin:'14px 0'}} />
                    <p style={{fontSize:14}}><b>Identitas:</b> Jumlah Siswa: {kinerja.totalSiswa} | Jumlah Guru: - Belum ada data | Kepala Sekolah: - Belum ada data</p>
                    <Section title="Bagian A — Akademik" teks={hanyaKeuangan?'Tidak ada akses':`Rata-rata Nilai: ${kinerja.rataNilai!==null?kinerja.rataNilai.toFixed(1):'- Belum ada data'}`} />
                    <Section title="Bagian B — Kehadiran" teks={hanyaKeuangan?'Tidak ada akses':`Rata-rata Kehadiran: ${kinerja.persenHadir!==null?kinerja.persenHadir+'%':'- Belum ada data'}`} />
                    <Section title="Bagian C — Keuangan" teks={`Total Tagihan: ${fmtRp(kinerja.totalTagihan)} | Terkumpul: ${fmtRp(kinerja.terkumpul)} | Tunggakan: ${fmtRp(kinerja.tunggakan)} | % Terkumpul: ${kinerja.persenBayar!==null?kinerja.persenBayar+'%':'- Belum ada data'}`} />
                    <Section title="Bagian D — Keamanan & Kedisiplinan" teks={hanyaKeuangan?'Tidak ada akses':`Total Laporan Aman: ${kinerja.totalLapor} | Selesai: ${kinerja.selesai}`} />
                    <Section title="Bagian E — Kegiatan" teks={`Total Pengumuman: ${pengumuman.length} | Total Tugas: ${tugas.length} | Total Latihan: - Belum ada data`} />
                    <label style={{display:'block',marginTop:14}}><b>Catatan Kepala Sekolah</b> {peran!=='Kepsek' && <span style={{fontSize:12,color:C.muted}}>(hanya Kepsek yang bisa isi)</span>}<textarea value={catatanKepsek} onChange={e=> { if(peran==='Kepsek') setCatatanKepsek(e.target.value) }} disabled={peran!=='Kepsek'} style={{...S.input,minHeight:80,marginTop:6}} placeholder="Diisi Kepsek" /></label>
                    <div style={{display:'flex',justifyContent:'space-between',marginTop:24}}><span>Tanda tangan Kepala Sekolah:<br/><br/>________________________</span><span>Tanggal: {todayID()}</span></div>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {menu==='siswa' && (
          <section>
            <h2 style={S.h2}>Data Siswa</h2><p style={S.sub}>Hanya Kepsek / Operator yang bisa Pindah Kelas, Naik Kelas, Arsipkan. Guru hanya kelasnya. Orang Tua / Siswa hanya anaknya.</p>
            <div style={{display:'flex',gap:8}}><button onClick={()=> setTabSiswa('Aktif')} style={S.navBtn(tabSiswa==='Aktif')}>Aktif ({siswaAktif.length})</button><button onClick={()=> setTabSiswa('Arsip')} style={S.navBtn(tabSiswa==='Arsip')}>Siswa Arsip ({siswaArsip.length})</button></div>
            {['Kepsek','Operator'].includes(peran) && (
              <div style={{...S.card,marginTop:14}}><b>Naik Kelas (massal)</b><p style={{fontSize:13,color:C.muted}}>Nilai + Absensi + Pembayaran tahun lama TETAP tersimpan dan bisa dilihat di Rapor tahun lama.</p><button onClick={()=> naikKelasMassal('1A','2A')} style={S.btnPrimary}>Naikkan 1A → 2A (contoh — ganti sesuai kelas)</button></div>
            )}
            <div style={{marginTop:14,display:'grid',gap:10}}>
              {(tabSiswa==='Aktif'?siswaAktif:siswaArsip).map(s=> (
                <div key={s.id} style={{...S.card,display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 16px'}}>
                  <div><b>{s.nama}</b> <span style={{color:C.muted}}>— Kelas {s.kelas}</span> {s.demo&&<span style={S.badge(C.amberBg,C.amber)}>DEMO</span>} {s.status==='Arsip'&&<span style={S.badge('#f1f5f9','#475569')}>Arsip {s.alasan_keluar?`• ${s.alasan_keluar}`:''}</span>}</div>
                  {['Kepsek','Operator'].includes(peran) && <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                    <button onClick={()=> { const kb=prompt('Pindah ke kelas mana? (contoh: 2A)','2A'); if(kb) pindahKelas(s.id,kb) }} style={S.btnGhost}>Pindah Kelas</button>
                    {s.status!=='Arsip' ? <button onClick={()=> { const al=prompt('Alasan keluar? Lulus / Pindah Sekolah / Keluar / Mengundurkan Diri','Pindah Sekolah'); if(al) arsipkanSiswa(s.id,al) }} style={S.btnDanger}>Arsipkan</button> : <button onClick={()=> aktifkanLagi(s.id)} style={S.btnPrimary}>Aktifkan Lagi</button>}
                  </div>}
                </div>
              ))}
              {(tabSiswa==='Aktif'?siswaAktif:siswaArsip).length===0 && <p style={{color:C.muted}}>- Belum ada data</p>}
            </div>
            <div style={{...S.card,marginTop:14}}><b>Riwayat Siswa</b>{riwayat.length===0?<p style={{color:C.muted}}>- Belum ada data riwayat</p>:riwayat.map((r,i)=> <p key={i} style={{fontSize:14}}>{r.tgl} — {r.teks}</p>)}</div>
          </section>
        )}

        {menu==='nilai' && <section><h2 style={S.h2}>Nilai — Rapor Anak</h2><p style={S.sub}>Orang Tua / Siswa hanya melihat anaknya sendiri.</p>{nilaiTerlihat.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:nilaiTerlihat.map((n,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8}}>{n.nama_siswa} — {n.mapel} — <b>{n.nilai_akhir}</b> — Kelas {n.kelas}</div>)}</section>}
        {menu==='pembayaran' && <section><h2 style={S.h2}>Pembayaran</h2>{pembayaran.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:pembayaran.map((p,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8}}>{p.nama_siswa} — {p.jenis} — <b>{fmtRp(p.nominal)}</b> — <span style={S.badge(p.status==='Lunas'?C.greenBg:C.amberBg, p.status==='Lunas'?C.green:C.amber)}>{p.status}</span></div>)}</section>}
        {menu==='absensi' && <section><h2 style={S.h2}>Absensi — Rekap Sebulan</h2><p style={S.sub}>Total data absensi: {absensi.length}</p>{absensi.length===0&&<p style={{color:C.muted}}>- Belum ada data</p>}</section>}
        {menu==='pengumuman' && <section><h2 style={S.h2}>Pengumuman</h2>{pengumuman.map((p,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8}}><b>{p.judul}</b><p style={{fontSize:13,color:C.muted,margin:'4px 0'}}>{p.isi||''}</p></div>)}</section>}
        {menu==='tugas' && <section><h2 style={S.h2}>Tugas / PR</h2>{tugas.map((t,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8}}><b>{t.judul}</b> — Deadline {t.deadline} — Kelas {t.kelas}</div>)}</section>}
        {menu==='kalender' && <section><h2 style={S.h2}>Kalender + Notifikasi H-1</h2><div style={S.bannerWarn}>Pengingat muncul di aplikasi. Belum terkirim via WhatsApp / push.</div><p style={{marginTop:12}}>Tampilkan pengingat H-1 Tugas di aplikasi, H-1 Pembayaran di aplikasi, H-1 Acara di aplikasi — default ON.</p></section>}
        {loading && <p style={{color:C.muted}}>Memuat data...</p>}
      </main>
      <footer style={{textAlign:'center',padding:'18px',fontSize:12,color:C.muted}}>SapaKelas — Data milik sekolah. Pengingat H-1 muncul di aplikasi, belum terkirim via WhatsApp / push.</footer>
    </div>
  )
}
function KPI({label,value,sub,color}){ return <div style={{...S.card,borderTop:`4px solid ${color}`}}><div style={{fontSize:13,color:C.muted}}>{label}</div><div style={{fontSize:26,fontWeight:800,margin:'6px 0'}}>{value}</div><div style={{fontSize:12,color:C.muted}}>{sub}</div></div> }
function Section({title,teks}){ return <div style={{marginTop:12}}><b style={{fontSize:14}}>{title}</b><p style={{fontSize:14,margin:'4px 0'}}>{teks}</p></div> }
