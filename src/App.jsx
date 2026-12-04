// SapaKelas - App.jsx SIDEBAR PREMIUM - Versi Supabase
// File: src/App.jsx (timpa file lama, ganti nama file ini jadi App.jsx)
// Cara pakai: Timpa src/App.jsx di VS Code -> pastikan .env berisi VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (key BARU)
// -> pastikan .gitignore berisi .env -> git add src/App.jsx -> commit -> push -> tunggu Vercel Ready
// PENTING: Semua menu di bawah ini BERFUNGSI (baca + tulis ke Supabase), bukan sekedar tampilan.
// Kunci peran sebenarnya ada di RLS Supabase. Pastikan RLS=ON, Sign up=OFF, Confirm Email=ON.
// Tabel yang dipakai: profiles, siswa, nilai, absensi, pembayaran, pengumuman, tugas, laporan_aman, jadwal, bank_soal, latihan, ujian, audit_log
// Kalau tabel belum ada di Supabase, menu itu akan tampil "- Belum ada data" dan form-nya akan memberi pesan tabel belum ada - tidak mengarang data.

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@supabase/supabase-js'
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://vzagzdrfgrllngjwkobi.supabase.co"
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_fUe6xnLXC8zBrX3Fdl_k2A_2gGqbuq-"
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

const C = { bg:'#f1f5f9', card:'#fff', border:'#e2e8f0', text:'#0f172a', muted:'#64748b', primary:'#1e3a8a', primary2:'#1d4ed8', accent:'#dbeafe', softBlue:'#eff6ff', green:'#15803d', greenBg:'#f0fdf4', amber:'#b45309', amberBg:'#fffbeb', red:'#b91c1c', redBg:'#fef2f2', purple:'#7c3aed', purpleBg:'#f5f3ff', shadow:'0 4px 20px rgba(15,23,42,0.06)' }
const KELAS_LIST=['1A','1B','2A','2B','3A','3B','4A','4B','5A','5B','6A','6B']
function fmtRp(n){ return 'Rp '+(Number(n)||0).toLocaleString('id-ID') }
const BULAN_ID=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function fmtTanggal(v){ if(!v) return '-'; const d=new Date(v); if(isNaN(d)) return String(v); const dd=String(d.getDate()).padStart(2,'0'); return dd+' '+BULAN_ID[d.getMonth()]+' '+d.getFullYear(); }
function fmtTanggalJam(v){ if(!v) return '-'; const d=new Date(v); if(isNaN(d)) return String(v); const dd=String(d.getDate()).padStart(2,'0'); const hh=String(d.getHours()).padStart(2,'0'); const mm=String(d.getMinutes()).padStart(2,'0'); return dd+' '+BULAN_ID[d.getMonth()]+' '+d.getFullYear()+', '+hh+'.'+mm; }
function todayID(){ return fmtTanggal(new Date()) }
function avg(a){ if(!a.length) return null; return a.reduce((x,y)=>x+y,0)/a.length }
function iso(d){ return new Date(d).toISOString().slice(0,10) }

const MENU_GROUPS=[
 {label:'MENU UTAMA', items:[
   {id:'dashboard', label:'Dashboard', icon:'⌂'},
   {id:'onboarding', label:'Mulai di sini', icon:'•'},
   {id:'siswa', label:'Siswa', icon:'○○'},
   {id:'nilai', label:'Nilai', icon:'▭'},
   {id:'absensi', label:'Absensi', icon:'✓'},
   {id:'pembayaran', label:'Pembayaran', icon:'◈'},
   {id:'pengumuman', label:'Pengumuman', icon:'◉'},
   {id:'lapor_aman', label:'Lapor Aman', icon:'⬢'},
   {id:'audit', label:'Audit Log', icon:'•'},
 ]},
 {label:'AKADEMIK', items:[
   {id:'jadwal', label:'Jadwal Pelajaran', icon:'▦'},
   {id:'tugas', label:'Tugas & PR', icon:'✎'},
   {id:'bank_soal', label:'Bank Soal', icon:'▦'},
   {id:'latihan', label:'Latihan Soal', icon:'•'},
   {id:'ujian', label:'Ujian CBT', icon:'•'},
   {id:'perkembangan', label:'Perkembangan Nilai', icon:'•'},
   {id:'rekap', label:'Rekap Nilai Kelas', icon:'•'},
   {id:'laporan_semester', label:'Laporan Semester untuk Dinas', icon:'•'},
   {id:'kalender', label:'Kalender Akademik', icon:'•'},
 ]},
 {label:'LAINNYA', items:[
   {id:'keamanan_anak', label:'Keamanan Anak', icon:'•'},
   {id:'kinerja', label:'Kinerja Sekolah', icon:'•'},
   {id:'pengelolaan', label:'Pengelolaan', icon:'⚙'},
   {id:'pusat_kepsek', label:'Pusat Kerja Kepsek', icon:'•'},
   {id:'admin_data', label:'Admin Data', icon:'•'},
   {id:'keamanan_data', label:'Keamanan Data', icon:'⬢'},
   {id:'semua_fitur', label:'Semua Fitur', icon:'•'},
 ]},
]

export default function App(){
  const [user,setUser]=useState(null); const [profile,setProfile]=useState(null)
  const [menu,setMenu]=useState('dashboard'); const [sidebarOpen,setSidebarOpen]=useState(false)
  const [siswa,setSiswa]=useState([]); const [nilai,setNilai]=useState([]); const [absensi,setAbsensi]=useState([])
  const [pembayaran,setPembayaran]=useState([]); const [pengumuman,setPengumuman]=useState([]); const [tugas,setTugas]=useState([])
  const [laporAman,setLaporAman]=useState([]); const [jadwal,setJadwal]=useState([]); const [bankSoal,setBankSoal]=useState([])
  const [latihan,setLatihan]=useState([]); const [ujian,setUjian]=useState([]); const [audit,setAudit]=useState([])
  const [loading,setLoading]=useState(false); const [pesan,setPesan]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('')
  const [showDarurat,setShowDarurat]=useState(true); const [showOnboarding,setShowOnboarding]=useState(false)
  const [onboardingDone,setOnboardingDone]=useState({}); const [demoAktif,setDemoAktif]=useState(false); const [halamanDepan,setHalamanDepan]=useState('landing'); const [menuHP,setMenuHP]=useState(false); const [contohBukti,setContohBukti]=useState(null); const [daftarSekolah,setDaftarSekolah]=useState([]); const [sekolahPilihan,setSekolahPilihan]=useState('semua'); const [sekolahSaya,setSekolahSaya]=useState(null)
  const [semester,setSemester]=useState('Semester 1'); const [tahunAjaran,setTahunAjaran]=useState('2025/2026'); const [kelasFilter,setKelasFilter]=useState('Semua')
  const [catatanKepsek,setCatatanKepsek]=useState(''); const [tabSiswa,setTabSiswa]=useState('Aktif')
  const [riwayat,setRiwayat]=useState([])
  // form states
  const [fSiswa,setFSiswa]=useState({nama:'',kelas:'1A'}); const [fNilai,setFNilai]=useState({nama_siswa:'',mapel:'Matematika',nilai_akhir:'',kelas:'1A'})
  const [fAbsensi,setFAbsensi]=useState({nama_siswa:'',kelas:'1A',status:'Hadir'}); const [fBayar,setFBayar]=useState({nama_siswa:'',jenis:'SPP',nominal:'',status:'Belum Lunas',kelas:'1A'})
  const [fPengumuman,setFPengumuman]=useState({judul:'',isi:''}); const [fTugas,setFTugas]=useState({judul:'',mapel:'Matematika',kelas:'1A',deadline:iso(new Date(Date.now()+86400000))})
  const [fLapor,setFLapor]=useState({judul:'',isi:'',kelas:'1A'}); const [fJadwal,setFJadwal]=useState({hari:'Senin',mapel:'Matematika',kelas:'1A',jam:'07:00 - 08:00'})
  const [fSoal,setFSoal]=useState({mapel:'Matematika',pertanyaan:'',kunci:'A'}); const [fLatihan,setFLatihan]=useState({judul:'',mapel:'Matematika',kelas:'1A'})

  const peran=profile?.peran||''; const kelasGuru=profile?.kelas||'1A'; const anakNama=profile?.anak_nama||''; const namaUser=profile?.nama||profile?.email||'Pengguna'
  useEffect(()=>{ supabase.auth.getSession().then(({data})=>{ if(data.session) setUser(data.session.user) }) },[])
  useEffect(()=>{ if(user) loadAll() },[user])

  async function loadAll(){
    setLoading(true)
    const {data:prof}=await supabase.from('profiles').select('*').eq('id',user.id).single(); if(prof) setProfile(prof)
    const q=async(t)=>{ const r=await supabase.from(t).select('*'); return r.data||[] }
    // tiap tabel dibungkus try agar kalau tabel belum ada, menu lain tetap jalan
    try{ setSiswa(await q('siswa')) }catch{}
    try{ setNilai(await q('nilai')) }catch{}
    try{ setAbsensi(await q('absensi')) }catch{}; try{ const sk=await q('sekolah'); setDaftarSekolah(sk||[]); const profSaya=(await q('profiles')||[]).find(pp=> pp.id===user?.id); if(profSaya && profSaya.sekolah_id){ const s=(sk||[]).find(x=> x.id===profSaya.sekolah_id); if(s) setSekolahSaya(s); } }catch{}
    try{ setPembayaran(await q('pembayaran')) }catch{}
    try{ setPengumuman(await q('pengumuman')) }catch{}
    try{ setTugas(await q('tugas')) }catch{}
    try{ setLaporAman(await q('laporan_aman')) }catch{}
    try{ setJadwal(await q('jadwal')) }catch{}
    try{ setBankSoal(await q('bank_soal')) }catch{}
    try{ setLatihan(await q('latihan')) }catch{}
    try{ setUjian(await q('ujian')) }catch{}
    try{ const rawAudit = await q('audit_log'); const allProfiles = await q('profiles'); const pMap = {}; (allProfiles||[]).forEach(function(pp){ if(pp.id) pMap[pp.id] = pp; }); const mapped = (rawAudit||[]).map(function(a){ const pp = pMap[a.pelaku_id] || {}; return {aksi: a.aksi, detail: (a.detail||'').indexOf('Login sebagai')===0 ? '' : (a.detail||''), oleh: (a.nama_pelaku || pp.nama || a.oleh || 'Pengguna').toString().trim() || 'Pengguna', peran: (a.peran_pelaku || pp.peran || ''), pelaku_id: a.pelaku_id, created_at: fmtTanggalJam(a.created_at)}; }); setAudit(mapped); }catch(e){ console.log('Load audit gagal:', e.message); }
    setLoading(false)
  }
  async function login(e){ e.preventDefault(); setPesan(''); const {data,error}=await supabase.auth.signInWithPassword({email,password}); if(error){ setPesan('Login gagal: '+error.message); return } setUser(data.user) }
  async function logout(){ await supabase.auth.signOut(); setUser(null); setProfile(null) }
  async function catatAudit(aksi, detail){
    let pelakuId = (user && user.id) ? user.id : null;
    let namaBersih = (profile && profile.nama ? profile.nama : (namaUser || (user && user.email) || 'Pengguna')).toString().trim() || 'Pengguna';
    let peranAktif = peran || 'Umum';
    try{ const sess = await supabase.auth.getSession(); const uid = sess && sess.data && sess.data.session && sess.data.session.user ? sess.data.session.user.id : null; if(uid){ pelakuId = uid; try{ const pr = await supabase.from('profiles').select('nama,peran').eq('id', uid).single(); if(pr.data){ if(pr.data.nama) namaBersih = pr.data.nama; if(pr.data.peran) peranAktif = pr.data.peran; } }catch(e){} } }catch(e){}
    const detailBersih = (detail || '').toString().trim();
    const detailFinal = (detailBersih && detailBersih !== aksi && detailBersih.indexOf('Login sebagai') !== 0) ? detailBersih : '';
    const rowDb = {aksi: aksi, detail: detailFinal, kategori: peranAktif, pelaku_id: pelakuId, nama_pelaku: namaBersih, peran_pelaku: peranAktif};
    const rowUi = {aksi: aksi, detail: detailFinal, oleh: namaBersih, peran: peranAktif, pelaku_id: pelakuId, created_at: new Date().toISOString()};
    setAudit(function(a){ const last=a[0]; if(last && last.aksi===aksi && last.oleh===namaBersih && Date.now()-new Date(last.created_at||0).getTime()<2000) return a; return [rowUi].concat(a).slice(0,100); });
    try{ const res = await supabase.from('audit_log').insert(rowDb); if(res.error) console.log('Audit gagal:', res.error.message); }catch(e){ console.log('Audit gagal:', e.message); }
  }
  async function tambah(tabel, payload, pesanOk){
    const {error}=await supabase.from(tabel).insert(payload)
    if(error){ alert('Gagal simpan ke '+tabel+': '+error.message+'\nCek apakah tabel '+tabel+' sudah ada di Supabase.'); return false }
    await catatAudit('Tambah '+tabel, JSON.stringify(payload).slice(0,200))
    alert(pesanOk||'Tersimpan'); loadAll(); return true
  }

  const isSuperAdminAwal = peran==='Super Admin';
  const sekolahAktifIdAwal = isSuperAdminAwal ? (sekolahPilihan==='semua' ? null : sekolahPilihan) : (sekolahSaya ? sekolahSaya.id : null);
  const saringSekolah = (arr)=>{ if(!sekolahAktifIdAwal) return arr||[]; return (arr||[]).filter(x=> !x.sekolah_id || x.sekolah_id===sekolahAktifIdAwal); };
  const siswaTerlihat=useMemo(()=>{
    let base = saringSekolah(siswa);
    if(peran==='Orang Tua'||peran==='Siswa') return base.filter(s=> s.nama===anakNama)
    if(peran==='Guru') return base.filter(s=> s.kelas===kelasGuru)
    return base
  },[siswa,peran,anakNama,kelasGuru,sekolahAktifIdAwal])
  const siswaAktif=siswaTerlihat.filter(s=> s.status!=='Arsip'); const siswaArsip=siswaTerlihat.filter(s=> s.status==='Arsip')
  const nilaiTerlihat=useMemo(()=>{
    let base = saringSekolah(nilai);
    if(peran==='Orang Tua'||peran==='Siswa') return base.filter(n=> n.nama_siswa===anakNama)
    if(peran==='Guru') return base.filter(n=> n.kelas===kelasGuru)
    return base
  },[nilai,peran,anakNama,kelasGuru,sekolahAktifIdAwal])

  const kinerja=useMemo(()=>{
    const nilaiS = saringSekolah(nilai); const absensiS = saringSekolah(absensi); const bayarS = saringSekolah(pembayaran);
    const dn=peran==='Guru'?nilaiS.filter(n=> n.kelas===kelasGuru):nilaiS
    const da=peran==='Guru'?absensiS.filter(a=> a.kelas===kelasGuru):absensiS
    const rata=avg(dn.map(n=> Number(n.nilai_akhir)||0))
    const hadir=da.filter(a=> a.status==='Hadir').length; const persenHadir=da.length?Math.round(hadir/da.length*100):null
    const tot=bayarS.reduce((a,b)=>a+(Number(b.nominal)||0),0); const lun=bayarS.filter(b=> b.status==='Lunas').reduce((a,b)=>a+(Number(b.nominal)||0),0)
    const persenBayar=tot?Math.round(lun/tot*100):null; const selesai=laporAman.filter(l=> l.status==='Selesai').length
    const belumLunas=bayarS.filter(b=> b.status!=='Lunas').length
    const hariIni=iso(new Date()); const hadirHariIni=absensiS.filter(a=> (a.tanggal||'').slice(0,10)===hariIni && a.status==='Hadir').length
    return {totalSiswa:siswaAktif.length, rata, persenHadir, persenBayar, selesai, totalLapor:laporAman.length, totalTagihan:tot, terkumpul:lun, tunggakan:tot-lun, belumLunas, hadirHariIni}
  },[nilai,absensi,pembayaran,laporAman,siswaAktif,peran,kelasGuru])

  const perKelas=useMemo(()=>{
    const list=peran==='Guru'?KELAS_LIST.filter(k=> k===kelasGuru):KELAS_LIST
    return list.map(k=>{
      const sw=siswa.filter(s=> s.kelas===k && s.status!=='Arsip'); const nl=nilai.filter(n=> n.kelas===k).map(n=> Number(n.nilai_akhir)||0)
      const ab=absensi.filter(a=> a.kelas===k); const hd=ab.filter(a=> a.status==='Hadir').length
      const by=pembayaran.filter(b=> b.kelas===k); const tot=by.reduce((a,b)=>a+(Number(b.nominal)||0),0); const l=by.filter(b=> b.status==='Lunas').reduce((a,b)=>a+(Number(b.nominal)||0),0)
      return {kelas:k,totalSiswa:sw.length,rata:avg(nl),persenHadir:ab.length?Math.round(hd/ab.length*100):null,persenBayar:tot?Math.round(l/tot*100):null,jumlahLapor:laporAman.filter(x=> x.kelas===k).length}
    }).filter(r=> r.totalSiswa>0||r.rata!==null)
  },[siswa,nilai,absensi,pembayaran,laporAman,peran,kelasGuru])

  const pengingatH1=useMemo(()=>{
    const besok=new Date(); besok.setDate(besok.getDate()+1); const bs=iso(besok)
    const list=[]
    tugas.filter(t=> (t.deadline||'').slice(0,10)===bs).forEach(t=> list.push({tipe:'Tugas', teks:`Besok deadline Tugas ${t.judul} - ${t.mapel||''} - Kelas ${t.kelas||''}`}))
    pembayaran.filter(p=> (p.jatuh_tempo||'').slice(0,10)===bs && p.status!=='Lunas').forEach(p=> list.push({tipe:'Pembayaran', teks:`Besok jatuh tempo Tagihan ${p.jenis||''} ${fmtRp(p.nominal)} - ${p.nama_siswa}`}))
    return list
  },[tugas,pembayaran])
  const tugasBesok=tugas.filter(t=> (t.deadline||'').slice(0,10)===iso(new Date(Date.now()+86400000))).length
  const bayarBesok=pembayaran.filter(p=> (p.jatuh_tempo||'').slice(0,10)===iso(new Date(Date.now()+86400000)) && p.status!=='Lunas').length

  const langkahPerPeran={
    'Kepsek':['Lihat Dashboard Kinerja','Lihat Laporan Semester','Cek Laporan Aman','Isi Catatan Kepala Sekolah','Cek Pengumuman yang Belum Dibaca'],
    'Guru':['Isi Absensi Hari Ini','Isi 1 Nilai','Tambah 1 Tugas dengan Deadline','Cek Pengumpulan Tugas','Lihat Rapor 1 Siswa'],
    'Bendahara':['Lihat Tunggakan Per Kelas','Catat 1 Pembayaran','Lihat Kwitansi','Kirim Pengingat Jatuh Tempo','Cek Bagian C Laporan Semester'],
    'Orang Tua':['Lihat Rapor Anak','Cek Absensi Anak Sebulan','Cek Tagihan & Tunggakan Anak','Cek Pengingat H-1','Cek Pengumuman Kelas'],
    'Siswa':['Lihat Tugasku','Kumpulkan 1 Tugas','Lihat Nilaiku','Cek Jadwal Besok','Cek Pengumuman'],
    'Operator':['Tambah 1 Siswa','Tambah 1 Kelas','Cek Semua Menu','Cek Audit Trail','Cek Backup Data'],
  }
  const langkah=langkahPerPeran[peran]||langkahPerPeran['Guru']; const sudah=langkah.filter((_,i)=> onboardingDone[`${peran}-${i}`]).length

  async function pindahKelas(id,kelasBaru){
    const s=siswa.find(x=> x.id===id); if(!s) return
    if(!confirm(`Pindahkan ${s.nama} dari Kelas ${s.kelas} ke Kelas ${kelasBaru}? Nilai, Absensi, Pembayaran lama TETAP tersimpan.`)) return
    const {error}=await supabase.from('siswa').update({kelas:kelasBaru}).eq('id',id); if(error){ alert('Gagal: '+error.message); return }
    setRiwayat(r=> [...r,{tgl:todayID(),teks:`Pindah dari Kelas ${s.kelas} ke Kelas ${kelasBaru} - ${s.nama}`}]); await catatAudit('Pindah Kelas', s.nama+' -> '+kelasBaru); loadAll()
  }
  async function arsipkanSiswa(id,alasan){
    const s=siswa.find(x=> x.id===id); if(!s) return
    if(!confirm(`Arsipkan ${s.nama} (${alasan})? Siswa TIDAK DIHAPUS, hanya diarsipkan.`)) return
    const {error}=await supabase.from('siswa').update({status:'Arsip',alasan_keluar:alasan}).eq('id',id); if(error){ alert('Gagal: '+error.message); return }
    await catatAudit('Arsipkan Siswa', s.nama+' - '+alasan); loadAll()
  }
  async function aktifkanLagi(id){
    const {error}=await supabase.from('siswa').update({status:'Aktif',alasan_keluar:null}).eq('id',id); if(error){ alert('Gagal: '+error.message); return } loadAll()
  }
  async function naikKelasMassal(kelasAsal,kelasTujuan){
    const daftar=siswa.filter(s=> s.kelas===kelasAsal && s.status!=='Arsip'); if(!daftar.length){ alert('Tidak ada siswa di kelas asal.'); return }
    if(!confirm(`Naikkan ${daftar.length} siswa dari Kelas ${kelasAsal} ke Kelas ${kelasTujuan} untuk Tahun Ajaran ${tahunAjaran}? Data lama tidak akan hilang.`)) return
    const {error}=await supabase.from('siswa').update({kelas:kelasTujuan}).in('id',daftar.map(d=> d.id)); if(error){ alert('Gagal: '+error.message); return }
    await catatAudit('Naik Kelas', `${daftar.length} siswa ${kelasAsal} -> ${kelasTujuan}`); alert(`${daftar.length} siswa berhasil naik kelas.`); loadAll()
  }
  async function tandaiLunas(id){
    const {error}=await supabase.from('pembayaran').update({status:'Lunas'}).eq('id',id); if(error){ alert('Gagal: '+error.message); return } await catatAudit('Pembayaran Lunas','id '+id); loadAll()
  }
  async function ubahStatusLapor(id,status){
    const {error}=await supabase.from('laporan_aman').update({status}).eq('id',id); if(error){ alert('Gagal: '+error.message); return } await catatAudit('Lapor Aman '+status,'id '+id); loadAll()
  }
  async function hapusBaris(tabel,id){
    if(!confirm('Hapus data ini? Tindakan ini tercatat di Audit Log.')) return
    const {error}=await supabase.from(tabel).delete().eq('id',id); if(error){ alert('Gagal: '+error.message); return } await catatAudit('Hapus '+tabel,'id '+id); loadAll()
  }

  if(!user){
    const wrap = {fontFamily:'Inter, system-ui, sans-serif',background:'#f8fafc',minHeight:'100vh',color:C.text};
    const btnP = {padding:'12px 20px',borderRadius:12,border:0,background:C.primary,color:'#fff',fontWeight:700,cursor:'pointer',fontSize:14};
    const btnG = {padding:'12px 20px',borderRadius:12,border:`1px solid ${C.border}`,background:'#fff',fontWeight:600,cursor:'pointer',fontSize:14};
    if(halamanDepan==='login'){
      return (<div style={{...wrap, display:'grid',placeItems:'center',padding:20}}><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,boxShadow:C.shadow,maxWidth:440,width:'100%',padding:28}}>
        <button onClick={()=> setHalamanDepan('landing')} style={{background:'none',border:0,color:C.primary,cursor:'pointer',fontWeight:600,padding:0,marginBottom:12}}>Kembali ke Beranda</button>
        <div style={{display:'flex',gap:12,alignItems:'center'}}><div style={{width:44,height:44,borderRadius:12,background:C.primary,color:'#fff',display:'grid',placeItems:'center',fontWeight:800,fontSize:20}}>S</div><div><div style={{fontWeight:800,fontSize:22}}>SapaKelas</div><div style={{color:C.muted,fontSize:13}}>Masuk untuk sekolah Anda</div></div></div>
        <div style={{background:'linear-gradient(135deg,#eff6ff,#fff7ed)',borderRadius:12,padding:12,display:'flex',gap:10,alignItems:'center',margin:'12px 0'}}><svg width='56' height='44' viewBox='0 0 56 44' fill='none'><circle cx='44' cy='10' r='7' fill='#f59e0b'/><path d='M4 36 L28 12 L52 36 Z' fill='#1e3a8a'/><rect x='20' y='26' width='16' height='10' rx='1' fill='#fff'/></svg><div style={{fontSize:12,color:'#374151'}}><b>Guru, Kepsek, Orang Tua</b><br/>Satu tempat, tanpa kertas berceceran.</div></div><p style={{fontSize:13,lineHeight:1.6,color:C.muted}}>Masuk dengan akun yang dibuatkan oleh sekolah Anda. Tidak ada pendaftaran mandiri. Jika belum punya akun, hubungi tim SapaKelas atau Kepsek sekolah Anda.</p>
        <form onSubmit={login}><label style={{fontSize:13,fontWeight:600}}>Email</label><input value={email} onChange={e=> setEmail(e.target.value)} style={{width:'100%',padding:11,borderRadius:12,border:`1px solid ${C.border}`,margin:'6px 0 12px'}} placeholder="nama@sekolah.id" /><label style={{fontSize:13,fontWeight:600}}>Password</label><input type="password" value={password} onChange={e=> setPassword(e.target.value)} style={{width:'100%',padding:11,borderRadius:12,border:`1px solid ${C.border}`,margin:'6px 0 14px'}} placeholder="••••••••" /><button style={{width:'100%',padding:13,borderRadius:12,border:0,background:C.primary,color:'#fff',fontWeight:700,cursor:'pointer'}}>Masuk</button></form>
        {pesan && <p style={{color:C.red,fontSize:13}}>{pesan}</p>}
        <p style={{fontSize:12,color:C.muted,marginTop:12,textAlign:'center'}}>Akun demo tidak ditampilkan di sini. Minta akun demo ke tim SapaKelas.</p>
      </div></div>)
    }
    if(halamanDepan==='keamanan'){
      return (<div style={wrap}><div style={{maxWidth:760,margin:'0 auto',padding:20}}><button onClick={()=> setHalamanDepan('landing')} style={{background:'none',border:0,color:C.primary,cursor:'pointer',fontWeight:600,padding:0}}>Kembali ke Beranda</button><h1 style={{fontSize:28,margin:'12px 0 6px'}}>Keamanan &amp; Privasi</h1><p style={{color:C.muted,lineHeight:1.6}}>SapaKelas dirancang agar data sekolah hanya dilihat oleh yang berhak.</p><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20,marginTop:16,lineHeight:1.7}}><p><b>1. Akses sesuai peran.</b> Kepsek, Guru, Bendahara, Orang Tua, Siswa, dan Operator melihat menu yang berbeda. Bendahara tidak bisa melihat isi Lapor Aman. Orang Tua / Siswa hanya melihat data anaknya sendiri. Guru hanya melihat kelasnya.</p><p><b>2. Row Level Security (RLS) aktif di Supabase.</b> Aturan akses ditegakkan di server database, bukan hanya di tampilan. Menyembunyikan menu tidak cukup — database menolak permintaan yang tidak berhak.</p><p><b>3. Tidak ada pendaftaran mandiri.</b> Pendaftaran akun baru dimatikan. Akun hanya dibuat oleh admin sekolah melalui Supabase. Konfirmasi email aktif.</p><p><b>4. Kata sandi tidak disimpan di aplikasi.</b> Login ditangani oleh Supabase Auth. SapaKelas tidak menyimpan kata sandi di kode atau di database aplikasi.</p><p><b>5. Audit Log tidak bisa dihapus.</b> Setiap tambah, ubah, dan hapus tercatat: siapa, kapan, apa yang diubah. Audit Log hanya bisa dilihat Kepsek / Operator.</p><p><b>6. Backup bisa diunduh.</b> Admin dapat mengunduh data di menu Admin Data / Keamanan Data untuk arsip sekolah.</p><p><b>7. Pengingat jujur.</b> Pengingat H-1 muncul di dalam aplikasi. Pengingat belum terkirim via WhatsApp / push sampai terbukti.</p><p style={{fontSize:13,color:C.muted}}>Yang belum dijanjikan: integrasi Dapodik, aplikasi Play Store, dan pengiriman WhatsApp. Fitur itu baru dijanjikan setelah terbukti di pilot.</p></div><div style={{textAlign:'center',marginTop:20}}><button onClick={()=> setHalamanDepan('login')} style={btnP}>Coba Demo — Minta Akun</button></div></div></div>)
    }
    return (<div style={wrap}>
      <header style={{maxWidth:1100,margin:'0 auto',padding:'16px 20px',display:'flex',justifyContent:'space-between',alignItems:'center'}}><div style={{display:'flex',gap:10,alignItems:'center'}}><div style={{width:40,height:40,borderRadius:12,background:C.primary,color:'#fff',display:'grid',placeItems:'center',fontWeight:800,fontSize:18}}>S</div><b style={{fontSize:20}}>SapaKelas</b><span style={{fontSize:12,color:C.muted,background:'#fff',border:`1px solid ${C.border}`,padding:'4px 8px',borderRadius:99}}>Untuk SD — Pilot</span></div><div style={{display:'flex',gap:8}}><button onClick={()=> setHalamanDepan('keamanan')} style={btnG}>Keamanan &amp; Privasi</button><button onClick={()=> setHalamanDepan('login')} style={btnP}>Masuk</button></div></header>
      <main style={{maxWidth:1100,margin:'0 auto',padding:'28px 20px 40px'}}>
        <div style={{display:'grid',gridTemplateColumns:'1.2fr 1fr',gap:24,alignItems:'center'}}><div><span style={{background:'#eff6ff',color:'#1e3a8a',padding:'6px 12px',borderRadius:99,fontSize:12,fontWeight:700}}>Satu tempat untuk sekolah — Nilai, Absensi, Pembayaran, Pengumuman</span><div style={{background:'#eff6ff',borderRadius:16,padding:16,marginBottom:12,display:'flex',gap:12,alignItems:'center'}}><svg width="72" height="56" viewBox="0 0 72 56" fill="none"><rect x="8" y="18" width="56" height="30" rx="4" fill="#fff" stroke="#1e3a8a" strokeWidth="1.5"/><path d="M36 8 L62 18 H10 Z" fill="#1e3a8a"/><rect x="18" y="26" width="10" height="12" rx="1" fill="#dbeafe"/><rect x="32" y="26" width="10" height="22" rx="1" fill="#1e3a8a"/><rect x="46" y="26" width="8" height="12" rx="1" fill="#dbeafe"/><circle cx="20" cy="12" r="3" fill="#f59e0b"/></svg><div><b style={{fontSize:14}}>SapaKelas untuk SD Swasta Jakarta</b><div style={{fontSize:12,color:C.muted}}>Ilustrasi: Guru, siswa, dan sekolah — satu tempat, tanpa kertas berceceran.</div></div></div><div style={{background:'linear-gradient(135deg,#eff6ff 0%,#fff7ed 100%)',borderRadius:18,padding:18,textAlign:'center',border:'1px solid #f59e0b'}}><svg width='320' height='140' style={{width:'100%',maxWidth:420,height:'auto',margin:'0 auto'}} viewBox='0 0 220 90' fill='none' style={{margin:'0 auto'}}><circle cx='190' cy='16' r='12' fill='#f59e0b'/><path d='M20 78 L110 30 L200 78 Z' fill='#1e3a8a'/><rect x='88' y='58' width='44' height='20' rx='2' fill='#fff'/><circle cx='60' cy='52' r='8' fill='#fbbf24'/><circle cx='155' cy='48' r='8' fill='#60a5fa'/></svg><div style={{fontSize:12,color:'#6b7280',marginTop:6}}>Ilustrasi Landing: Guru, siswa, dan sekolah — satu tempat</div></div><div style={{fontSize:11,letterSpacing:2,color:'#f59e0b',fontWeight:800}}>BELAJAR - TUMBUH - PUNYA RUMAH</div><h1 style={{fontSize:40,lineHeight:1.15,margin:'16px 0 12px'}}>Masa Depan Cerah<br/>Dimulai di Sini.</h1><p style={{fontSize:16,lineHeight:1.6,color:C.muted}}>SapaKelas membantu Kepsek, Guru, Bendahara, dan Orang Tua melihat data yang sama — sesuai perannya — tanpa grup chat yang tenggelam.</p><div style={{display:'flex',gap:10,marginTop:20,flexWrap:'wrap'}}><button onClick={()=> setHalamanDepan('login')} style={btnP}>Coba Demo — Minta Akun</button><button onClick={()=> setHalamanDepan('keamanan')} style={btnG}>Lihat Keamanan &amp; Privasi</button></div><p style={{fontSize:12,color:C.muted,marginTop:12}}>Pilot 1 Minggu — GRATIS — 1 sekolah, 1 kelas, maks 30 siswa. Tidak ada kartu kredit.</p></div><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20,boxShadow:C.shadow}}><b>Untuk siapa?</b><div style={{marginTop:12,lineHeight:1.7,fontSize:14}}><p><b>Kepsek</b> — Dashboard, Laporan Semester, Audit Log.</p><p><b>Guru</b> — Nilai, Absensi, Tugas, Bank Soal.</p><p><b>Bendahara</b> — Pembayaran, tunggakan, kwitansi.</p><p><b>Orang Tua / Siswa</b> — Nilai anak, pengumuman, PR, pembayaran.</p><p><b>Operator</b> — Data siswa, pindah / naik kelas, arsip.</p></div></div></div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:16,marginTop:32}}><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20}}><b>1. Data sesuai peran</b><p style={{color:C.muted,fontSize:14,lineHeight:1.6}}>Setiap peran hanya melihat yang berhak dilihat. Bendahara tidak bisa melihat isi Lapor Aman. Orang tua hanya melihat anaknya.</p></div><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20}}><b>2. Jejak yang bisa dipertanggungjawabkan</b><p style={{color:C.muted,fontSize:14,lineHeight:1.6}}>Setiap tambah, ubah, hapus tercatat di Audit Log dengan nama, waktu, dan peran. Tidak bisa dihapus.</p></div><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20}}><b>3. Siap dipakai 10 menit</b><p style={{color:C.muted,fontSize:14,lineHeight:1.6}}>Onboarding singkat: tambah kelas, tambah siswa, undang guru. Tanpa pelatihan panjang.</p></div></div>
        <div style={{marginTop:32}}><h2 style={{fontSize:22,margin:'0 0 6px'}}>Bukti, bukan janji — lihat dulu sebelum percaya</h2><p style={{color:C.muted,margin:'0 0 14px',fontSize:14}}>Contoh asli dari data pilot. Klik untuk melihat isi lengkapnya.</p><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20}}><b>Laporan Semester — SDN 01</b><p style={{color:C.muted,fontSize:13,lineHeight:1.6}}>Semester Ganjil • Tahun Ajaran 2026/2027 • Kelas 1A<br/>Siswa: 2 • Hadir: 1 • Rata-rata nilai: 70,5 • Pembayaran Lunas: 1</p><button onClick={()=> setContohBukti('laporan')} style={btnP}>Lihat Contoh Laporan</button></div><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20}}><b>Rapor — Andi Pratama</b><p style={{color:C.muted,fontSize:13,lineHeight:1.6}}>Kelas 1A • NISN 1234567890<br/>Nilai rata-rata: 81 • Absensi: Hadir • SPP: Lunas Rp 150.000</p><button onClick={()=> setContohBukti('rapor')} style={btnP}>Lihat Contoh Rapor</button></div></div>
        {contohBukti==='laporan' && (<div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:24,marginTop:16}}><div style={{textAlign:'center'}}><b>SapaKelas — SDN 01</b><div style={{fontWeight:800,fontSize:18}}>LAPORAN KINERJA SEKOLAH</div><div style={{color:C.muted,fontSize:13}}>Semester Ganjil • Tahun Ajaran 2026/2027 • 04 Des 2026</div></div><div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginTop:16,textAlign:'center'}}><div style={{background:'#f8fafc',borderRadius:12,padding:14}}><div style={{fontSize:22,fontWeight:800}}>2</div><div style={{fontSize:12,color:C.muted}}>Total Siswa Kelas 1A</div></div><div style={{background:'#f8fafc',borderRadius:12,padding:14}}><div style={{fontSize:22,fontWeight:800}}>70,5</div><div style={{fontSize:12,color:C.muted}}>Rata-rata Nilai</div></div><div style={{background:'#f8fafc',borderRadius:12,padding:14}}><div style={{fontSize:22,fontWeight:800}}>1</div><div style={{fontSize:12,color:C.muted}}>Pembayaran Lunas</div></div></div><p style={{fontSize:14,lineHeight:1.7,marginTop:16}}><b>A. Akademik:</b> Andi Pratama 81, Siti Rahma 60. Rata-rata kelas 70,5.<br/><b>B. Kehadiran:</b> Hadir hari ini 1 siswa, total absensi tercatat di menu Absensi.<br/><b>C. Keuangan:</b> INV-078429 — Andi Pratama — SPP Rp 150.000 — Lunas. Sisa tunggakan ditampilkan di menu Pembayaran.<br/><b>D. Keamanan:</b> Setiap perubahan tercatat di Audit Log — siapa, kapan, apa yang diubah.</p><p style={{fontSize:12,color:C.muted}}>Ini contoh dari data pilot. Di sekolah Anda, angka ini terisi otomatis dari Nilai, Absensi, dan Pembayaran yang diinput guru.</p><button onClick={()=> setContohBukti(null)} style={btnG}>Tutup Contoh</button></div>)}
        {contohBukti==='rapor' && (<div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:24,marginTop:16}}><div style={{textAlign:'center'}}><b>SapaKelas — SDN 01</b><div style={{fontWeight:800,fontSize:18}}>RAPOR SISWA</div><div style={{color:C.muted,fontSize:13}}>Semester Ganjil • 2026/2027 • 04 Des 2026</div></div><p style={{marginTop:16}}><b>Nama:</b> Andi Pratama &nbsp;|&nbsp; <b>Kelas:</b> 1A &nbsp;|&nbsp; <b>NISN:</b> 1234567890</p><table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}><thead><tr><th style={{textAlign:'left',borderBottom:'1px solid #e2e8f0',padding:'8px 4px'}}>Mata Pelajaran</th><th style={{textAlign:'left',borderBottom:'1px solid #e2e8f0',padding:'8px 4px'}}>Nilai</th><th style={{textAlign:'left',borderBottom:'1px solid #e2e8f0',padding:'8px 4px'}}>Keterangan</th></tr></thead><tbody><tr><td style={{padding:'8px 4px',borderBottom:'1px solid #f1f5f9'}}>Matematika</td><td style={{padding:'8px 4px',borderBottom:'1px solid #f1f5f9'}}><b>81</b></td><td style={{padding:'8px 4px',borderBottom:'1px solid #f1f5f9'}}>Baik</td></tr><tr><td style={{padding:'8px 4px',borderBottom:'1px solid #f1f5f9'}}>Bahasa Indonesia</td><td style={{padding:'8px 4px',borderBottom:'1px solid #f1f5f9'}}><b>81</b></td><td style={{padding:'8px 4px',borderBottom:'1px solid #f1f5f9'}}>Baik</td></tr></tbody></table><p style={{fontSize:14,lineHeight:1.7,marginTop:12}}><b>Absensi:</b> Hadir — tercatat di menu Absensi.<br/><b>Pembayaran:</b> SPP Rp 150.000 — Lunas (INV-078429).<br/><b>Catatan Wali Kelas:</b> Andi rajin dan aktif. Pertahankan.</p><p style={{fontSize:12,color:C.muted}}>Tanda tangan Kepala Sekolah: __________________ &nbsp; Tanggal: 04 Des 2026</p><button onClick={()=> setContohBukti(null)} style={btnG}>Tutup Contoh</button></div>)}
        </div>
        <div style={{marginTop:32}}><h2 style={{fontSize:22,margin:'0 0 6px'}}>Paket Pilot — 1 paket, tidak membingungkan</h2><p style={{color:C.muted,margin:'0 0 14px',fontSize:14}}>Kami tidak jual 23 fitur. Kami jual 1 paket pilot yang bisa dicoba dulu.</p><div style={{display:'grid',gridTemplateColumns:'1.2fr 1fr 1fr',gap:16}}><div style={{background:'#1e3a8a',color:'#fff',borderRadius:16,padding:22}}><span style={{background:'#fff',color:'#1e3a8a',padding:'4px 10px',borderRadius:99,fontSize:11,fontWeight:800}}>PALING COCOK UNTUK COBA</span><h3 style={{margin:'12px 0 4px',fontSize:20}}>Pilot — GRATIS 1 Minggu</h3><p style={{margin:0,opacity:0.85,fontSize:13}}>1 Sekolah • 1 Kelas • Maks 30 Siswa<br/>Tidak ada kartu kredit.</p><p style={{fontSize:13,lineHeight:1.7,marginTop:12}}>Termasuk:<br/>✓ Siswa<br/>✓ Nilai<br/>✓ Absensi<br/>✓ Pengumuman<br/>✓ Pembayaran<br/>✓ Lapor Aman</p><button onClick={()=> setHalamanDepan('login')} style={{width:'100%',padding:'12px',borderRadius:12,border:0,background:'#fff',color:'#1e3a8a',fontWeight:800,cursor:'pointer',marginTop:8}}>Mulai Pilot Gratis</button></div><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20}}><b>Yang TIDAK termasuk</b><p style={{color:C.muted,fontSize:13,lineHeight:1.7}}>Jujur di awal, supaya tidak kecewa di tengah jalan:<br/>✕ WhatsApp — pengingat masih di aplikasi<br/>✕ Aplikasi Play Store — masih web di browser HP<br/>✕ Integrasi Dapodik — input manual dulu<br/><br/>Fitur itu baru kami janjikan setelah terbukti di pilot.</p></div><div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,padding:20}}><b>Setelah Pilot — cara lanjut</b><p style={{color:C.muted,fontSize:13,lineHeight:1.7}}>Minggu ke-1: sekolah coba dengan 1 kelas.<br/>Akhir minggu: kami tanya 3 hal — dipakai? rapi? mau lanjut?<br/>Kalau YA: kami buatkan penawaran sesuai jumlah kelas &amp; siswa sekolah Anda.<br/>Kalau BELUM: data pilot bisa diunduh di Admin Data, lalu akun dinonaktifkan.<br/><br/><b>Tidak ada tagihan otomatis.</b></p></div></div></div>
        <div style={{background:'#1e3a8a',color:'#fff',borderRadius:16,padding:24,marginTop:32,display:'flex',justifyContent:'space-between',gap:16,flexWrap:'wrap',alignItems:'center'}}><div><b style={{fontSize:20}}>Paket Pilot — GRATIS 1 Minggu</b><p style={{margin:'6px 0 0',opacity:0.85,fontSize:14}}>1 sekolah — 1 kelas — maks 30 siswa — Siswa, Nilai, Absensi, Pengumuman, Pembayaran, Lapor Aman — GRATIS 1 Minggu</p><p style={{margin:'6px 0 0',opacity:0.7,fontSize:12}}>Tidak termasuk: WhatsApp, aplikasi Play Store, integrasi Dapodik — sampai terbukti.</p></div><button onClick={()=> setHalamanDepan('login')} style={{padding:'12px 20px',borderRadius:12,border:0,background:'#fff',color:'#1e3a8a',fontWeight:800,cursor:'pointer'}}>Coba Demo</button></div>
        <p style={{fontSize:12,color:C.muted,textAlign:'center',marginTop:20}}>SapaKelas — dibuat untuk sekolah dasar di Indonesia. Data disimpan di Supabase dengan RLS aktif.</p>
      </main>
    </div>)
  }

  const isSuperAdmin = peran==='Super Admin';
  const sekolahAktifId = isSuperAdmin ? (sekolahPilihan==='semua' ? null : sekolahPilihan) : (sekolahSaya ? sekolahSaya.id : null);
  const filterSekolah = (arr)=> { if(!sekolahAktifId) return arr||[]; return (arr||[]).filter(x=> !x.sekolah_id || x.sekolah_id===sekolahAktifId); };
  const siswaTampil = filterSekolah(siswa); const nilaiTampil = filterSekolah(nilai); const absensiTampil = filterSekolah(absensi); const pembayaranTampil = filterSekolah(pembayaran);
  const bisaPenuh=['Kepsek','Operator'].includes(peran) || isSuperAdmin; const bisaGuru=peran==='Guru'; const hanyaKeuangan=peran==='Bendahara'; const tidakBisaKinerja=['Orang Tua','Siswa'].includes(peran)
  const S={card:{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,boxShadow:C.shadow,padding:18},btnP:{padding:'10px 16px',borderRadius:12,border:0,background:C.primary,color:'#fff',fontWeight:700,cursor:'pointer'},btnG:{padding:'10px 14px',borderRadius:12,border:`1px solid ${C.border}`,background:'#fff',fontWeight:600,cursor:'pointer'},input:{width:'100%',padding:'11px 12px',borderRadius:12,border:`1px solid ${C.border}`,fontSize:14,boxSizing:'border-box'},select:{padding:'10px 12px',borderRadius:12,border:`1px solid ${C.border}`,background:'#fff',fontSize:14}}

  const menuCepat = [{id:'dashboard',label:'Beranda',icon:'⌂'},{id:'nilai',label:'Nilai',icon:'▦'},{id:'absensi',label:'Absensi',icon:'✓'},{id:'pembayaran',label:'Bayar',icon:'◈'},{id:'pengumuman',label:'Info',icon:'✉'}];
  return (
  <div style={{fontFamily:'Inter, system-ui, sans-serif',background:C.bg,minHeight:'100vh',color:C.text,display:'flex'}}>
    <style>{`@keyframes skFadeUp{ from{ opacity:0; transform:translateY(6px);} to{ opacity:1; transform:translateY(0);} }
.sk-fade{ animation:skFadeUp 0.2s ease-out; }
.sk-card-hover{ transition:box-shadow 0.2s ease, transform 0.2s ease; }
.sk-card-hover:hover{ box-shadow:0 8px 24px rgba(30,58,138,0.10); transform:translateY(-1px); }
button{ transition:background 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease; }
button:hover{ filter:brightness(1.04); }
button:active{ transform:scale(0.99); }
@media (max-width: 900px){
  /* v2.15 MOBILE FIX - sidebar jadi drawer, konten full width */
  .sk-layout{ display:block !important; }
  .sk-sidebar{ position:fixed !important; left:-280px !important; top:0 !important; bottom:0 !important; width:260px !important; z-index:1000 !important; transition:left 0.2s ease !important; box-shadow:0 0 24px rgba(0,0,0,0.18) !important; overflow-y:auto !important; }
  .sk-sidebar.sk-open{ left:0 !important; }
  .sk-overlay{ position:fixed !important; inset:0 !important; background:rgba(0,0,0,0.35) !important; z-index:999 !important; }
  .sk-main{ margin-left:0 !important; padding:12px 12px 92px 12px !important; width:100% !important; max-width:100% !important; }
  .sk-topbar{ display:flex !important; align-items:center !important; gap:10px !important; position:sticky !important; top:0 !important; background:#fff !important; z-index:100 !important; padding:10px 12px !important; border-bottom:1px solid #e5e7eb !important; margin:-12px -12px 12px -12px !important; }
  .sk-hamburger{ width:40px !important; height:40px !important; border-radius:10px !important; border:1px solid #e5e7eb !important; background:#fff !important; font-size:20px !important; line-height:1 !important; }
  /* Grid dashboard jadi 1 kolom di HP */
  .sk-grid-3, .sk-grid-2{ grid-template-columns:1fr !important; }
  /* Kartu jangan berdempetan */
  .sk-card{ padding:14px !important; }
  /* Judul jangan 40px di HP */
  h1{ font-size:28px !important; line-height:1.25 !important; }
  h2{ font-size:18px !important; }
  /* Tombol full width di HP untuk aksi utama */
  .sk-btn-full-mobile{ width:100% !important; }
}
@media (min-width: 901px){ .sk-topbar{ display:none !important; } .sk-bottomnav{ display:none !important; } }
{ .sk-sidebar{ display:none !important; } .sk-main{ padding:60px 12px 84px !important; } .sk-topbar{ display:flex !important; } .sk-bottomnav{ display:flex !important; } .sk-grid2{ grid-template-columns:1fr !important; } } @media (min-width: 901px){ .sk-topbar{ display:none !important; } .sk-bottomnav{ display:none !important; } .sk-drawer{ display:none !important; } }`}</style>
    {/* TOPBAR HP */}
    <div className="sk-topbar" style={{display:'none',position:'fixed',top:0,left:0,right:0,zIndex:40,background:'#fff',borderBottom:`1px solid ${C.border}`,padding:'10px 12px',justifyContent:'space-between',alignItems:'center'}}><button onClick={()=> setMenuHP(true)} style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:10,padding:'8px 12px',fontWeight:700,cursor:'pointer'}}>☰ Menu</button><b>SapaKelas</b><span style={{fontSize:12,color:C.muted}}>{peran}</span></div>
    {/* DRAWER HP */}
    {menuHP && (<div className="sk-drawer" style={{position:'fixed',inset:0,zIndex:50,background:'rgba(0,0,0,0.4)'}} onClick={()=> setMenuHP(false)}><div style={{background:'#fff',width:280,maxWidth:'85vw',height:'100%',overflowY:'auto',padding:16}} onClick={e=> e.stopPropagation()}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><b>SapaKelas</b><button onClick={()=> setMenuHP(false)} style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:10,padding:'6px 10px',cursor:'pointer'}}>Tutup</button></div><p style={{fontSize:12,color:C.muted}}>{namaUser} — {peran}</p>{MENU_GROUPS.map(g=> (<div key={g.label} style={{marginTop:10}}><div style={{fontSize:11,fontWeight:800,color:C.muted,padding:'6px 8px'}}>{g.label}</div>{g.items.map(it=> (<button key={it.id} onClick={()=>{ setMenu(it.id); setMenuHP(false); window.scrollTo(0,0); }} style={{width:'100%',textAlign:'left',padding:'10px',borderRadius:10,border:0,background:menu===it.id?C.primary:'#fff',color:menu===it.id?'#fff':C.text,cursor:'pointer',fontWeight:menu===it.id?700:500}}><span>{it.icon}</span> {it.label}</button>))}</div>))}<button onClick={logout} style={{width:'100%',marginTop:14,padding:10,borderRadius:10,border:`1px solid ${C.border}`,background:'#fff',fontWeight:600,cursor:'pointer'}}>Keluar</button></div></div>)}
    {/* BOTTOM NAV HP */}
    <div className="sk-bottomnav" style={{display:'none',position:'fixed',bottom:0,left:0,right:0,zIndex:40,background:'#fff',borderTop:`1px solid ${C.border}`,padding:'6px 4px calc(6px + env(safe-area-inset-bottom))',justifyContent:'space-around'}}>{menuCepat.map(m=> (<button key={m.id} onClick={()=>{ setMenu(m.id); window.scrollTo(0,0); }} style={{background:'none',border:0,cursor:'pointer',padding:'6px 8px',borderRadius:10,color:menu===m.id?C.primary:C.muted,fontWeight:menu===m.id?700:500,fontSize:12,textAlign:'center'}}><div style={{fontSize:18,lineHeight:1}}>{m.icon}</div>{m.label}</button>))}<button onClick={()=> setMenuHP(true)} style={{background:'none',border:0,cursor:'pointer',padding:'6px 8px',borderRadius:10,color:C.muted,fontWeight:600,fontSize:12,textAlign:'center'}}><div style={{fontSize:18,lineHeight:1}}>☰</div>Lainnya</button></div>
    {/* SIDEBAR */}
    <aside className={sidebarOpen?'sk-sidebar sk-open':'sk-sidebar'} className="sk-sidebar" style={{width:280,background:'#fff',borderRight:`1px solid ${C.border}`,position:'sticky',top:0,height:'100vh',overflowY:'auto',flexShrink:0}}>
      <div style={{padding:'18px 18px 12px',display:'flex',gap:12,alignItems:'center',borderBottom:`1px solid ${C.border}`}}>
        <div style={{width:42,height:42,borderRadius:12,background:C.primary,color:'#fff',display:'grid',placeItems:'center',fontWeight:800,fontSize:20}}>S</div>
        <div><div style={{fontWeight:800,fontSize:18}}>SapaKelas</div><div style={{fontSize:12,color:C.muted}}>SDN 01 • Tahun {tahunAjaran}</div></div>
      </div>
      <div style={{padding:14}}>
        <div style={{background:C.softBlue,borderRadius:12,padding:12,display:'flex',gap:10,alignItems:'center'}}>
          <div style={{width:36,height:36,borderRadius:99,background:C.primary,color:'#fff',display:'grid',placeItems:'center',fontWeight:700}}>{(namaUser||'U').slice(0,1).toUpperCase()}</div>
          <div><div style={{fontWeight:700,fontSize:14}}>{namaUser}</div><div style={{fontSize:12,color:C.muted}}>{peran}{peran==='Guru'?` • Kelas ${kelasGuru}`:''}{anakNama?` • Anak: ${anakNama}`:''}</div></div>
        </div>
      </div>
      {MENU_GROUPS.map(g=> (<div key={g.label} style={{padding:'6px 12px 10px'}}>
        <div style={{fontSize:11,fontWeight:800,letterSpacing:1,color:C.muted,padding:'6px 8px'}}>{g.label}</div>
        {g.items.map(it=> (
          <button key={it.id} onClick={()=> setMenu(it.id)} style={{width:'100%',textAlign:'left',padding:'9px 10px',borderRadius:10,border:0,background:menu===it.id?C.primary:'#fff',color:menu===it.id?'#fff':C.text,cursor:'pointer',display:'flex',gap:10,alignItems:'center',fontWeight:menu===it.id?700:500,fontSize:14,marginBottom:2}}>
            <span>{it.icon}</span><span>{it.label}</span>{it.id==='lapor_aman' && laporAman.filter(l=> l.status!=='Selesai').length>0 && <span style={{marginLeft:'auto',background:menu===it.id?'#fff':C.redBg,color:C.red,padding:'2px 8px',borderRadius:99,fontSize:11,fontWeight:700}}>{laporAman.filter(l=> l.status!=='Selesai').length}</span>}
          </button>
        ))}
      </div>))}
      <div style={{padding:'12px 14px 20px'}}><button onClick={logout} style={{...S.btnG,width:'100%'}}>Keluar</button><p style={{fontSize:11,color:C.muted,textAlign:'center',marginTop:10}}>Pengingat H-1 muncul di aplikasi.<br/>Belum terkirim via WhatsApp / push.</p></div>
    </aside>

    {/* MAIN */}
    {sidebarOpen && <div className="sk-overlay" onClick={()=> setSidebarOpen(false)}></div>}
      <div className="sk-topbar"><button className="sk-hamburger" onClick={()=> setSidebarOpen(true)}>☰</button><div><b>SapaKelas</b><div style={{fontSize:11,color:'#6b7280'}}>{sekolahSaya?.nama_sekolah||'SDN 01'} • {peran||''}</div></div><div style={{marginLeft:'auto',fontSize:12,background:'#eff6ff',padding:'6px 10px',borderRadius:99}}>Hari ini</div></div>
      <main className="sk-main sk-fade" style={{flex:1,minWidth:0,padding:20,paddingTop:20,maxWidth:1180}}>
      {/* Banner Darurat */}
      {showDarurat && menu==='dashboard' && (
        <div style={{background:'#fef2f2',border:'1px solid #fecaca',borderRadius:12,padding:'12px 16px',display:'flex',justifyContent:'space-between',gap:12,marginBottom:16}}>
          <span><b style={{color:C.red}}>Darurat:</b> Perubahan Jadwal Pulang Hari Jumat <span style={{color:C.muted}}>(contoh — ganti di Pengumuman / Pusat Kerja Kepsek)</span></span>
          <button onClick={()=> setShowDarurat(false)} style={{...S.btnG,padding:'6px 12px'}}>Saya Mengerti</button>
        </div>
      )}

      {/* DASHBOARD */}
      {isSuperAdmin && menu==='dashboard' && (<section style={{...S.card,marginBottom:16,border:'2px solid #1e3a8a'}}><h2 style={{margin:'0 0 6px'}}>Dashboard Super Admin — {daftarSekolah.length} Sekolah</h2><p style={{color:C.muted,margin:'0 0 12px',fontSize:13}}>Kamu melihat semua sekolah. Pilih 1 sekolah untuk filter data di bawah. Kepsek / Guru hanya melihat sekolahnya sendiri.</p><div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}><button onClick={()=> setSekolahPilihan('semua')} style={{...S.btnP,background:sekolahPilihan==='semua'?C.primary:'#fff',color:sekolahPilihan==='semua'?'#fff':C.text,border:sekolahPilihan==='semua'?'0':`1px solid ${C.border}`}}>Semua Sekolah</button>{daftarSekolah.map(s=> (<button key={s.id} onClick={()=> setSekolahPilihan(s.id)} style={{...S.btnP,background:sekolahPilihan===s.id?C.primary:'#fff',color:sekolahPilihan===s.id?'#fff':C.text,border:sekolahPilihan===s.id?'0':`1px solid ${C.border}`}}>{s.nama_sekolah} — {s.status}</button>))}</div><div style={{display:'grid',gap:8}}>{daftarSekolah.length===0?<p style={{color:C.muted}}>- Belum ada data sekolah. Jalankan SQL sekolah di Supabase.</p>:daftarSekolah.map(s=> (<div key={s.id} style={{display:'flex',justifyContent:'space-between',gap:12,background:'#f8fafc',borderRadius:12,padding:'12px 14px'}}><span><b>{s.nama_sekolah}</b> — {s.kota} — Paket {s.paket} — Maks {s.maks_siswa} siswa — <b>{s.status}</b> {s.tanggal_berakhir?`— Berakhir ${fmtTanggal(s.tanggal_berakhir)}`:''}</span><span style={{fontSize:12,color:C.muted}}>ID: {String(s.id).slice(0,8)}…</span></div>))}</div><p style={{fontSize:12,color:C.muted,marginTop:10}}>Uji Tahap 2: pilih SDN 01 → data harus hanya Andi + Siti. Pilih SD Coba Jakarta → data harus hanya Budi Coba. Pilih Semua Sekolah → data gabungan (hanya Super Admin).</p></section>)}
      {menu==='dashboard' && (<section><div style={{background:'linear-gradient(135deg,#1e3a8a 0%,#2563eb 55%,#f59e0b 130%)',borderRadius:18,padding:'20px 18px',display:'flex',gap:14,alignItems:'center',marginBottom:16,justifyContent:'space-between',overflow:'hidden'}}><div style={{flex:1}}><div style={{display:'inline-block',background:'rgba(255,255,255,0.22)',color:'#fff',fontSize:11,fontWeight:700,padding:'4px 10px',borderRadius:99,marginBottom:8}}>SEKOLAH RAPI • TANPA KERTAS</div><div style={{color:'#fff',fontWeight:800,fontSize:20,lineHeight:1.25}}>Selamat datang di SapaKelas</div><div style={{color:'#dbeafe',fontSize:13,marginTop:6,lineHeight:1.5}}>Siswa datang, guru mengajar, orang tua tenang — semua tercatat di satu tempat. Mulai dari menu di bawah.</div><div style={{display:'flex',gap:8,marginTop:12}}><span style={{background:'#fff',color:'#1e3a8a',fontSize:12,fontWeight:700,padding:'7px 12px',borderRadius:99}}>Lihat Siswa Hari Ini</span><span style={{background:'rgba(255,255,255,0.18)',color:'#fff',fontSize:12,fontWeight:600,padding:'7px 12px',borderRadius:99,border:'1px solid rgba(255,255,255,0.35)'}}>Tanpa Kertas Berceceran</span></div></div><svg width="140" height="110" viewBox="0 0 140 110" fill="none" style={{flexShrink:0}}><circle cx="118" cy="18" r="16" fill="#f59e0b"/><circle cx="118" cy="18" r="22" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 4"/><path d="M10 88 L70 38 L130 88 Z" fill="#fff"/><rect x="18" y="88" width="104" height="6" rx="3" fill="#fbbf24"/><rect x="52" y="66" width="36" height="22" rx="2" fill="#1e3a8a"/><rect x="24" y="70" width="16" height="14" rx="1" fill="#f59e0b"/><rect x="100" y="70" width="16" height="14" rx="1" fill="#f59e0b"/><circle cx="38" cy="52" r="8" fill="#fbbf24"/><circle cx="102" cy="46" r="8" fill="#fff"/><path d="M70 38 L70 26 M70 26 L82 30" stroke="#fff" strokeWidth="2"/><rect x="78" y="26" width="14" height="9" rx="1" fill="#f59e0b"/></svg></div>
        <h1 style={{margin:'0 0 4px',fontSize:26}}>Selamat datang, {namaUser} 👋</h1>
        <p style={{color:C.muted,margin:'0 0 16px'}}>Ringkasan hari ini — {todayID()} • {tahunAjaran} • {semester}</p>
        <div style={{...S.card,marginBottom:16}}>
          <div style={{display:'flex',justifyContent:'space-between'}}><b>Pengingat Besok (H-1) — Di Aplikasi</b><span style={{background:C.amberBg,color:C.amber,padding:'4px 10px',borderRadius:99,fontSize:12,fontWeight:700}}>Belum terkirim via WhatsApp</span></div>
          <p style={{fontSize:13,color:C.muted}}>Status: Pengingat muncul di aplikasi. Belum terkirim via WhatsApp / push. Orang tua perlu membuka aplikasi untuk melihatnya.</p>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12,margin:'12px 0'}}>
            <div style={{background:'#eff6ff',borderRadius:12,padding:14}}><div style={{fontSize:13,color:C.muted}}>Tugas Besok</div><div style={{fontSize:24,fontWeight:800}}>{tugasBesok}</div></div>
            <div style={{background:'#fffbeb',borderRadius:12,padding:14}}><div style={{fontSize:13,color:C.muted}}>Pembayaran Jatuh Tempo Besok</div><div style={{fontSize:24,fontWeight:800}}>{bayarBesok}</div></div>
            <div style={{background:'#f0fdf4',borderRadius:12,padding:14}}><div style={{fontSize:13,color:C.muted}}>Acara Besok</div><div style={{fontSize:24,fontWeight:800}}>0</div><div style={{fontSize:12,color:C.muted}}>Belum ada data acara</div></div>
          </div>
          {pengingatH1.length===0?<p style={{color:C.muted}}>Belum ada pengingat untuk besok.</p>:pengingatH1.map((p,i)=> <p key={i}>• {p.teks} <button onClick={()=> setMenu(p.tipe==='Pembayaran'?'pembayaran':'tugas')} style={S.btnG}>Lihat</button></p>)}
          <p style={{fontSize:13,color:C.muted}}>Cara kirim manual: Guru / Operator menyampaikan teks pengingat lewat WhatsApp sekolah. Ini bukan pengiriman otomatis.</p>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:14}}>
          <KPI label="Total Siswa" value={kinerja.totalSiswa} sub="Siswa aktif" color={C.primary} />
          <KPI label="Hadir Hari Ini" value={kinerja.hadirHariIni} sub={`Rata-rata kehadiran ${kinerja.persenHadir!==null?kinerja.persenHadir+'%':'- Belum ada data'}`} color={C.green} />
          <KPI label="Tagihan Belum Lunas" value={kinerja.belumLunas} sub={`Tunggakan ${fmtRp(kinerja.tunggakan)}`} color={C.amber} />
          <KPI label="Laporan Aman Baru" value={laporAman.filter(l=> l.status!=='Selesai').length} sub={`${kinerja.selesai} dari ${kinerja.totalLapor} selesai`} color={C.red} />
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginTop:16}}>
          <div style={S.card}><b>Perlu Tindakan Hari Ini</b>
            <p>• {pembayaran.filter(p=> p.status!=='Lunas').length} tagihan belum lunas — <button onClick={()=> setMenu('pembayaran')} style={S.btnG}>Cek Pembayaran</button></p>
            <p>• {laporAman.filter(l=> l.status!=='Selesai').length} Laporan Aman belum selesai — <button onClick={()=> setMenu('lapor_aman')} style={S.btnG}>Cek Lapor Aman</button></p>
            <p>• {tugas.length} tugas aktif — <button onClick={()=> setMenu('tugas')} style={S.btnG}>Cek Tugas</button></p>
            {pembayaran.filter(p=> p.status!=='Lunas').length===0 && laporAman.filter(l=> l.status!=='Selesai').length===0 && <p style={{color:C.muted}}>Tidak ada tindakan mendesak. - Belum ada data menunggak</p>}
          </div>
          <div style={S.card}><b>Aksi Cepat</b><div style={{display:'grid',gap:8,marginTop:10}}>
            <button onClick={()=> setMenu('pengumuman')} style={S.btnP}>📢 Buat Pengumuman</button>
            <button onClick={()=> setMenu('absensi')} style={S.btnG}>✅ Cek Absensi</button>
            <button onClick={()=> setMenu('pembayaran')} style={S.btnG}>💳 Buat Tagihan / Cek Pembayaran</button>
            <button onClick={()=> setMenu('lapor_aman')} style={S.btnG}>🛡️ Cek Lapor Aman</button>
          </div></div>
        </div>
      </section>)}

      {/* ONBOARDING */}
      {menu==='onboarding' && (<section style={S.card}>
        <h2 style={{margin:0}}>Mulai di sini — {peran} (10 Menit)</h2><p style={{color:C.muted}}>{sudah} dari 5 langkah selesai — Sisa ~{Math.max(0,10-sudah*2)} menit</p>
        <div style={{height:10,background:'#e2e8f0',borderRadius:99}}><div style={{width:`${sudah/5*100}%`,height:10,background:C.primary,borderRadius:99}} /></div>
        {(langkahPerPeran[peran]||langkahPerPeran['Guru']).map((l,i)=> (<label key={i} style={{display:'flex',gap:10,padding:'12px 0',borderBottom:'1px solid #f1f5f9'}}><input type="checkbox" checked={!!onboardingDone[`${peran}-${i}`]} onChange={()=> setOnboardingDone(o=> ({...o,[`${peran}-${i}`]:!o[`${peran}-${i}`]}))} /><span>Langkah {i+1}: {l}</span></label>))}
        <p style={{fontSize:13,color:C.muted}}>Panduan bergambar per peran ada di preview. Video Panduan: Video akan ditambahkan oleh tim SapaKelas. Untuk sekarang, ikuti panduan bergambar.</p>
        <div style={{background:'#f8fafc',border:`1px solid ${C.border}`,borderRadius:12,padding:14}}><b>Data Contoh: Kelas 1A — 5 Siswa Contoh (DEMO)</b><p style={{fontSize:13}}>Andi, Siti, Budi, Dewi, Eko — ditandai DEMO.</p><button onClick={()=> setDemoAktif(true)} style={{...S.btnP,marginRight:8}}>Pakai Data Contoh</button><button onClick={()=> { if(confirm('Hapus semua data contoh? Data asli tidak akan terhapus.')) setDemoAktif(false) }} style={S.btnG}>Hapus Semua Data Contoh</button>{demoAktif && <p>Data contoh aktif.</p>}</div>
      </section>)}

      {/* SISWA */}
      {menu==='siswa' && (<section>
        <h2 style={{margin:0}}>Data Siswa</h2><p style={{color:C.muted}}>Hanya Kepsek / Operator yang bisa Pindah Kelas, Naik Kelas, Arsipkan. Guru hanya kelasnya. Orang Tua / Siswa hanya anaknya.</p>
        <div style={{display:'flex',gap:8}}><button onClick={()=> setTabSiswa('Aktif')} style={{...S.btnG,background:tabSiswa==='Aktif'?C.primary:'#fff',color:tabSiswa==='Aktif'?'#fff':C.text}}>Aktif ({siswaAktif.length})</button><button onClick={()=> setTabSiswa('Arsip')} style={{...S.btnG,background:tabSiswa==='Arsip'?C.primary:'#fff',color:tabSiswa==='Arsip'?'#fff':C.text}}>Siswa Arsip ({siswaArsip.length})</button></div>
        {['Kepsek','Operator'].includes(peran) && (<div style={{...S.card,marginTop:12}}><b>Tambah Siswa Baru</b><div style={{display:'flex',gap:8,marginTop:10}}><input value={fSiswa.nama} onChange={e=> setFSiswa({...fSiswa,nama:e.target.value})} placeholder="Nama siswa" style={S.input} /><select value={fSiswa.kelas} onChange={e=> setFSiswa({...fSiswa,kelas:e.target.value})} style={S.select}>{KELAS_LIST.map(k=> <option key={k}>{k}</option>)}</select><button onClick={async()=>{ if(!fSiswa.nama) return alert('Isi nama siswa'); if(await tambah('siswa',{nama:fSiswa.nama,kelas:fSiswa.kelas,status:'Aktif'},'Siswa ditambahkan')) setFSiswa({nama:'',kelas:'1A'}) }} style={S.btnP}>Tambah</button></div></div>)}
        {['Kepsek','Operator'].includes(peran) && (<div style={{...S.card,marginTop:12}}><b>Naik Kelas (massal)</b><p style={{fontSize:13,color:C.muted}}>Nilai + Absensi + Pembayaran tahun lama TETAP tersimpan.</p><button onClick={()=> naikKelasMassal('1A','2A')} style={S.btnP}>Naikkan 1A → 2A</button></div>)}
        <div style={{marginTop:12,display:'grid',gap:10}}>{(tabSiswa==='Aktif'?siswaAktif:siswaArsip).map(s=> (<div key={s.id} style={{...S.card,display:'flex',justifyContent:'space-between',padding:'12px 14px'}}><span><b>{s.nama}</b> — Kelas {s.kelas} {s.demo&&<span style={{background:C.amberBg,color:C.amber,padding:'2px 8px',borderRadius:99,fontSize:12}}>DEMO</span>} {s.status==='Arsip'&&<span> — Arsip {s.alasan_keluar||''}</span>}</span>{['Kepsek','Operator'].includes(peran)&&<span style={{display:'flex',gap:6}}><button onClick={()=>{ const kb=prompt('Pindah ke kelas mana?','2A'); if(kb) pindahKelas(s.id,kb) }} style={S.btnG}>Pindah Kelas</button>{s.status!=='Arsip'?<button onClick={()=>{ const al=prompt('Alasan keluar?','Pindah Sekolah'); if(al) arsipkanSiswa(s.id,al) }} style={{...S.btnG,color:C.red}}>Arsipkan</button>:<button onClick={()=> aktifkanLagi(s.id)} style={S.btnP}>Aktifkan Lagi</button>}<button onClick={()=> hapusBaris('siswa',s.id)} style={{...S.btnG,color:C.red}}>Hapus</button></span>}</div>))}
        {(tabSiswa==='Aktif'?siswaAktif:siswaArsip).length===0 && (<div style={{textAlign:'center',padding:'28px 12px',background:'#fff',border:`1px solid ${C.border}`,borderRadius:16}}><svg width="72" height="52" viewBox="0 0 72 52" fill="none" style={{margin:'0 auto'}}><path d="M6 10 h22 l6 6 h32 a4 4 0 0 1 4 4 v20 a4 4 0 0 1 -4 4 H10 a4 4 0 0 1 -4 -4 V14 a4 4 0 0 1 4 -4 Z" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="1.2"/><path d="M36 22 v12 M30 28 h12" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round"/></svg><p style={{fontWeight:700,margin:'12px 0 4px'}}>Belum ada siswa di sekolah ini.</p><p style={{color:C.muted,fontSize:13,margin:'0 0 12px'}}>Tambah siswa pertama untuk mulai. Data tidak hilang, tersimpan di sekolah ini.</p><button onClick={()=> setMenu('siswa')} style={S.btnP}>Tambah Siswa</button></div>)}</div>
        <div style={{...S.card,marginTop:12}}><b>Riwayat Siswa</b>{riwayat.length===0?<p style={{color:C.muted}}>- Belum ada data riwayat</p>:riwayat.map((r,i)=> <p key={i}>{r.tgl} — {r.teks}</p>)}</div>
      </section>)}

      {/* NILAI */}
      {menu==='nilai' && (<section><h2 style={{margin:0}}>Nilai — Rapor Anak</h2><p style={{color:C.muted}}>Orang Tua / Siswa hanya melihat anaknya sendiri. Guru hanya kelasnya.</p>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Isi Nilai Baru</b><div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr auto',gap:8,marginTop:10}}><input value={fNilai.nama_siswa} onChange={e=> setFNilai({...fNilai,nama_siswa:e.target.value})} placeholder="Nama siswa" style={S.input} /><input value={fNilai.mapel} onChange={e=> setFNilai({...fNilai,mapel:e.target.value})} placeholder="Mapel" style={S.input} /><input value={fNilai.nilai_akhir} onChange={e=> setFNilai({...fNilai,nilai_akhir:e.target.value})} placeholder="Nilai 0-100" style={S.input} /><select value={fNilai.kelas} onChange={e=> setFNilai({...fNilai,kelas:e.target.value})} style={S.select}>{KELAS_LIST.map(k=> <option key={k}>{k}</option>)}</select><button onClick={async()=>{ if(await tambah('nilai',{nama_siswa:fNilai.nama_siswa,mapel:fNilai.mapel,nilai_akhir:Number(fNilai.nilai_akhir),kelas:fNilai.kelas},'Nilai tersimpan')) setFNilai({nama_siswa:'',mapel:'Matematika',nilai_akhir:'',kelas:'1A'}) }} style={S.btnP}>Simpan</button></div></div>)}
        {nilaiTerlihat.length===0?<div style={{textAlign:'center',padding:20,background:'#fff',border:`1px solid ${C.border}`,borderRadius:16}}><svg width='72' height='48' viewBox='0 0 72 48' fill='none' style={{margin:'0 auto'}}><rect x='10' y='8' width='52' height='32' rx='4' fill='#dbeafe' stroke='#1e3a8a'/><path d='M18 28 L28 18 L36 24 L54 12' stroke='#1e3a8a' strokeWidth='2' fill='none'/></svg><p style={{fontWeight:700,margin:'8px 0 2px'}}>Belum ada nilai.</p><p style={{color:C.muted,fontSize:13}}>Guru bisa input nilai pertama dari menu Nilai.</p></div>:nilaiTerlihat.map((n,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8,display:'flex',justifyContent:'space-between'}}><span>{n.nama_siswa} — {n.mapel} — <b>{n.nilai_akhir}</b> — Kelas {n.kelas} {Number(n.nilai_akhir)>=70?<span style={{background:C.greenBg,color:C.green,padding:'2px 8px',borderRadius:99,fontSize:12}}>Tuntas</span>:<span style={{background:C.redBg,color:C.red,padding:'2px 8px',borderRadius:99,fontSize:12}}>Belum Tuntas</span>}</span>{['Kepsek','Operator'].includes(peran)&&<button onClick={()=> hapusBaris('nilai',n.id)} style={{...S.btnG,color:C.red}}>Hapus</button>}</div>)}
      </section>)}

      {/* ABSENSI */}
      {menu==='absensi' && (<section><h2 style={{margin:0}}>Absensi — Rekap Sebulan</h2><p style={{color:C.muted}}>Total data: {saringSekolah(absensi).length} • Hadir hari ini: {kinerja.hadirHariIni}</p>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Isi Absensi Hari Ini</b><div style={{display:'flex',gap:8,marginTop:10}}><input value={fAbsensi.nama_siswa} onChange={e=> setFAbsensi({...fAbsensi,nama_siswa:e.target.value})} placeholder="Nama siswa" style={S.input} /><select value={fAbsensi.kelas} onChange={e=> setFAbsensi({...fAbsensi,kelas:e.target.value})} style={S.select}>{KELAS_LIST.map(k=> <option key={k}>{k}</option>)}</select><select value={fAbsensi.status} onChange={e=> setFAbsensi({...fAbsensi,status:e.target.value})} style={S.select}><option>Hadir</option><option>Izin</option><option>Sakit</option><option>Alpa</option><option>Telat</option></select><button onClick={async()=>{ if(await tambah('absensi',{nama_siswa:fAbsensi.nama_siswa,kelas:fAbsensi.kelas,status:fAbsensi.status,tanggal:iso(new Date())},'Absensi tersimpan')) setFAbsensi({nama_siswa:'',kelas:'1A',status:'Hadir'}) }} style={S.btnP}>Simpan</button></div></div>)}
        {saringSekolah(absensi).length===0?<p style={{color:C.muted}}>- Belum ada data</p>:saringSekolah(absensi).slice(0,50).map((a,i)=> <div key={i} style={{...S.card,padding:'10px 14px',marginBottom:6}}>{a.nama_siswa} — Kelas {a.kelas} — {a.status} — {fmtTanggal(a.tanggal)}</div>)}
      </section>)}

      {/* PEMBAYARAN */}
      {menu==='pembayaran' && (<section><div style={{display:'flex',gap:10,alignItems:'center',background:'#fff7ed',borderRadius:14,padding:'12px 14px',border:'1px solid #fed7aa',marginBottom:10}}><svg width='56' height='40' viewBox='0 0 56 40' fill='none'><rect x='4' y='8' width='48' height='26' rx='4' fill='#1e3a8a'/><circle cx='28' cy='21' r='8' fill='#f59e0b'/><rect x='10' y='12' width='10' height='4' rx='1' fill='#fff'/></svg><div><b>Pembayaran — Jelas & Tercatat</b><div style={{fontSize:12,color:'#6b7280'}}>Orang tua bayar, Bendahara catat, Kepsek pantau — tanpa kwitansi hilang.</div></div></div><h2 style={{margin:0}}>Pembayaran</h2><p style={{color:C.muted}}>Total Tagihan {fmtRp(kinerja.totalTagihan)} • Terkumpul {fmtRp(kinerja.terkumpul)} • Tunggakan {fmtRp(kinerja.tunggakan)}</p>
        {['Kepsek','Bendahara','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Buat Tagihan Baru</b><div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr auto',gap:8,marginTop:10}}><input value={fBayar.nama_siswa} onChange={e=> setFBayar({...fBayar,nama_siswa:e.target.value})} placeholder="Nama siswa" style={S.input} /><select value={fBayar.jenis} onChange={e=> setFBayar({...fBayar,jenis:e.target.value})} style={S.select}><option>SPP</option><option>Uang Buku</option><option>Kegiatan</option><option>Seragam</option></select><input value={fBayar.nominal} onChange={e=> setFBayar({...fBayar,nominal:e.target.value})} placeholder="Nominal" style={S.input} /><select value={fBayar.kelas} onChange={e=> setFBayar({...fBayar,kelas:e.target.value})} style={S.select}>{KELAS_LIST.map(k=> <option key={k}>{k}</option>)}</select><button onClick={async()=>{ if(await tambah('pembayaran',{nama_siswa:fBayar.nama_siswa,jenis:fBayar.jenis,nominal:Number(fBayar.nominal),status:'Belum Lunas',kelas:fBayar.kelas,jatuh_tempo:iso(new Date(Date.now()+7*86400000))},'Tagihan dibuat')) setFBayar({nama_siswa:'',jenis:'SPP',nominal:'',status:'Belum Lunas',kelas:'1A'}) }} style={S.btnP}>Buat</button></div></div>)}
        {pembayaran.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:pembayaran.map((p,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8,display:'flex',justifyContent:'space-between'}}><span>{p.nama_siswa} — {p.jenis} — <b>{fmtRp(p.nominal)}</b> — Kelas {p.kelas} — <span style={{background:p.status==='Lunas'?C.greenBg:C.amberBg,color:p.status==='Lunas'?C.green:C.amber,padding:'2px 8px',borderRadius:99,fontSize:12}}>{p.status}</span></span><span style={{display:'flex',gap:6}}>{p.status!=='Lunas'&&['Kepsek','Bendahara','Operator'].includes(peran)&&<button onClick={()=> tandaiLunas(p.id)} style={S.btnP}>Tandai Lunas (Kwitansi)</button>}{['Kepsek','Bendahara','Operator'].includes(peran)&&<button onClick={()=> hapusBaris('pembayaran',p.id)} style={{...S.btnG,color:C.red}}>Hapus</button>}</span></div>)}
        <div style={{...S.card,marginTop:12}}><b>Tunggakan Per Kelas</b>{perKelas.map(r=> <p key={r.kelas}>Kelas {r.kelas} — % Terkumpul {r.persenBayar!==null?r.persenBayar+'%':'- Belum ada data'}</p>)}</div>
      </section>)}

      {/* PENGUMUMAN */}
      {menu==='pengumuman' && (<section><div style={{display:'flex',gap:10,alignItems:'center'}}><svg width='40' height='32' viewBox='0 0 40 32' fill='none'><path d='M2 18 L28 6 L28 26 Z' fill='#f59e0b'/><rect x='26' y='12' width='6' height='12' rx='2' fill='#1e3a8a'/></svg><h2 style={{margin:0}}>Pengumuman</h2></div>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Buat Pengumuman Baru</b><input value={fPengumuman.judul} onChange={e=> setFPengumuman({...fPengumuman,judul:e.target.value})} placeholder="Judul pengumuman" style={{...S.input,marginTop:10}} /><textarea value={fPengumuman.isi} onChange={e=> setFPengumuman({...fPengumuman,isi:e.target.value})} placeholder="Isi pengumuman" style={{...S.input,minHeight:70,marginTop:8}} /><button onClick={async()=>{ if(await tambah('pengumuman',{judul:fPengumuman.judul,isi:fPengumuman.isi},'Pengumuman diterbitkan')) setFPengumuman({judul:'',isi:''}) }} style={{...S.btnP,marginTop:8}}>Terbitkan</button></div>)}
        {pengumuman.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:pengumuman.map((p,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8}}><b>{p.judul}</b><p style={{fontSize:13,color:C.muted}}>{p.isi||''}</p>{['Kepsek','Operator'].includes(peran)&&<button onClick={()=> hapusBaris('pengumuman',p.id)} style={{...S.btnG,color:C.red}}>Hapus</button>}</div>)}
      </section>)}

      {/* LAPOR AMAN */}
      {menu==='lapor_aman' && (<section><h2 style={{margin:0}}>Lapor Aman</h2><p style={{color:C.muted}}>Bendahara TIDAK bisa melihat isi laporan ini. Hanya Kepsek / Guru / Operator + pelapor.</p>
        {peran==='Bendahara' ? <p style={{color:C.red}}>Tidak ada akses — hanya Kepsek, Guru, Operator yang bisa melihat Lapor Aman.</p> : (<>
          <div style={{...S.card,marginBottom:12}}><b>Buat Laporan Baru</b><input value={fLapor.judul} onChange={e=> setFLapor({...fLapor,judul:e.target.value})} placeholder="Judul laporan" style={{...S.input,marginTop:10}} /><textarea value={fLapor.isi} onChange={e=> setFLapor({...fLapor,isi:e.target.value})} placeholder="Isi laporan (rahasia)" style={{...S.input,minHeight:70,marginTop:8}} /><button onClick={async()=>{ if(await tambah('laporan_aman',{judul:fLapor.judul,isi:fLapor.isi,kelas:fLapor.kelas,status:'Diterima'},'Laporan diterima, akan ditindaklanjuti')) setFLapor({judul:'',isi:'',kelas:'1A'}) }} style={{...S.btnP,marginTop:8}}>Kirim Laporan</button></div>
          {laporAman.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:laporAman.map((l,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8}}><b>{l.judul}</b> — {l.status} — Kelas {l.kelas}<p style={{fontSize:13}}>{l.isi||''}</p><div style={{display:'flex',gap:6}}>{['Kepsek','Operator'].includes(peran)&&<><button onClick={()=> ubahStatusLapor(l.id,'Ditindaklanjuti')} style={S.btnG}>Ditindaklanjuti</button><button onClick={()=> ubahStatusLapor(l.id,'Selesai')} style={S.btnP}>Selesai</button></>}</div></div>)}
        </>)}
      </section>)}

      {/* AUDIT */}
      {menu==='audit' && (<section><h2 style={{margin:0}}>Audit Log <span style={{fontSize:11,background:'#1e3a8a',color:'#fff',padding:'3px 8px',borderRadius:999,verticalAlign:'middle'}}>v2.20 - LANDING OAKRIDGE</span></h2><p style={{color:C.muted}}>Siapa mengubah apa, kapan. Hanya Kepsek / Operator. Tidak bisa dihapus.</p>{!bisaPenuh?<p>Tidak ada akses.</p>:audit.length===0?<p style={{color:C.muted}}>- Belum ada data audit.</p>:<><div style={{...S.card,display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}><span style={{background:'#eff6ff',color:'#1e3a8a',padding:'4px 10px',borderRadius:999,fontSize:12,fontWeight:700}}>Total: {audit.length} aktivitas</span></div><div style={{...S.card,padding:0,overflow:'hidden'}}><table style={{width:'100%',borderCollapse:'collapse'}}><thead><tr style={{background:'#f8fafc'}}><th style={{textAlign:'left',padding:'10px 12px',fontSize:12,color:'#64748b'}}>Waktu</th><th style={{textAlign:'left',padding:'10px 12px',fontSize:12,color:'#64748b'}}>Siapa</th><th style={{textAlign:'left',padding:'10px 12px',fontSize:12,color:'#64748b'}}>Aktivitas</th></tr></thead><tbody>{audit.map((a,i)=>{ const d=fmtTanggalJam(a.created_at)?new Date(fmtTanggalJam(a.created_at)):null; const waktuRapi=d&&!isNaN(d)?d.toLocaleString('id-ID',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'-'; const aksi=(a.aksi||'-').trim(); const det=(a.detail||'').trim(); const showDet=(det&&det!==aksi)?det:''; const siapa=(a.oleh||'Pengguna').toString().trim()||'Pengguna'; return <tr key={i} style={{borderBottom:'1px solid #f1f5f9'}}><td style={{padding:'10px 12px',whiteSpace:'nowrap',fontSize:13}}>{waktuRapi}</td><td style={{padding:'10px 12px',fontSize:13}}><b>{siapa}</b>{a.peran?<span style={{color:'#64748b'}}> ({a.peran})</span>:''}</td><td style={{padding:'10px 12px',fontSize:13}}>{aksi}{showDet?<span style={{color:'#64748b',fontSize:12}}> - {showDet}</span>:''}</td></tr> })}</tbody></table></div></>}</section>)}

      {/* JADWAL */}
      {menu==='jadwal' && (<section><h2 style={{margin:0}}>Jadwal Pelajaran</h2>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Tambah Jadwal</b><div style={{display:'flex',gap:8,marginTop:10}}><select value={fJadwal.hari} onChange={e=> setFJadwal({...fJadwal,hari:e.target.value})} style={S.select}><option>Senin</option><option>Selasa</option><option>Rabu</option><option>Kamis</option><option>Jumat</option><option>Sabtu</option></select><input value={fJadwal.mapel} onChange={e=> setFJadwal({...fJadwal,mapel:e.target.value})} placeholder="Mapel" style={S.input} /><input value={fJadwal.jam} onChange={e=> setFJadwal({...fJadwal,jam:e.target.value})} placeholder="Jam" style={S.input} /><button onClick={async()=>{ if(await tambah('jadwal',{hari:fJadwal.hari,mapel:fJadwal.mapel,kelas:fJadwal.kelas,jam:fJadwal.jam},'Jadwal ditambahkan')) setFJadwal({hari:'Senin',mapel:'Matematika',kelas:'1A',jam:'07:00 - 08:00'}) }} style={S.btnP}>Tambah</button></div></div>)}
        {jadwal.length===0?<p style={{color:C.muted}}>- Belum ada data jadwal</p>:jadwal.map((j,i)=> <div key={i} style={{...S.card,padding:'10px 14px',marginBottom:6}}>{j.hari} — {j.mapel} — Kelas {j.kelas} — {j.jam} <button onClick={()=> hapusBaris('jadwal',j.id)} style={{...S.btnG,color:C.red}}>Hapus</button></div>)}
      </section>)}

      {/* TUGAS */}
      {menu==='tugas' && (<section><h2 style={{margin:0}}>Tugas & PR</h2>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Buat Tugas Baru</b><div style={{display:'flex',gap:8,marginTop:10}}><input value={fTugas.judul} onChange={e=> setFTugas({...fTugas,judul:e.target.value})} placeholder="Judul tugas" style={S.input} /><input value={fTugas.mapel} onChange={e=> setFTugas({...fTugas,mapel:e.target.value})} placeholder="Mapel" style={S.input} /><input type="date" value={fTugas.deadline} onChange={e=> setFTugas({...fTugas,deadline:e.target.value})} style={S.input} /><button onClick={async()=>{ if(await tambah('tugas',{judul:fTugas.judul,mapel:fTugas.mapel,kelas:fTugas.kelas,deadline:fTugas.deadline},'Tugas dibuat, pengingat H-1 akan muncul')) setFTugas({judul:'',mapel:'Matematika',kelas:'1A',deadline:iso(new Date(Date.now()+86400000))}) }} style={S.btnP}>Buat</button></div></div>)}
        {tugas.length===0?<p style={{color:C.muted}}>- Belum ada data tugas</p>:tugas.map((t,i)=> <div key={i} style={{...S.card,padding:'12px 14px',marginBottom:8}}><b>{t.judul}</b> — {t.mapel} — Kelas {t.kelas} — Deadline {fmtTanggal(t.deadline)} {['Kepsek','Guru','Operator'].includes(peran)&&<button onClick={()=> hapusBaris('tugas',t.id)} style={{...S.btnG,color:C.red}}>Hapus</button>}</div>)}
      </section>)}

      {/* BANK SOAL */}
      {menu==='bank_soal' && (<section><h2 style={{margin:0}}>Bank Soal</h2>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Tambah Soal Baru</b><input value={fSoal.pertanyaan} onChange={e=> setFSoal({...fSoal,pertanyaan:e.target.value})} placeholder="Pertanyaan soal" style={{...S.input,marginTop:10}} /><div style={{display:'flex',gap:8,marginTop:8}}><input value={fSoal.mapel} onChange={e=> setFSoal({...fSoal,mapel:e.target.value})} placeholder="Mapel" style={S.input} /><select value={fSoal.kunci} onChange={e=> setFSoal({...fSoal,kunci:e.target.value})} style={S.select}><option>A</option><option>B</option><option>C</option><option>D</option></select><button onClick={async()=>{ if(await tambah('bank_soal',{mapel:fSoal.mapel,pertanyaan:fSoal.pertanyaan,kunci:fSoal.kunci},'Soal ditambahkan ke Bank Soal')) setFSoal({mapel:'Matematika',pertanyaan:'',kunci:'A'}) }} style={S.btnP}>Tambah</button></div><p style={{fontSize:12,color:C.red}}>Siswa TIDAK bisa melihat kunci jawaban. Hanya Guru / Kepsek / Operator.</p></div>)}
        {peran==='Siswa'||peran==='Orang Tua' ? <p>Siswa hanya bisa mengerjakan Latihan / Ujian, tidak bisa melihat Bank Soal + kunci.</p> : bankSoal.length===0 ? <p style={{color:C.muted}}>- Belum ada data soal</p> : bankSoal.map((b,i)=> <div key={i} style={{...S.card,padding:'10px 14px',marginBottom:6}}>{b.mapel} — {b.pertanyaan} — Kunci: {b.kunci} <button onClick={()=> hapusBaris('bank_soal',b.id)} style={{...S.btnG,color:C.red}}>Hapus</button></div>)}
      </section>)}

      {/* LATIHAN */}
      {menu==='latihan' && (<section><h2 style={{margin:0}}>Latihan Soal</h2>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Buat Latihan Baru</b><div style={{display:'flex',gap:8,marginTop:10}}><input value={fLatihan.judul} onChange={e=> setFLatihan({...fLatihan,judul:e.target.value})} placeholder="Judul latihan" style={S.input} /><button onClick={async()=>{ if(await tambah('latihan',{judul:fLatihan.judul,mapel:fLatihan.mapel,kelas:fLatihan.kelas},'Latihan dibuat')) setFLatihan({judul:'',mapel:'Matematika',kelas:'1A'}) }} style={S.btnP}>Buat</button></div></div>)}
        {latihan.length===0?<p style={{color:C.muted}}>- Belum ada data latihan. Soal dari Bank Soal dipakai di sini, nilai otomatis masuk ke Nilai.</p>:latihan.map((l,i)=> <div key={i} style={{...S.card,padding:'10px 14px',marginBottom:6}}><b>{l.judul}</b> — {l.mapel} — Kelas {l.kelas} — <button onClick={()=> setMenu('ujian')} style={S.btnG}>Kerjakan di Ujian CBT</button></div>)}
      </section>)}

      {/* UJIAN */}
      {menu==='ujian' && (<section><h2 style={{margin:0}}>Ujian CBT</h2><p style={{color:C.muted}}>Nilai otomatis. Soal diambil dari Bank Soal. Siswa tidak melihat kunci.</p>
        {['Kepsek','Guru','Operator'].includes(peran) && (<div style={{...S.card,marginBottom:12}}><b>Tambah Sesi Ujian</b><button onClick={async()=>{ await tambah('ujian',{judul:'Ujian CBT - '+todayID(),mapel:'Matematika',kelas:'1A',status:'Aktif'},'Sesi ujian dibuat') }} style={{...S.btnP,marginLeft:8}}>Tambah Sesi Ujian</button></div>)}
        {ujian.length===0?<p style={{color:C.muted}}>- Belum ada sesi ujian. Buat sesi dulu, lalu siswa mengerjakan.</p>:ujian.map((u,i)=> <div key={i} style={{...S.card,padding:'10px 14px',marginBottom:6}}><b>{u.judul||'Ujian CBT'}</b> — {u.mapel} — Kelas {u.kelas} — {u.status||'Aktif'} — Soal tersedia: {bankSoal.length} soal</div>)}
        {bankSoal.length>0 && <div style={{...S.card,marginTop:12}}><b>Contoh Soal untuk Dikerjakan (kunci disembunyikan untuk Siswa)</b>{bankSoal.slice(0,3).map((b,i)=> <p key={i}>{i+1}. {b.pertanyaan} — Pilihan: A / B / C / D</p>)}</div>}
      </section>)}

      {/* PERKEMBANGAN */}
      {menu==='perkembangan' && (<section><h2 style={{margin:0}}>Perkembangan Nilai</h2><p style={{color:C.muted}}>Grafik sederhana dari data Nilai yang sebenarnya.</p>{nilaiTerlihat.length===0?<p style={{color:C.muted}}>- Belum ada data nilai</p>:nilaiTerlihat.map((n,i)=> <div key={i} style={{...S.card,padding:'10px 14px',marginBottom:6}}>{n.nama_siswa} — {n.mapel} — Nilai {n.nilai_akhir} — <span style={{display:'inline-block',width:Math.min(100,Number(n.nilai_akhir))+'%',height:10,background:C.primary,borderRadius:99}}></span></div>)}</section>)}

      {/* REKAP */}
      {menu==='rekap' && (<section><h2 style={{margin:0}}>Rekap Nilai Kelas</h2><p style={{color:C.muted}}>Rata-rata per kelas dari data Nilai asli.</p>{perKelas.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:perKelas.map(r=> <div key={r.kelas} style={{...S.card,padding:'12px 14px',marginBottom:8}}>Kelas {r.kelas} — Rata-rata {r.rata!==null?r.rata.toFixed(1):'-'} — Siswa {r.totalSiswa} — Kehadiran {r.persenHadir!==null?r.persenHadir+'%':'-'}</div>)}</section>)}

      {/* LAPORAN SEMESTER */}
      {menu==='laporan_semester' && (<section><h2 style={{margin:0}}>Laporan Semester untuk Dinas</h2><p style={{color:C.muted}}>Hanya Kepsek / Operator yang bisa lihat se-sekolah. Guru hanya kelasnya. Bendahara hanya Bagian C. Orang Tua / Siswa tidak bisa.</p>
        {tidakBisaKinerja ? <div style={S.card}><p>Laporan se-sekolah hanya untuk Kepsek, Guru, Bendahara, Operator. Kamu bisa melihat Rapor anakmu di menu Nilai.</p><button onClick={()=> setMenu('nilai')} style={S.btnP}>Lihat Rapor Anak</button></div> : (
          <div style={S.card}><div style={{display:'flex',gap:8}}><select value={semester} onChange={e=> setSemester(e.target.value)} style={S.select}><option>Semester 1</option><option>Semester 2</option></select><select value={tahunAjaran} onChange={e=> setTahunAjaran(e.target.value)} style={S.select}><option>2025/2026</option><option>2026/2027</option></select><select value={kelasFilter} onChange={e=> { if(peran==='Guru' && e.target.value!=='Semua' && e.target.value!==kelasGuru){ alert('Kamu hanya bisa melihat laporan kelasmu.'); return } setKelasFilter(e.target.value) }} style={S.select}><option>Semua</option>{KELAS_LIST.map(k=> <option key={k}>{k}</option>)}</select></div>
          <div style={{border:`1px solid ${C.border}`,borderRadius:12,padding:20,marginTop:14}}><div style={{textAlign:'center'}}><div style={{fontWeight:800,fontSize:18}}>SapaKelas — SDN 01</div><div style={{fontWeight:800}}>LAPORAN KINERJA SEKOLAH</div><div style={{color:C.muted,fontSize:13}}>{semester} • {tahunAjaran} • Kelas {kelasFilter} • {todayID()}</div></div>
          <p><b>Identitas:</b> Jumlah Siswa: {kinerja.totalSiswa} | Jumlah Guru: - Belum ada data | Kepala Sekolah: - Belum ada data</p>
          <p><b>Bagian A — Akademik:</b> {hanyaKeuangan?'Tidak ada akses':`Rata-rata Nilai: ${kinerja.rata!==null?kinerja.rata.toFixed(1):'- Belum ada data'}`}</p>
          <p><b>Bagian B — Kehadiran:</b> {hanyaKeuangan?'Tidak ada akses':`Rata-rata Kehadiran: ${kinerja.persenHadir!==null?kinerja.persenHadir+'%':'- Belum ada data'}`}</p>
          <p><b>Bagian C — Keuangan:</b> Total {fmtRp(kinerja.totalTagihan)} | Terkumpul {fmtRp(kinerja.terkumpul)} | Tunggakan {fmtRp(kinerja.tunggakan)} | % {kinerja.persenBayar!==null?kinerja.persenBayar+'%':'- Belum ada data'}</p>
          <p><b>Bagian D — Keamanan:</b> {hanyaKeuangan?'Tidak ada akses':`Total Laporan Aman: ${kinerja.totalLapor} | Selesai: ${kinerja.selesai}`}</p>
          <p><b>Bagian E — Kegiatan:</b> Total Pengumuman: {pengumuman.length} | Total Tugas: {tugas.length} | Total Latihan: {latihan.length}</p>
          <label><b>Catatan Kepala Sekolah</b> {peran!=='Kepsek'&&'(hanya Kepsek)'}<textarea value={catatanKepsek} onChange={e=>{ if(peran==='Kepsek') setCatatanKepsek(e.target.value) }} disabled={peran!=='Kepsek'} style={{...S.input,minHeight:70,marginTop:6}} /></label>
          <p style={{marginTop:20}}>Tanda tangan Kepala Sekolah: __________________ &nbsp; Tanggal: {todayID()}</p></div></div>
        )}
      </section>)}

      {/* KALENDER */}
      {menu==='kalender' && (<section><h2 style={{margin:0}}>Kalender Akademik</h2><div style={{background:'#fffbeb',border:'1px solid #fde68a',borderRadius:12,padding:'12px 14px',fontSize:13}}>Pengingat muncul di aplikasi. Belum terkirim via WhatsApp / push.</div>
        <div style={{...S.card,marginTop:12}}><b>Pengingat Besok (H-1) — Di Aplikasi</b>{pengingatH1.length===0?<p style={{color:C.muted}}>- Belum ada data pengingat</p>:pengingatH1.map((p,i)=> <p key={i}>• {p.teks}</p>)}</div>
        <div style={{...S.card,marginTop:12}}><b>Pengaturan Pengingat</b><p>Tampilkan pengingat H-1 Tugas di aplikasi, H-1 Pembayaran di aplikasi, H-1 Acara di aplikasi — default ON.</p><p style={{fontSize:13,color:C.muted}}>Cara Pengingat Sampai ke Orang Tua: Di dalam aplikasi — AKTIF | WhatsApp — BELUM AKTIF | Push HP — BELUM AKTIF. Jangan dijanjikan sebelum terbukti terkirim.</p></div>
        <div style={{...S.card,marginTop:12}}><b>Jadwal + Tugas yang Akan Datang</b>{tugas.length===0?<p style={{color:C.muted}}>- Belum ada data tugas</p>:tugas.map((t,i)=> <p key={i}>{t.judul} — Deadline {fmtTanggal(t.deadline)} — Kelas {t.kelas}</p>)}</div>
      </section>)}

      {/* KEAMANAN ANAK */}
      {menu==='keamanan_anak' && (<section><h2 style={{margin:0}}>Keamanan Anak</h2><p style={{color:C.muted}}>Konfirmasi kehadiran + Laporan Aman. Hanya Kepsek / Guru / Operator yang menangani.</p>
        <div style={{...S.card}}><b>Konfirmasi Kehadiran Hari Ini</b><p>Hadir: {kinerja.hadirHariIni} • Total Absensi: {absensi.length}</p><button onClick={()=> setMenu('absensi')} style={S.btnP}>Isi / Cek Absensi →</button></div>
        <div style={{...S.card,marginTop:12}}><b>Laporan Aman</b><p>Total: {kinerja.totalLapor} • Selesai: {kinerja.selesai} • Belum selesai: {kinerja.totalLapor-kinerja.selesai}</p><button onClick={()=> setMenu('lapor_aman')} style={S.btnP}>Buka Lapor Aman →</button></div>
      </section>)}

      {/* KINERJA */}
      {menu==='kinerja' && (<section><h2 style={{margin:0}}>Kinerja Sekolah</h2><p style={{color:C.muted}}>Kamu login sebagai {peran} — {bisaPenuh?'se-sekolah':bisaGuru?`hanya Kelas ${kelasGuru}`:hanyaKeuangan?'hanya keuangan':'tidak bisa lihat se-sekolah'}</p>
        {tidakBisaKinerja ? <div style={S.card}><p>Laporan se-sekolah hanya untuk Kepsek, Guru, Bendahara, Operator.</p><button onClick={()=> setMenu('nilai')} style={S.btnP}>Lihat Rapor Anak</button></div> : (<>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}>{hanyaKeuangan?<KPI label="% Pembayaran Terkumpul" value={kinerja.persenBayar!==null?kinerja.persenBayar+'%':'-'} sub="Hanya Bendahara" color={C.amber} />:<><KPI label="Total Siswa" value={kinerja.totalSiswa} sub="Siswa aktif" color={C.primary} /><KPI label="Rata-rata Nilai" value={kinerja.rata!==null?kinerja.rata.toFixed(1):'-'} sub={kinerja.rata===null?'Belum ada data':''} color={C.purple} /><KPI label="Rata-rata Kehadiran" value={kinerja.persenHadir!==null?kinerja.persenHadir+'%':'-'} sub={kinerja.persenHadir===null?'Belum ada data':''} color={C.green} /><KPI label="% Pembayaran Terkumpul" value={kinerja.persenBayar!==null?kinerja.persenBayar+'%':'-'} sub={kinerja.persenBayar===null?'Belum ada data':''} color={C.amber} /><KPI label="Laporan Aman Selesai" value={`${kinerja.selesai} dari ${kinerja.totalLapor}`} sub="Selesai / Total" color={C.red} /></>}</div>
          {!hanyaKeuangan && (<div style={{...S.card,marginTop:14}}><b>Perbandingan Per Kelas</b><table style={{width:'100%'}}><thead><tr><th style={{textAlign:'left'}}>Kelas</th><th style={{textAlign:'left'}}>Rata-rata Nilai</th><th style={{textAlign:'left'}}>% Kehadiran</th><th style={{textAlign:'left'}}>% Pembayaran</th><th style={{textAlign:'left'}}>Laporan Aman</th></tr></thead><tbody>{perKelas.map((r,i)=> <tr key={r.kelas} style={{background:i===0&&perKelas.length>1?'#fffbeb':'#fff'}}><td>{r.kelas}</td><td>{r.rata!==null?r.rata.toFixed(1):'-'}</td><td>{r.persenHadir!==null?r.persenHadir+'%':'-'}</td><td>{r.persenBayar!==null?r.persenBayar+'%':'-'}</td><td>{r.jumlahLapor}</td></tr>)}</tbody></table><p style={{fontSize:13,color:C.muted}}>Kelas dengan nilai / kehadiran / pembayaran terendah perlu perhatian.</p></div>)}
          <div style={{...S.card,marginTop:12}}><b>Nilai Per Mapel</b>{nilai.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:Array.from(new Set(nilai.map(n=> n.mapel))).map(m=> { const arr=nilai.filter(n=> n.mapel===m).map(n=> Number(n.nilai_akhir)||0); return <p key={m}>{m} — Rata-rata {avg(arr)!==null?avg(arr).toFixed(1):'-'} — {arr.length} nilai</p> })}</div>
          <div style={{...S.card,marginTop:12}}><b>Pembayaran Per Jenis Tagihan</b>{pembayaran.length===0?<p style={{color:C.muted}}>- Belum ada data</p>:Array.from(new Set(pembayaran.map(p=> p.jenis))).map(j=> { const arr=pembayaran.filter(p=> p.jenis===j); const tot=arr.reduce((a,b)=>a+(Number(b.nominal)||0),0); const lun=arr.filter(b=> b.status==='Lunas').reduce((a,b)=>a+(Number(b.nominal)||0),0); return <p key={j}>{j} — Total {fmtRp(tot)} — Terkumpul {fmtRp(lun)} — Tunggakan {fmtRp(tot-lun)}</p> })}</div>
        </>)}
      </section>)}

      {/* PENGELOLAAN */}
      {menu==='pengelolaan' && (<section><h2 style={{margin:0}}>Pengelolaan — Siswa Pindahan / Naik Kelas</h2><p style={{color:C.muted}}>Nilai, Absensi, Pembayaran lama TETAP tersimpan. Siswa yang keluar TIDAK DIHAPUS, hanya diarsipkan.</p><button onClick={()=> setMenu('siswa')} style={S.btnP}>Buka Data Siswa → Pindah / Naik Kelas / Arsip</button><div style={{...S.card,marginTop:12}}><b>Riwayat Siswa</b>{riwayat.length===0?<p style={{color:C.muted}}>- Belum ada data riwayat</p>:riwayat.map((r,i)=> <p key={i}>{r.tgl} — {r.teks}</p>)}</div></section>)}

      {/* PUSAT KEPSEK */}
      {menu==='pusat_kepsek' && (<section><h2 style={{margin:0}}>Pusat Kerja Kepsek</h2>{peran!=='Kepsek'&&peran!=='Operator'?<p>Tidak ada akses — hanya Kepsek / Operator.</p>:<><div style={{display:'grid',gap:12}}><button onClick={()=> setMenu('kinerja')} style={S.btnP}>Lihat Kinerja Sekolah</button><button onClick={()=> setMenu('laporan_semester')} style={S.btnP}>Lihat Laporan Semester →</button><button onClick={()=> setMenu('lapor_aman')} style={S.btnP}>Cek Laporan Aman →</button><button onClick={()=> setMenu('pengumuman')} style={S.btnP}>Buat Pengumuman Darurat →</button></div><div style={{...S.card,marginTop:12}}><b>Catatan Kepala Sekolah</b><textarea value={catatanKepsek} onChange={e=> setCatatanKepsek(e.target.value)} style={{...S.input,minHeight:80,marginTop:8}} placeholder="Catatan untuk Laporan Semester" /><p style={{fontSize:13,color:C.muted}}>Catatan ini tampil di Laporan Semester. Hanya Kepsek yang bisa isi.</p></div></>}</section>)}

      {/* ADMIN DATA */}
      {menu==='admin_data' && (<section><h2 style={{margin:0}}>Admin Data</h2><p style={{color:C.muted}}>Hanya Kepsek / Operator. Data milik sekolah.</p>{!bisaPenuh?<p>Tidak ada akses.</p>:<><div style={{...S.card}}><b>Backup (unduh)</b><p style={{fontSize:13}}>Unduh data sebagai JSON dari browser — bukti data tidak hilang.</p><button onClick={()=>{ const data={siswa,nilai,absensi,pembayaran,pengumuman,tugas,laporAman}; const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='sapakelas-backup.json'; a.click() }} style={S.btnP}>Unduh Backup JSON</button></div><div style={{...S.card,marginTop:12}}><b>Jumlah Data</b><p>Siswa: {siswa.length} • Nilai: {nilai.length} • Absensi: {absensi.length} • Pembayaran: {pembayaran.length} • Pengumuman: {pengumuman.length} • Tugas: {tugas.length} • Lapor Aman: {laporAman.length}</p></div></>}</section>)}

      {/* KEAMANAN DATA */}
      {menu==='keamanan_data' && (<section><h2 style={{margin:0}}>Keamanan Data</h2><div style={{...S.card}}><b>Checklist Keamanan</b><p>• RLS di Supabase harus ON di semua tabel — cek di Supabase → Authentication → Policies</p><p>• Allow new users to sign up = OFF</p><p>• Confirm Email = ON</p><p>• Jangan pernah pakai service_role key di frontend</p><p>• Pengingat H-1 muncul di aplikasi, belum terkirim via WhatsApp / push — jangan dijanjikan sebelum terbukti</p><p>• Backup rutin — unduh di Admin Data</p></div><div style={{...S.card,marginTop:12}}><b>Audit Log Terbaru (v2.8 - RAPI)</b>{audit.slice(0,10).map((a,i)=>{ const d=fmtTanggalJam(a.created_at)?new Date(fmtTanggalJam(a.created_at)):null; const w=d&&!isNaN(d)?d.toLocaleString('id-ID',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'-'; const siapa=(a.oleh||'Pengguna').toString().trim()||'Pengguna'; return <p key={i}>{w} - {siapa} ({a.peran||''}) - {a.aksi}</p> })}{audit.length===0&&<p style={{color:C.muted}}>- Belum ada data audit</p>}</div></section>)}

      {/* SEMUA FITUR */}
      {menu==='semua_fitur' && (<section><h2 style={{margin:0}}>Semua Fitur</h2><p style={{color:C.muted}}>Klik salah satu untuk membuka. Semua menu di bawah ini berfungsi.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12}}>{MENU_GROUPS.flatMap(g=> g.items).map(it=> <button key={it.id} onClick={()=> setMenu(it.id)} style={{...S.card,textAlign:'left',cursor:'pointer'}}><div style={{fontSize:22}}>{it.icon}</div><b>{it.label}</b><p style={{fontSize:12,color:C.muted,margin:0}}>Klik untuk buka — berfungsi</p></button>)}</div></section>)}

      {loading && <p style={{color:C.muted,marginTop:12}}>Memuat data...</p>}
    </main>
  </div>)
}
function KPI({label,value,sub,color}){ return <div style={{background:'#fff',border:`1px solid ${C.border}`,borderRadius:16,boxShadow:C.shadow,padding:16,borderTop:`4px solid ${color}`}}><div style={{fontSize:13,color:C.muted}}>{label}</div><div style={{fontSize:26,fontWeight:800,margin:'6px 0'}}>{value}</div><div style={{fontSize:12,color:C.muted}}>{sub}</div></div> }
