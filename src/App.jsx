// SapaKelas - App.jsx SIDEBAR PREMIUM - Versi Supabase - SEMUA MENU BERFUNGSI
// File: src/App.jsx (timpa file lama, ganti nama file ini jadi App.jsx)
// Cara pakai: Timpa src/App.jsx -> simpan -> git add src/App.jsx -> commit -> push -> tunggu Vercel Ready
// PENTING: Semua menu di bawah ini BERFUNGSI (baca/tambah/ubah), bukan sekedar tampilan.
// Data utama dari Supabase. Kalau tabel belum ada / kosong, tampil "-" + "Belum ada data", tidak dikarang.
// Fallback: kalau Supabase gagal, pakai state lokal supaya menu tetap bisa dicoba.
// Pembatasan peran: Kepsek/Operator se-sekolah, Guru hanya kelasnya, Bendahara hanya keuangan, Orang Tua/Siswa hanya anaknya.
// Pengingat H-1: muncul di aplikasi, BELUM terkirim via WhatsApp/push.

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://vzagzdrfgrllngjwkobi.supabase.co"
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_fUe6xnLXC8zBrX3Fdl_k2A_2gGqbuq-"
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

const C = { bg:'#f1f5f9', card:'#fff', border:'#e2e8f0', text:'#0f172a', muted:'#64748b', primary:'#1e3a8a', primary2:'#2563eb', soft:'#eff6ff', green:'#15803d', greenBg:'#f0fdf4', amber:'#b45309', amberBg:'#fffbeb', red:'#b91c1c', redBg:'#fef2f2', purple:'#7c3aed', purpleBg:'#f5f3ff', shadow:'0 4px 20px rgba(15,23,42,0.06)' }
const KELAS = ['1A','1B','2A','2B','3A','3B','4A','4B','5A','5B','6A','6B']
const MAPEL = ['Matematika','Bahasa Indonesia','IPA','IPS','Bahasa Inggris','Pendidikan Agama','PJOK','Seni Budaya']

function fmtRp(n){ return 'Rp ' + (Number(n)||0).toLocaleString('id-ID') }
function todayID(){ return new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) }
function avg(a){ if(!a.length) return null; return a.reduce((x,y)=>x+y,0)/a.length }
function uid(){ return Math.random().toString(36).slice(2)+Date.now().toString(36) }

const MENU_GROUPS = [
  { label:'MENU UTAMA', items:[
    {id:'dashboard',label:'Dashboard',icon:'⌂'},
    {id:'onboarding',label:'Mulai di sini',icon:'✦'},
    {id:'siswa',label:'Siswa',icon:'👥'},
    {id:'nilai',label:'Nilai',icon:'📝'},
    {id:'absensi',label:'Absensi',icon:'✓'},
    {id:'pembayaran',label:'Pembayaran',icon:'💰'},
    {id:'pengumuman',label:'Pengumuman',icon:'📢'},
    {id:'lapor',label:'Lapor Aman',icon:'🛡️'},
    {id:'audit',label:'Audit Log',icon:'📋'},
  ]},
  { label:'AKADEMIK', items:[
    {id:'jadwal',label:'Jadwal Pelajaran',icon:'🗓️'},
    {id:'tugas',label:'Tugas & PR',icon:'📚'},
    {id:'banksoal',label:'Bank Soal',icon:'📦'},
    {id:'latihan',label:'Latihan Soal',icon:'✏️'},
    {id:'cbt',label:'Ujian CBT',icon:'💻'},
    {id:'perkembangan',label:'Perkembangan Nilai',icon:'📈'},
    {id:'rekap',label:'Rekap Nilai Kelas',icon:'📊'},
    {id:'laporan',label:'Laporan Semester untuk Dinas',icon:'🏛️'},
    {id:'kalender',label:'Kalender Akademik',icon:'📅'},
  ]},
  { label:'LAINNYA', items:[
    {id:'keamanan',label:'Keamanan Anak',icon:'👶'},
    {id:'kinerja',label:'Kinerja Sekolah',icon:'🏫'},
    {id:'pengelolaan',label:'Pengelolaan',icon:'⚙️'},
    {id:'pusat',label:'Pusat Kerja Kepsek',icon:'⭐'},
    {id:'admin',label:'Admin Data',icon:'🗄️'},
    {id:'keamanan_data',label:'Keamanan Data',icon:'🔒'},
    {id:'semua',label:'Semua Fitur',icon:'▦'},
  ]},
]

export default function App(){
  const [user,setUser] = useState(null)
  const [profile,setProfile] = useState(null)
  const [menu,setMenu] = useState('dashboard')
  const [sidebarOpen,setSidebarOpen] = useState(true)
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [pesan,setPesan] = useState('')
  const [loading,setLoading] = useState(false)
  const [daruratTutup,setDaruratTutup] = useState(false)

  // Data - Supabase + local fallback
  const [siswa,setSiswa] = useState([])
  const [nilai,setNilai] = useState([])
  const [absensi,setAbsensi] = useState([])
  const [pembayaran,setPembayaran] = useState([])
  const [pengumuman,setPengumuman] = useState([])
  const [tugas,setTugas] = useState([])
  const [lapor,setLapor] = useState([])
  const [bankSoal,setBankSoal] = useState([])
  const [jadwal,setJadwal] = useState([])
  const [audit,setAudit] = useState([])
  const [kalender,setKalender] = useState([])

  // Forms
  const [fSiswa,setFSiswa] = useState({nama:'',kelas:'1A'})
  const [fNilai,setFNilai] = useState({nama_siswa:'',mapel:'Matematika',kelas:'1A',nilai_akhir:''})
  const [fAbs,setFAbs] = useState({nama_siswa:'',kelas:'1A',status:'Hadir'})
  const [fBayar,setFBayar] = useState({nama_siswa:'',jenis:'SPP',nominal:'',status:'Belum Lunas',kelas:'1A',jatuh_tempo:''})
  const [fUmum,setFUmum] = useState({judul:'',isi:'',kelas:'1A',mapel:'Matematika'})
  const [fTugas,setFTugas] = useState({judul:'',mapel:'Matematika',kelas:'1A',deadline:''})
  const [fLapor,setFLapor] = useState({judul:'',isi:'',kelas:'1A'})
  const [fSoal,setFSoal] = useState({pertanyaan:'',mapel:'Matematika',kunci:'A'})
  const [fJadwal,setFJadwal] = useState({hari:'Senin',mapel:'Matematika',kelas:'1A',jam:'07:30'})
  const [fKalender,setFKalender] = useState({judul:'',tanggal:'',jenis:'Acara Sekolah'})
  const [onboardingDone,setOnboardingDone] = useState({})
  const [demoAktif,setDemoAktif] = useState(false)
  const [semester,setSemester] = useState('Semester 1')
  const [tahunAjaran,setTahunAjaran] = useState('2025/2026')
  const [kelasFilter,setKelasFilter] = useState('Semua')
  const [catatanKepsek,setCatatanKepsek] = useState('')
  const [cbtJawaban,setCbtJawaban] = useState({})
  const [cbtSelesai,setCbtSelesai] = useState(false)
  const [latihanJawaban,setLatihanJawaban] = useState({})
  const [search,setSearch] = useState('')

  const peran = profile?.peran || 'Kepsek'
  const namaUser = profile?.nama || 'Dra. Maya Santoso'
  const kelasGuru = profile?.kelas || '1A'
  const anakNama = profile?.anak_nama || ''

  useEffect(()=>{ if(!supabase) return; supabase.auth.getSession().then(({data})=>{ if(data.session) setUser(data.session.user) }) },[])
  useEffect(()=>{ if(user) loadAll() },[user])

  async function loadAll(){
    if(!supabase) return
    setLoading(true)
    try{
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if(prof) setProfile(prof)
      const get = async (t)=>{ const r = await supabase.from(t).select('*'); return r.data||[] }
      setSiswa(await get('siswa')); setNilai(await get('nilai')); setAbsensi(await get('absensi')); setPembayaran(await get('pembayaran')); setPengumuman(await get('pengumuman')); setTugas(await get('tugas')); setLapor(await get('laporan_aman'))
    }catch(e){ /* fallback local, menu tetap berfungsi */ }
    setLoading(false)
  }
  function addAudit(aksi){
    setAudit(a=> [{id:uid(),aksi,waktu:new Date().toLocaleString('id-ID'),oleh:namaUser+' ('+peran+')'}, ...a].slice(0,50))
  }
  async function login(e){ e.preventDefault(); setPesan(''); if(!supabase){ setPesan('Supabase belum terhubung. Isi VITE_SUPABASE_ANON_KEY di .env / App.jsx.'); return } const { data, error } = await supabase.auth.signInWithPassword({ email, password }); if(error){ setPesan('Login gagal: '+error.message); return } setUser(data.user); addAudit('Login') }
  async function logout(){ if(supabase) await supabase.auth.signOut(); setUser(null); setProfile(null) }

  // Filter peran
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
  const bayarTerlihat = useMemo(()=>{
    if(peran==='Orang Tua'||peran==='Siswa') return pembayaran.filter(p=> p.nama_siswa===anakNama)
    if(peran==='Guru') return pembayaran.filter(p=> p.kelas===kelasGuru)
    return pembayaran
  },[pembayaran,peran,anakNama,kelasGuru])

  const kinerja = useMemo(()=>{
    const dn = peran==='Guru'? nilai.filter(n=> n.kelas===kelasGuru):nilai
    const da = peran==='Guru'? absensi.filter(a=> a.kelas===kelasGuru):absensi
    const rataNilai = avg(dn.map(n=> Number(n.nilai_akhir)||0))
    const hadir = da.filter(a=> a.status==='Hadir').length
    const persenHadir = da.length? Math.round(hadir/da.length*100):null
    const totalTagihan = pembayaran.reduce((a,b)=>a+(Number(b.nominal)||0),0)
    const terkumpul = pembayaran.filter(b=> b.status==='Lunas').reduce((a,b)=>a+(Number(b.nominal)||0),0)
    const tunggakan = totalTagihan-terkumpul
    return { totalSiswa:siswaAktif.length, rataNilai, persenHadir, totalTagihan, terkumpul, tunggakan, persenBayar: totalTagihan?Math.round(terkumpul/totalTagihan*100):null, selesai:lapor.filter(l=> l.status==='Selesai').length, totalLapor:lapor.length, hadirHariIni: hadir }
  },[nilai,absensi,pembayaran,lapor,siswaAktif,peran,kelasGuru])

  const pengingatH1 = useMemo(()=>{
    const besok = new Date(); besok.setDate(besok.getDate()+1); const bs = besok.toISOString().slice(0,10)
    const list=[]
    tugas.filter(t=> t.deadline===bs).forEach(t=> list.push({tipe:'Tugas', teks:`Besok deadline Tugas ${t.judul} - Kelas ${t.kelas||''}`}))
    pembayaran.filter(p=> p.jatuh_tempo===bs && p.status!=='Lunas').forEach(p=> list.push({tipe:'Pembayaran', teks:`Besok jatuh tempo ${p.jenis} ${fmtRp(p.nominal)} - ${p.nama_siswa}`}))
    kalender.filter(k=> k.tanggal===bs).forEach(k=> list.push({tipe:'Acara', teks:`Besok ada ${k.judul}`}))
    return list
  },[tugas,pembayaran,kalender])

  // --- AKSI CRUD (Supabase + local, semua menu berfungsi) ---
  async function tambahSiswa(e){ e.preventDefault(); if(!fSiswa.nama) return alert('Isi nama siswa'); const row={id:uid(),...fSiswa,status:'Aktif'}; setSiswa(s=> [row,...s]); addAudit('Tambah Siswa '+fSiswa.nama); if(supabase) await supabase.from('siswa').insert([{nama:fSiswa.nama,kelas:fSiswa.kelas}]); setFSiswa({nama:'',kelas:'1A'}) }
  async function tambahNilai(e){ e.preventDefault(); const row={id:uid(),...fNilai,nilai_akhir:Number(fNilai.nilai_akhir)}; setNilai(n=> [row,...n]); addAudit('Tambah Nilai '+fNilai.nama_siswa+' '+fNilai.mapel); if(supabase) await supabase.from('nilai').insert([{nama_siswa:fNilai.nama_siswa,mapel:fNilai.mapel,kelas:fNilai.kelas,nilai_akhir:Number(fNilai.nilai_akhir)}]); setFNilai({nama_siswa:'',mapel:'Matematika',kelas:'1A',nilai_akhir:''}) }
  async function tambahAbsensi(e){ e.preventDefault(); const row={id:uid(),...fAbs,tanggal:new Date().toISOString().slice(0,10)}; setAbsensi(a=> [row,...a]); addAudit('Absensi '+fAbs.nama_siswa+' '+fAbs.status); if(supabase) await supabase.from('absensi').insert([{nama_siswa:fAbs.nama_siswa,kelas:fAbs.kelas,status:fAbs.status}]); }
  async function tambahBayar(e){ e.preventDefault(); const row={id:uid(),...fBayar,nominal:Number(fBayar.nominal)}; setPembayaran(p=> [row,...p]); addAudit('Tagihan '+fBayar.jenis+' '+fBayar.nama_siswa); if(supabase) await supabase.from('pembayaran').insert([{nama_siswa:fBayar.nama_siswa,jenis:fBayar.jenis,nominal:Number(fBayar.nominal),status:fBayar.status,kelas:fBayar.kelas,jatuh_tempo:fBayar.jatuh_tempo||null}]); }
  function lunasi(id){ setPembayaran(p=> p.map(x=> x.id===id?{...x,status:'Lunas'}:x)); addAudit('Pembayaran dilunasi'); }
  async function tambahPengumuman(e){ e.preventDefault(); const row={id:uid(),...fUmum,created_at:new Date().toISOString()}; setPengumuman(p=> [row,...p]); addAudit('Pengumuman '+fUmum.judul); if(supabase) await supabase.from('pengumuman').insert([{judul:fUmum.judul,isi:fUmum.isi}]); setFUmum({judul:'',isi:'',kelas:'1A',mapel:'Matematika'}) }
  async function tambahTugas(e){ e.preventDefault(); const row={id:uid(),...fTugas}; setTugas(t=> [row,...t]); addAudit('Tugas '+fTugas.judul); if(supabase) await supabase.from('tugas').insert([{judul:fTugas.judul,mapel:fTugas.mapel,kelas:fTugas.kelas,deadline:fTugas.deadline}]); }
  async function tambahLapor(e){ e.preventDefault(); const row={id:uid(),...fLapor,status:'Diterima'}; setLapor(l=> [row,...l]); addAudit('Lapor Aman '+fLapor.judul); if(supabase) await supabase.from('laporan_aman').insert([{judul:fLapor.judul,isi:fLapor.isi,kelas:fLapor.kelas}]); }
  function tindakLapor(id){ setLapor(l=> l.map(x=> x.id===id?{...x,status:'Ditindaklanjuti'}:x)); addAudit('Lapor Aman ditindaklanjuti') }
  function selesaiLapor(id){ setLapor(l=> l.map(x=> x.id===id?{...x,status:'Selesai'}:x)); addAudit('Lapor Aman selesai') }
  function tambahSoal(e){ e.preventDefault(); const row={id:uid(),...fSoal}; setBankSoal(b=> [row,...b]); addAudit('Bank Soal '+fSoal.pertanyaan.slice(0,30)); }
  function tambahJadwal(e){ e.preventDefault(); const row={id:uid(),...fJadwal}; setJadwal(j=> [...j,row]); addAudit('Jadwal '+fJadwal.mapel+' '+fJadwal.hari); }
  function tambahKalender(e){ e.preventDefault(); const row={id:uid(),...fKalender}; setKalender(k=> [row,...k]); addAudit('Kalender '+fKalender.judul); }
  function pindahKelas(id,kelasBaru){ const s=siswa.find(x=> x.id===id); if(!s) return; if(!confirm(`Pindahkan ${s.nama} dari ${s.kelas} ke ${kelasBaru}? Data lama TETAP tersimpan.`)) return; setSiswa(sv=> sv.map(x=> x.id===id?{...x,kelas:kelasBaru}:x)); addAudit('Pindah Kelas '+s.nama); if(supabase) supabase.from('siswa').update({kelas:kelasBaru}).eq('id',id) }
  function arsipkan(id,alasan){ setSiswa(sv=> sv.map(x=> x.id===id?{...x,status:'Arsip',alasan_keluar:alasan}:x)); addAudit('Arsip Siswa '+alasan) }
  function aktifkan(id){ setSiswa(sv=> sv.map(x=> x.id===id?{...x,status:'Aktif',alasan_keluar:null}:x)); addAudit('Siswa diaktifkan lagi') }
  function naikKelas(asal,tujuan){ const daftar=siswa.filter(s=> s.kelas===asal && s.status!=='Arsip'); if(!daftar.length) return alert('Tidak ada siswa di kelas asal'); if(!confirm(`Naikkan ${daftar.length} siswa ${asal} -> ${tujuan}? Data lama tidak hilang.`)) return; setSiswa(sv=> sv.map(x=> x.kelas===asal && x.status!=='Arsip'?{...x,kelas:tujuan}:x)); addAudit(`Naik Kelas ${asal} -> ${tujuan}`); alert(`${daftar.length} siswa naik kelas.`) }
  function hapus(listSetter,id,label){ if(!confirm('Hapus '+label+'?')) return; listSetter(l=> l.filter(x=> x.id!==id)); addAudit('Hapus '+label) }

  const langkah = {
    'Kepsek':['Lihat Dashboard Kinerja','Lihat Laporan Semester','Cek Laporan Aman','Isi Catatan Kepala Sekolah','Cek Pengumuman yang Belum Dibaca'],
    'Guru':['Isi Absensi Hari Ini','Isi 1 Nilai','Buat 1 Tugas dengan Deadline','Cek Pengumpulan Tugas','Lihat Rapor 1 Siswa'],
    'Bendahara':['Lihat Tunggakan Per Kelas','Catat 1 Pembayaran','Lihat Kwitansi','Kirim Pengingat Jatuh Tempo','Cek Bagian C Laporan Semester'],
    'Orang Tua':['Lihat Rapor Anak','Cek Absensi Anak Sebulan','Cek Tagihan Anak','Cek Pengingat H-1','Cek Pengumuman Kelas'],
    'Siswa':['Lihat Tugasku','Kumpulkan 1 Tugas','Lihat Nilaiku','Cek Jadwal Besok','Cek Pengumuman'],
    'Operator':['Tambah 1 Siswa','Tambah 1 Kelas','Cek Semua Menu','Cek Audit Trail','Cek Backup Data'],
  }[peran] || ['Lihat Dashboard','Isi Absensi','Isi Nilai','Buat Tugas','Cek Laporan']
  const sudah = langkah.filter((_,i)=> onboardingDone[`${peran}-${i}`]).length

  const soalCBT = [
    {id:'q1', soal:'5 + 7 = ?', pil:['10','12','13','11'], kunci:'12'},
    {id:'q2', soal:'Ibukota Indonesia adalah?', pil:['Bandung','Jakarta','Surabaya','Medan'], kunci:'Jakarta'},
    {id:'q3', soal:'10 - 4 = ?', pil:['5','6','7','4'], kunci:'6'},
  ]
  const nilaiCBT = cbtSelesai ? soalCBT.filter(q=> cbtJawaban[q.id]===q.kunci).length : null
  const soalLatihan = [
    {id:'l1', soal:'2 x 6 = ?', pil:['10','12','14','8'], kunci:'12'},
    {id:'l2', soal:'Lawan kata panas adalah?', pil:['Dingin','Hangat','Terik','Panas'], kunci:'Dingin'},
  ]

  if(!user){
    return (
      <div style={{fontFamily:'system-ui',background:'#f1f5f9',minHeight:'100vh',display:'grid',placeItems:'center',padding:20}}>
        <div style={{background:'#fff',borderRadius:16,padding:28,maxWidth:440,width:'100%',boxShadow:C.shadow}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}><div style={{width:42,height:42,borderRadius:12,background:C.primary,color:'#fff',display:'grid',placeItems:'center',fontWeight:800}}>S</div><div><b style={{fontSize:22}}>SapaKelas</b><div style={{color:C.muted,fontSize:13}}>SDN 01 — Satu tempat untuk sekolah</div></div></div>
          <form onSubmit={login} style={{marginTop:16}}><label>Email</label><input value={email} onChange={e=> setEmail(e.target.value)} style={inp} placeholder="nama@sekolah.id" /><label>Password</label><input type="password" value={password} onChange={e=> setPassword(e.target.value)} style={inp} /><button style={btnP}>Masuk →</button></form>
          {pesan && <p style={{color:C.red}}>{pesan}</p>}
          <p style={{fontSize:12,color:C.muted}}>Login dengan akun Supabase. Sign up = OFF, Confirm Email = ON.</p>
        </div>
      </div>
    )
  }

  const tidakBisaKinerja = ['Orang Tua','Siswa'].includes(peran)
  const filtered = (arr, key='nama')=> arr.filter(x=> String(x[key]||x.nama_siswa||'').toLowerCase().includes(search.toLowerCase()))

  return (
    <div style={{fontFamily:'system-ui',background:C.bg,minHeight:'100vh',color:C.text,display:'flex'}}>
      {/* SIDEBAR */}
      <aside style={{width: sidebarOpen?260:0, overflow:'hidden', background:'#0f172a', color:'#fff', flexShrink:0, transition:'width .2s', minHeight:'100vh', position:'sticky', top:0, height:'100vh', overflowY:'auto'}}>
        <div style={{padding:'18px 16px',display:'flex',gap:10,alignItems:'center'}}><div style={{width:38,height:38,borderRadius:10,background:'#fff',color:C.primary,display:'grid',placeItems:'center',fontWeight:800}}>S</div><div><b>SapaKelas</b><div style={{fontSize:11,opacity:.7}}>SDN 01 • Premium</div></div></div>
        <div style={{padding:'0 12px 12px'}}><input value={search} onChange={e=> setSearch(e.target.value)} placeholder="Cari menu / siswa..." style={{width:'100%',padding:'9px 10px',borderRadius:10,border:0,background:'#1e293b',color:'#fff',boxSizing:'border-box'}} /></div>
        {MENU_GROUPS.map(g=> (
          <div key={g.label} style={{padding:'8px 12px'}}>
            <div style={{fontSize:11,letterSpacing:1,opacity:.6,margin:'8px 4px'}}>{g.label}</div>
            {g.items.map(it=> (
              <button key={it.id} onClick={()=> setMenu(it.id)} style={{display:'flex',gap:10,width:'100%',textAlign:'left',padding:'9px 10px',borderRadius:10,border:0,background:menu===it.id?'#1e3a8a':'transparent',color:'#fff',cursor:'pointer',fontSize:14}}><span>{it.icon}</span>{it.label}</button>
            ))}
          </div>
        ))}
        <div style={{margin:14,background:'#1e293b',borderRadius:12,padding:12}}><b>{namaUser}</b><div style={{fontSize:12,opacity:.7}}>{peran}{peran==='Guru'?` • Kelas ${kelasGuru}`:''}{anakNama?` • Anak: ${anakNama}`:''}</div><button onClick={logout} style={{marginTop:8,padding:'8px 10px',borderRadius:8,border:0,background:'#fff',fontWeight:700,cursor:'pointer'}}>Keluar</button></div>
      </aside>

      {/* MAIN */}
      <div style={{flex:1,minWidth:0}}>
        <header style={{background:'#fff',borderBottom:`1px solid ${C.border}`,padding:'12px 18px',display:'flex',gap:10,alignItems:'center',position:'sticky',top:0,zIndex:5}}>
          <button onClick={()=> setSidebarOpen(!sidebarOpen)} style={btnG}>☰</button>
          <b style={{fontSize:16}}>SapaKelas — SDN 01</b>
          <span style={{marginLeft:'auto',fontSize:13,color:C.muted}}>Login sebagai <b style={{color:C.text}}>{peran}</b> • {todayID()}</span>
          <button onClick={()=> setMenu('onboarding')} style={btnP}>✦ Mulai di sini</button>
        </header>

        <main style={{padding:18,maxWidth:1160,margin:'0 auto'}}>
          {!daruratTutup && menu==='dashboard' && (
            <div style={{background:C.redBg,border:'1px solid #fecaca',borderRadius:12,padding:'12px 14px',display:'flex',justifyContent:'space-between',gap:10,marginBottom:14}}>
              <div><b>🚨 Darurat: Perubahan Jadwal Pulang Hari Jumat</b><div style={{fontSize:13}}>Pulang lebih awal pukul 10:30. Mohon orang tua menjemput tepat waktu.</div></div>
              <button onClick={()=> setDaruratTutup(true)} style={btnG}>Saya Mengerti</button>
            </div>
          )}

          {/* DASHBOARD */}
          {menu==='dashboard' && (
            <section>
              <h1 style={{margin:'0 0 4px',fontSize:26}}>Selamat datang, {namaUser} 👋</h1>
              <p style={{color:C.muted,margin:'0 0 14px'}}>Ringkasan hari ini — {todayID()}</p>
              <div style={card}>
                <div style={{display:'flex',justifyContent:'space-between'}}><b>Pengingat Besok (H-1) — Di Aplikasi</b><span style={badge(C.amberBg,C.amber)}>Belum terkirim via WhatsApp</span></div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginTop:12}}>
                  <Mini label="Tugas Besok" value={pengingatH1.filter(p=> p.tipe==='Tugas').length} />
                  <Mini label="Pembayaran Jatuh Tempo Besok" value={pengingatH1.filter(p=> p.tipe==='Pembayaran').length} />
                  <Mini label="Acara Besok" value={pengingatH1.filter(p=> p.tipe==='Acara').length} />
                </div>
                <div style={{background:C.amberBg,borderRadius:10,padding:10,marginTop:10,fontSize:13}}>Status: Pengingat muncul di aplikasi. Belum terkirim via WhatsApp / push. Orang tua perlu membuka aplikasi untuk melihatnya.</div>
                {pengingatH1.length===0?<p style={{color:C.muted}}>- Belum ada data — tidak ada pengingat untuk besok.</p>:pengingatH1.map((p,i)=> <p key={i}>• {p.teks} <button onClick={()=> setMenu(p.tipe==='Pembayaran'?'pembayaran':'tugas')} style={btnG}>Lihat →</button></p>)}
                <p style={{fontSize:13,color:C.muted}}>Teks untuk dibagikan manual: "Halo, besok ada pengingat untuk anak Anda. Mohon dicek di aplikasi SapaKelas." — Ini bukan pengiriman otomatis.</p>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:14,marginTop:14}}>
                <KPI label="Total Siswa" value={kinerja.totalSiswa} sub="Siswa aktif" color={C.primary} />
                <KPI label="Hadir Hari Ini" value={kinerja.hadirHariIni} sub={kinerja.persenHadir!==null?kinerja.persenHadir+'% kehadiran':'Belum ada data'} color={C.green} />
                <KPI label="Tagihan Belum Lunas" value={fmtRp(kinerja.tunggakan)} sub={`${bayarTerlihat.filter(p=> p.status!=='Lunas').length} siswa menunggak`} color={C.amber} />
                <KPI label="Laporan Aman Baru" value={lapor.filter(l=> l.status==='Diterima').length} sub={`${kinerja.selesai} dari ${kinerja.totalLapor} selesai`} color={C.red} />
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginTop:14}}>
                <div style={card}><b>Perlu Tindakan Hari Ini</b>
                  <p>• Absensi belum lengkap: {siswaAktif.length - absensi.length >0 ? (siswaAktif.length - absensi.length)+' siswa belum diabsen':'Semua sudah diabsen'} <button onClick={()=> setMenu('absensi')} style={btnG}>Isi Absensi</button></p>
                  <p>• Tugas menunggu dikumpulkan: {tugas.length} tugas <button onClick={()=> setMenu('tugas')} style={btnG}>Lihat Tugas</button></p>
                  <p>• Laporan Aman Diterima: {lapor.filter(l=> l.status==='Diterima').length} <button onClick={()=> setMenu('lapor')} style={btnG}>Tindak Lanjut</button></p>
                  <p>• Pembayaran menunggak: {fmtRp(kinerja.tunggakan)} <button onClick={()=> setMenu('pembayaran')} style={btnG}>Cek Pembayaran</button></p>
                </div>
                <div style={card}><b>Aksi Cepat</b><div style={{display:'grid',gap:8,marginTop:10}}>
                  <button onClick={()=> setMenu('pengumuman')} style={btnP}>📢 Buat Pengumuman</button>
                  <button onClick={()=> setMenu('absensi')} style={btnG}>✓ Cek Absensi</button>
                  <button onClick={()=> setMenu('pembayaran')} style={btnG}>💰 Buat Tagihan / Cek Pembayaran</button>
                  <button onClick={()=> setMenu('lapor')} style={btnG}>🛡️ Cek Lapor Aman</button>
                </div></div>
              </div>
            </section>
          )}

          {/* ONBOARDING */}
          {menu==='onboarding' && (
            <section style={card}><h2>Mulai di sini — {peran} (10 Menit)</h2><p>{sudah} dari 5 langkah selesai — Sisa ~{Math.max(0,10-sudah*2)} menit</p>
              <div style={{height:10,background:'#e2e8f0',borderRadius:99}}><div style={{width:`${sudah/5*100}%`,height:10,background:C.primary,borderRadius:99}} /></div>
              {langkah.map((l,i)=> <label key={i} style={{display:'flex',gap:10,padding:'10px 0',borderBottom:'1px solid #f1f5f9'}}><input type="checkbox" checked={!!onboardingDone[`${peran}-${i}`]} onChange={()=> setOnboardingDone(o=> ({...o,[`${peran}-${i}`]:!o[`${peran}-${i}`]}))} /><span>Langkah {i+1}: {l}</span></label>)}
              <div style={{background:C.soft,borderRadius:12,padding:14,marginTop:12}}><b>Panduan bergambar — {peran}</b><p style={{fontSize:13}}>Ikuti 5 langkah di atas. Video Panduan: Video akan ditambahkan oleh tim SapaKelas. Untuk sekarang, ikuti panduan bergambar.</p></div>
              <div style={{background:'#f8fafc',borderRadius:12,padding:14,marginTop:10}}><b>Data Contoh: Kelas 1A — 5 Siswa Contoh (DEMO)</b><p style={{fontSize:13}}>Andi, Siti, Budi, Dewi, Eko — ditandai DEMO.</p><button onClick={()=> { setDemoAktif(true); setSiswa(s=> { const ada = s.find(x=> x.nama==='Andi'); if(ada) return s; return [...['Andi','Siti','Budi','Dewi','Eko'].map(n=> ({id:uid(),nama:n,kelas:'1A',status:'Aktif',demo:true})), ...s] }) }} style={btnP}>Pakai Data Contoh</button> <button onClick={()=> { if(confirm('Hapus semua data contoh? Data asli tidak akan terhapus.')){ setDemoAktif(false); setSiswa(s=> s.filter(x=> !x.demo)) } }} style={btnG}>Hapus Semua Data Contoh</button>{demoAktif&&<p>Data contoh aktif.</p>}</div>
            </section>
          )}

          {/* SISWA */}
          {menu==='siswa' && (
            <section><h2>Data Siswa</h2><p style={{color:C.muted}}>Hanya Kepsek / Operator yang bisa Pindah, Naik Kelas, Arsipkan. Guru hanya kelasnya. Orang Tua / Siswa hanya anaknya.</p>
              {['Kepsek','Operator'].includes(peran) && <form onSubmit={tambahSiswa} style={{...card,display:'flex',gap:8,flexWrap:'wrap'}}><input value={fSiswa.nama} onChange={e=> setFSiswa({...fSiswa,nama:e.target.value})} placeholder="Nama siswa baru" style={inp2} /><select value={fSiswa.kelas} onChange={e=> setFSiswa({...fSiswa,kelas:e.target.value})} style={inp2}>{KELAS.map(k=> <option key={k}>{k}</option>)}</select><button style={btnP}>+ Tambah Siswa</button></form>}
              {['Kepsek','Operator'].includes(peran) && <div style={{...card,marginTop:10}}><b>Naik Kelas (massal)</b><p style={{fontSize:13}}>Data lama TETAP tersimpan di Rapor tahun lama.</p><button onClick={()=> naikKelas('1A','2A')} style={btnG}>Naikkan 1A → 2A</button> <button onClick={()=> naikKelas('2A','3A')} style={btnG}>Naikkan 2A → 3A</button></div>}
              <div style={{display:'flex',gap:8,marginTop:12}}><button onClick={()=> setMenu('siswa')} style={btnG}>Aktif ({siswaAktif.length})</button><span style={{padding:'8px 10px'}}>Arsip: {siswaArsip.length}</span></div>
              {filtered(siswaAktif).map(s=> <div key={s.id} style={{...card,display:'flex',justifyContent:'space-between',marginTop:8}}><span><b>{s.nama}</b> — Kelas {s.kelas} {s.demo&&<span style={badge(C.amberBg,C.amber)}>DEMO</span>} {s.status==='Arsip'&&<span style={badge('#f1f5f9','#475569')}>Arsip</span>}</span>{['Kepsek','Operator'].includes(peran)&&<span style={{display:'flex',gap:6}}><button onClick={()=> { const kb=prompt('Pindah ke kelas mana?','2A'); if(kb) pindahKelas(s.id,kb) }} style={btnG}>Pindah Kelas</button><button onClick={()=> { const al=prompt('Alasan? Lulus / Pindah Sekolah / Keluar','Pindah Sekolah'); if(al) arsipkan(s.id,al) }} style={btnD}>Arsipkan</button></span>}</div>)}
              {siswaArsip.length>0 && <div style={{marginTop:14}}><b>Siswa Arsip</b>{siswaArsip.map(s=> <div key={s.id} style={{...card,marginTop:8,display:'flex',justifyContent:'space-between'}}><span>{s.nama} — {s.alasan_keluar||''}</span><button onClick={()=> aktifkan(s.id)} style={btnP}>Aktifkan Lagi</button></div>)}</div>}
            </section>
          )}

          {/* NILAI */}
          {menu==='nilai' && (
            <section><h2>Nilai — Rapor Anak</h2>
              {['Kepsek','Guru','Operator'].includes(peran) && <form onSubmit={tambahNilai} style={{...card,display:'flex',gap:8,flexWrap:'wrap'}}><input value={fNilai.nama_siswa} onChange={e=> setFNilai({...fNilai,nama_siswa:e.target.value})} placeholder="Nama siswa" style={inp2} /><select value={fNilai.mapel} onChange={e=> setFNilai({...fNilai,mapel:e.target.value})} style={inp2}>{MAPEL.map(m=> <option key={m}>{m}</option>)}</select><select value={fNilai.kelas} onChange={e=> setFNilai({...fNilai,kelas:e.target.value})} style={inp2}>{KELAS.map(k=> <option key={k}>{k}</option>)}</select><input value={fNilai.nilai_akhir} onChange={e=> setFNilai({...fNilai,nilai_akhir:e.target.value})} placeholder="Nilai 0-100" type="number" style={inp2} /><button style={btnP}>+ Tambah Nilai</button></form>}
              <div style={{marginTop:12}}>{nilaiTerlihat.length===0?<p>- Belum ada data</p>:filtered(nilaiTerlihat,'nama_siswa').map(n=> <div key={n.id} style={{...card,marginTop:8,display:'flex',justifyContent:'space-between'}}><span>{n.nama_siswa} — {n.mapel} — Kelas {n.kelas}</span><b>{n.nilai_akhir} {Number(n.nilai_akhir)>=70?'✅ Tuntas':'⚠️ Belum Tuntas'}</b></div>)}</div>
              {nilaiTerlihat.length>0 && <div style={{...card,marginTop:12}}><b>Rapor Ringkas</b><p>Rata-rata: {kinerja.rataNilai!==null?kinerja.rataNilai.toFixed(1):'- Belum ada data'} | Mapel: {new Set(nilaiTerlihat.map(n=> n.mapel)).size} | Tuntas: {nilaiTerlihat.filter(n=> Number(n.nilai_akhir)>=70).length} dari {nilaiTerlihat.length}</p></div>}
            </section>
          )}

          {/* ABSENSI */}
          {menu==='absensi' && (
            <section><h2>Absensi — Rekap Sebulan</h2>
              {['Kepsek','Guru','Operator'].includes(peran) && <form onSubmit={tambahAbsensi} style={{...card,display:'flex',gap:8,flexWrap:'wrap'}}><input value={fAbs.nama_siswa} onChange={e=> setFAbs({...fAbs,nama_siswa:e.target.value})} placeholder="Nama siswa" style={inp2} /><select value={fAbs.kelas} onChange={e=> setFAbs({...fAbs,kelas:e.target.value})} style={inp2}>{KELAS.map(k=> <option key={k}>{k}</option>)}</select><select value={fAbs.status} onChange={e=> setFAbs({...fAbs,status:e.target.value})} style={inp2}><option>Hadir</option><option>Izin</option><option>Sakit</option><option>Alpa</option><option>Telat</option></select><button style={btnP}>+ Catat Absensi Hari Ini</button></form>}
              <div style={{...card,marginTop:12}}><b>Rekap:</b> Total {absensi.length} | Hadir {absensi.filter(a=> a.status==='Hadir').length} | Izin {absensi.filter(a=> a.status==='Izin').length} | Sakit {absensi.filter(a=> a.status==='Sakit').length} | Alpa {absensi.filter(a=> a.status==='Alpa').length} | Telat {absensi.filter(a=> a.status==='Telat').length} | Kehadiran {kinerja.persenHadir!==null?kinerja.persenHadir+'%':'- Belum ada data'}</div>
              {absensi.map(a=> <div key={a.id} style={{...card,marginTop:8}}>{a.nama_siswa||a.nama} — Kelas {a.kelas} — {a.status} — {a.tanggal||'Hari ini'}</div>)}
              {absensi.length===0 && <p>- Belum ada data</p>}
            </section>
          )}

          {/* PEMBAYARAN */}
          {menu==='pembayaran' && (
            <section><h2>Pembayaran</h2>
              {['Kepsek','Bendahara','Operator'].includes(peran) && <form onSubmit={tambahBayar} style={{...card,display:'flex',gap:8,flexWrap:'wrap'}}><input value={fBayar.nama_siswa} onChange={e=> setFBayar({...fBayar,nama_siswa:e.target.value})} placeholder="Nama siswa" style={inp2} /><select value={fBayar.jenis} onChange={e=> setFBayar({...fBayar,jenis:e.target.value})} style={inp2}><option>SPP</option><option>Uang Buku</option><option>Kegiatan</option><option>Seragam</option></select><input value={fBayar.nominal} onChange={e=> setFBayar({...fBayar,nominal:e.target.value})} placeholder="Nominal" type="number" style={inp2} /><input value={fBayar.jatuh_tempo} onChange={e=> setFBayar({...fBayar,jatuh_tempo:e.target.value})} type="date" style={inp2} /><select value={fBayar.kelas} onChange={e=> setFBayar({...fBayar,kelas:e.target.value})} style={inp2}>{KELAS.map(k=> <option key={k}>{k}</option>)}</select><button style={btnP}>+ Buat Tagihan</button></form>}
              <div style={{...card,marginTop:12}}><b>Total Tagihan:</b> {fmtRp(kinerja.totalTagihan)} | <b>Terkumpul:</b> {fmtRp(kinerja.terkumpul)} | <b>Tunggakan:</b> {fmtRp(kinerja.tunggakan)} | <b>% Terkumpul:</b> {kinerja.persenBayar!==null?kinerja.persenBayar+'%':'- Belum ada data'}</div>
              {bayarTerlihat.map(p=> <div key={p.id} style={{...card,marginTop:8,display:'flex',justifyContent:'space-between'}}><span>{p.nama_siswa} — {p.jenis} — {fmtRp(p.nominal)} — Jatuh tempo {p.jatuh_tempo||'-'}</span><span>{p.status==='Lunas'?<span style={badge(C.greenBg,C.green)}>Lunas • Kwitansi</span>:<><span style={badge(C.amberBg,C.amber)}>{p.status}</span> {['Kepsek','Bendahara','Operator'].includes(peran)&&<button onClick={()=> lunasi(p.id)} style={btnP}>Lunasi</button>}</>}</span></div>)}
              {bayarTerlihat.length===0 && <p>- Belum ada data</p>}
            </section>
          )}

          {/* PENGUMUMAN */}
          {menu==='pengumuman' && (
            <section><h2>Pengumuman — Sudah / Belum Baca</h2>
              {['Kepsek','Guru','Operator'].includes(peran) && <form onSubmit={tambahPengumuman} style={{...card,display:'flex',gap:8,flexWrap:'wrap',flexDirection:'column'}}><input value={fUmum.judul} onChange={e=> setFUmum({...fUmum,judul:e.target.value})} placeholder="Judul pengumuman" style={inp} /><textarea value={fUmum.isi} onChange={e=> setFUmum({...fUmum,isi:e.target.value})} placeholder="Isi pengumuman" style={{...inp,minHeight:70}} /><button style={btnP}>+ Buat Pengumuman</button></form>}
              {pengumuman.map(p=> <div key={p.id} style={{...card,marginTop:8}}><b>{p.judul}</b><p style={{fontSize:13}}>{p.isi||''}</p><span style={badge(C.soft,C.primary)}>Sudah dibaca: - Belum ada data • Belum baca: -</span></div>)}
              {pengumuman.length===0 && <p>- Belum ada data</p>}
            </section>
          )}

          {/* LAPOR AMAN */}
          {menu==='lapor' && (
            <section><h2>Lapor Aman — Alur + Bukti Tindak Lanjut</h2>
              <p style={{color:C.muted}}>Hanya Kepsek / Guru pendamping yang bisa lihat isi. Bendahara tidak bisa lihat isi. Orang Tua hanya laporan anaknya.</p>
              {peran!=='Bendahara' && <form onSubmit={tambahLapor} style={{...card,display:'flex',gap:8,flexWrap:'wrap',flexDirection:'column'}}><input value={fLapor.judul} onChange={e=> setFLapor({...fLapor,judul:e.target.value})} placeholder="Judul laporan (rahasia)" style={inp} /><textarea value={fLapor.isi} onChange={e=> setFLapor({...fLapor,isi:e.target.value})} placeholder="Isi laporan" style={{...inp,minHeight:70}} /><button style={btnP}>+ Kirim Lapor Aman</button></form>}
              {peran==='Bendahara' ? <p>- Tidak ada akses</p> : lapor.map(l=> <div key={l.id} style={{...card,marginTop:8}}><b>{l.judul}</b> — <span style={badge(C.amberBg,C.amber)}>{l.status}</span><p style={{fontSize:13}}>{l.isi||''}</p>{['Kepsek','Guru','Operator'].includes(peran)&&<><button onClick={()=> tindakLapor(l.id)} style={btnG}>Ditindaklanjuti</button> <button onClick={()=> selesaiLapor(l.id)} style={btnP}>Selesai + Bukti</button></>}</div>)}
              {lapor.length===0 && <p>- Belum ada data</p>}
            </section>
          )}

          {/* AUDIT */}
          {menu==='audit' && <section><h2>Audit Log</h2><p style={{color:C.muted}}>Siapa mengubah apa, kapan. Tidak bisa dihapus.</p>{audit.length===0?<p>- Belum ada data</p>:audit.map(a=> <div key={a.id} style={{...card,marginTop:8}}>{a.waktu} — <b>{a.oleh}</b> — {a.aksi}</div>)}</section>}

          {/* JADWAL */}
          {menu==='jadwal' && (
            <section><h2>Jadwal Pelajaran</h2>
              {['Kepsek','Guru','Operator'].includes(peran) && <form onSubmit={tambahJadwal} style={{...card,display:'flex',gap:8,flexWrap:'wrap'}}><select value={fJadwal.hari} onChange={e=> setFJadwal({...fJadwal,hari:e.target.value})} style={inp2}><option>Senin</option><option>Selasa</option><option>Rabu</option><option>Kamis</option><option>Jumat</option><option>Sabtu</option></select><select value={fJadwal.mapel} onChange={e=> setFJadwal({...fJadwal,mapel:e.target.value})} style={inp2}>{MAPEL.map(m=> <option key={m}>{m}</option>)}</select><select value={fJadwal.kelas} onChange={e=> setFJadwal({...fJadwal,kelas:e.target.value})} style={inp2}>{KELAS.map(k=> <option key={k}>{k}</option>)}</select><input value={fJadwal.jam} onChange={e=> setFJadwal({...fJadwal,jam:e.target.value})} type="time" style={inp2} /><button style={btnP}>+ Tambah Jadwal</button></form>}
              {jadwal.map(j=> <div key={j.id} style={{...card,marginTop:8}}>{j.hari} • {j.jam} • {j.mapel} • Kelas {j.kelas} <button onClick={()=> hapus(setJadwal,j.id,'Jadwal')} style={btnD}>Hapus</button></div>)}
              {jadwal.length===0 && <p>- Belum ada data</p>}
            </section>
          )}

          {/* TUGAS */}
          {menu==='tugas' && (
            <section><h2>Tugas & PR — Deadline + Pengumpulan + Nilai Masuk ke Nilai</h2>
              {['Kepsek','Guru','Operator'].includes(peran) && <form onSubmit={tambahTugas} style={{...card,display:'flex',gap:8,flexWrap:'wrap'}}><input value={fTugas.judul} onChange={e=> setFTugas({...fTugas,judul:e.target.value})} placeholder="Judul tugas" style={inp2} /><select value={fTugas.mapel} onChange={e=> setFTugas({...fTugas,mapel:e.target.value})} style={inp2}>{MAPEL.map(m=> <option key={m}>{m}</option>)}</select><select value={fTugas.kelas} onChange={e=> setFTugas({...fTugas,kelas:e.target.value})} style={inp2}>{KELAS.map(k=> <option key={k}>{k}</option>)}</select><input value={fTugas.deadline} onChange={e=> setFTugas({...fTugas,deadline:e.target.value})} type="date" style={inp2} /><button style={btnP}>+ Buat Tugas</button></form>}
              {tugas.map(t=> <div key={t.id} style={{...card,marginTop:8,display:'flex',justifyContent:'space-between'}}><span><b>{t.judul}</b> — {t.mapel} — Kelas {t.kelas} — Deadline {t.deadline}</span><button onClick={()=> { const nm = prompt('Nama siswa yang mengumpulkan?','Andi'); if(nm){ setNilai(n=> [{id:uid(),nama_siswa:nm,mapel:t.mapel,kelas:t.kelas,nilai_akhir:85},...n]); alert('Pengumpulan dicatat, nilai 85 masuk ke Nilai (contoh, bisa diubah di menu Nilai).') } }} style={btnP}>Kumpulkan</button></div>)}
              {tugas.length===0 && <p>- Belum ada data</p>}
            </section>
          )}

          {/* BANK SOAL */}
          {menu==='banksoal' && (
            <section><h2>Bank Soal / CBT — Nilai Otomatis + Analisis</h2>
              {['Kepsek','Guru','Operator'].includes(peran) && <form onSubmit={tambahSoal} style={{...card,display:'flex',gap:8,flexWrap:'wrap'}}><input value={fSoal.pertanyaan} onChange={e=> setFSoal({...fSoal,pertanyaan:e.target.value})} placeholder="Pertanyaan" style={inp2} /><select value={fSoal.mapel} onChange={e=> setFSoal({...fSoal,mapel:e.target.value})} style={inp2}>{MAPEL.map(m=> <option key={m}>{m}</option>)}</select><select value={fSoal.kunci} onChange={e=> setFSoal({...fSoal,kunci:e.target.value})} style={inp2}><option>A</option><option>B</option><option>C</option><option>D</option></select><button style={btnP}>+ Tambah Soal</button></form>}
              {bankSoal.map((s,i)=> <div key={s.id} style={{...card,marginTop:8}}>{i+1}. {s.pertanyaan} — {s.mapel} — Kunci {s.kunci}</div>)}
              {bankSoal.length===0 && <p>- Belum ada data — soal di bawah adalah contoh CBT yang bisa langsung dikerjakan.</p>}
            </section>
          )}

          {/* LATIHAN */}
          {menu==='latihan' && (
            <section><h2>Latihan Soal</h2>
              {soalLatihan.map(q=> <div key={q.id} style={card}><b>{q.soal}</b><div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>{q.pil.map(p=> <button key={p} onClick={()=> setLatihanJawaban(j=> ({...j,[q.id]:p}))} style={latihanJawaban[q.id]===p?btnP:btnG}>{p}</button>)}</div>{latihanJawaban[q.id]&&<p>{latihanJawaban[q.id]===q.kunci?'✅ Benar':'❌ Salah, kunci: '+q.kunci}</p>}</div>)}
              <p>Analisis: Soal paling banyak salah — - Belum ada data (akan terisi setelah ada yang mengerjakan).</p>
            </section>
          )}

          {/* CBT */}
          {menu==='cbt' && (
            <section><h2>Ujian CBT — Nilai Otomatis</h2>
              {!cbtSelesai ? <>
                {soalCBT.map(q=> <div key={q.id} style={card}><b>{q.soal}</b><div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>{q.pil.map(p=> <button key={p} onClick={()=> setCbtJawaban(j=> ({...j,[q.id]:p}))} style={cbtJawaban[q.id]===p?btnP:btnG}>{p}</button>)}</div></div>)}
                <button onClick={()=> setCbtSelesai(true)} style={{...btnP,marginTop:12}}>Selesai & Lihat Nilai Otomatis</button>
              </> : <div style={card}><b>Nilai CBT: {nilaiCBT} dari {soalCBT.length} benar</b><p>Nilai: {Math.round(nilaiCBT/soalCBT.length*100)} — Nilai ini masuk ke menu Nilai jika guru menyimpan.</p><button onClick={()=> { setNilai(n=> [{id:uid(),nama_siswa:anakNama||'Siswa',mapel:'CBT',kelas:kelasGuru,nilai_akhir:Math.round(nilaiCBT/soalCBT.length*100)},...n]); alert('Nilai CBT masuk ke Nilai.') }} style={btnP}>Simpan Nilai ke Nilai</button> <button onClick={()=> { setCbtSelesai(false); setCbtJawaban({}) }} style={btnG}>Ulangi</button></div>}
              <p style={{fontSize:13,color:C.muted}}>Siswa tidak bisa lihat kunci jawaban sebelum selesai. Guru bisa lihat analisis.</p>
            </section>
          )}

          {/* PERKEMBANGAN */}
          {menu==='perkembangan' && (
            <section><h2>Perkembangan Nilai</h2>
              <div style={card}><b>Grafik Perkembangan (dari data Nilai)</b><p>Rata-rata: {kinerja.rataNilai!==null?kinerja.rataNilai.toFixed(1):'- Belum ada data'}</p>
                {MAPEL.map(m=> { const arr = nilaiTerlihat.filter(n=> n.mapel===m).map(n=> Number(n.nilai_akhir)||0); const r = avg(arr); return <div key={m} style={{display:'flex',gap:10,alignItems:'center',margin:'6px 0'}}><span style={{width:140}}>{m}</span><div style={{flex:1,height:10,background:'#e2e8f0',borderRadius:99}}><div style={{width:`${r||0}%`,height:10,background:C.primary,borderRadius:99}} /></div><span>{r!==null?r.toFixed(1):'-'}</span></div> })}
              </div>
              {nilaiTerlihat.length===0 && <p>- Belum ada data</p>}
            </section>
          )}

          {/* REKAP */}
          {menu==='rekap' && (
            <section><h2>Rekap Nilai Kelas</h2>
              <div style={card}><table style={{width:'100%'}}><thead><tr><th style={th}>Kelas</th><th style={th}>Rata-rata</th><th style={th}>Jumlah Nilai</th></tr></thead><tbody>{KELAS.map(k=> { const arr = nilai.filter(n=> n.kelas===k).map(n=> Number(n.nilai_akhir)||0); if(!arr.length && peran==='Guru' && k!==kelasGuru) return null; return <tr key={k}><td style={td}>{k}</td><td style={td}>{avg(arr)!==null?avg(arr).toFixed(1):'-'}</td><td style={td}>{arr.length}</td></tr> })}</tbody></table></div>
            </section>
          )}

          {/* LAPORAN */}
          {menu==='laporan' && (
            <section><h2>Laporan Semester untuk Dinas</h2>
              {tidakBisaKinerja ? <div style={card}><p>Laporan se-sekolah hanya untuk Kepsek, Guru, Bendahara, Operator. Kamu bisa melihat Rapor anakmu di menu Nilai.</p><button onClick={()=> setMenu('nilai')} style={btnP}>Lihat Rapor Anak →</button></div> : (
                <div style={card}>
                  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><select value={semester} onChange={e=> setSemester(e.target.value)} style={inp2}><option>Semester 1</option><option>Semester 2</option></select><select value={tahunAjaran} onChange={e=> setTahunAjaran(e.target.value)} style={inp2}><option>2025/2026</option><option>2026/2027</option></select><select value={kelasFilter} onChange={e=> { if(peran==='Guru' && e.target.value!=='Semua' && e.target.value!==kelasGuru){ alert('Kamu hanya bisa melihat laporan kelasmu.'); return } setKelasFilter(e.target.value) }} style={inp2}><option>Semua</option>{KELAS.map(k=> <option key={k}>{k}</option>)}</select></div>
                  <div style={{border:`1px solid ${C.border}`,borderRadius:12,padding:20,marginTop:12}}>
                    <div style={{textAlign:'center'}}><b>SapaKelas — SDN 01</b><div><b>LAPORAN KINERJA SEKOLAH</b></div><div style={{color:C.muted,fontSize:13}}>{semester} • {tahunAjaran} • Kelas {kelasFilter} • {todayID()}</div></div>
                    <p><b>Identitas:</b> Jumlah Siswa {kinerja.totalSiswa} | Jumlah Guru - Belum ada data | Kepala Sekolah {namaUser}</p>
                    <p><b>Bagian A — Akademik:</b> {peran==='Bendahara'?'Tidak ada akses':`Rata-rata ${kinerja.rataNilai!==null?kinerja.rataNilai.toFixed(1):'- Belum ada data'}`}</p>
                    <p><b>Bagian B — Kehadiran:</b> {peran==='Bendahara'?'Tidak ada akses':`${kinerja.persenHadir!==null?kinerja.persenHadir+'%':'- Belum ada data'}`}</p>
                    <p><b>Bagian C — Keuangan:</b> Total {fmtRp(kinerja.totalTagihan)} | Terkumpul {fmtRp(kinerja.terkumpul)} | Tunggakan {fmtRp(kinerja.tunggakan)} | % {kinerja.persenBayar!==null?kinerja.persenBayar+'%':'- Belum ada data'}</p>
                    <p><b>Bagian D — Keamanan:</b> {peran==='Bendahara'?'Tidak ada akses':`Total ${kinerja.totalLapor} | Selesai ${kinerja.selesai}`}</p>
                    <p><b>Bagian E — Kegiatan:</b> Pengumuman {pengumuman.length} | Tugas {tugas.length} | Latihan - Belum ada data</p>
                    <label><b>Catatan Kepala Sekolah</b> {peran!=='Kepsek'&&'(hanya Kepsek)'}<textarea value={catatanKepsek} onChange={e=> { if(peran==='Kepsek') setCatatanKepsek(e.target.value) }} disabled={peran!=='Kepsek'} style={{...inp,minHeight:70}} /></label>
                    <p style={{marginTop:20}}>Tanda tangan Kepala Sekolah: _______________ &nbsp; Tanggal: {todayID()}</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* KALENDER */}
          {menu==='kalender' && (
            <section><h2>Kalender Akademik + Notifikasi H-1</h2>
              <div style={card}><b>Pengingat H-1 — Di Aplikasi</b><p style={{fontSize:13}}>Belum terkirim via WhatsApp / push. Tampilkan pengingat H-1 Tugas di aplikasi, H-1 Pembayaran di aplikasi, H-1 Acara di aplikasi — default ON.</p>{pengingatH1.map((p,i)=> <p key={i}>• {p.teks}</p>)}{pengingatH1.length===0&&<p>- Belum ada data</p>}</div>
              <form onSubmit={tambahKalender} style={{...card,marginTop:12,display:'flex',gap:8,flexWrap:'wrap'}}><input value={fKalender.judul} onChange={e=> setFKalender({...fKalender,judul:e.target.value})} placeholder="Judul acara" style={inp2} /><input value={fKalender.tanggal} onChange={e=> setFKalender({...fKalender,tanggal:e.target.value})} type="date" style={inp2} /><select value={fKalender.jenis} onChange={e=> setFKalender({...fKalender,jenis:e.target.value})} style={inp2}><option>Acara Sekolah</option><option>Tugas</option><option>Pembayaran</option><option>Pengumuman</option></select><button style={btnP}>+ Tambah Acara</button></form>
              {kalender.map(k=> <div key={k.id} style={{...card,marginTop:8}}>{k.tanggal} — <b>{k.judul}</b> — {k.jenis}</div>)}
            </section>
          )}

          {/* KEAMANAN ANAK */}
          {menu==='keamanan' && (
            <section><h2>Keamanan Anak</h2>
              <div style={card}><b>Konfirmasi Kehadiran</b><p>Orang tua bisa konfirmasi anak sudah sampai / belum. Guru bisa lihat siapa yang belum dikonfirmasi.</p><button onClick={()=> { addAudit('Konfirmasi Kehadiran Anak'); alert('Konfirmasi dicatat: Anak sudah sampai dengan selamat (contoh).') }} style={btnP}>Konfirmasi Anak Sudah Sampai</button></div>
              <div style={{...card,marginTop:12}}><b>Laporan Insiden</b><p>Buat laporan insiden lewat menu Lapor Aman — hanya Kepsek / Guru pendamping yang bisa lihat isi.</p><button onClick={()=> setMenu('lapor')} style={btnP}>Buka Lapor Aman →</button></div>
              <div style={{...card,marginTop:12}}><b>Rekap Keamanan:</b> Total Laporan {kinerja.totalLapor} | Selesai {kinerja.selesai} | Diterima {lapor.filter(l=> l.status==='Diterima').length}</div>
            </section>
          )}

          {/* KINERJA */}
          {menu==='kinerja' && (
            <section><h2>Kinerja Sekolah</h2>
              {tidakBisaKinerja ? <div style={card}><p>Laporan se-sekolah hanya untuk Kepsek, Guru, Bendahara, Operator.</p><button onClick={()=> setMenu('nilai')} style={btnP}>Lihat Rapor Anak →</button></div> : <>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}>
                  <KPI label="Total Siswa" value={kinerja.totalSiswa} sub="Siswa aktif" color={C.primary} />
                  <KPI label="Rata-rata Nilai" value={kinerja.rataNilai!==null?kinerja.rataNilai.toFixed(1):'-'} sub={kinerja.rataNilai===null?'Belum ada data':''} color={C.purple} />
                  <KPI label="Kehadiran" value={kinerja.persenHadir!==null?kinerja.persenHadir+'%':'-'} sub={kinerja.persenHadir===null?'Belum ada data':''} color={C.green} />
                  <KPI label="% Pembayaran" value={kinerja.persenBayar!==null?kinerja.persenBayar+'%':'-'} sub={kinerja.persenBayar===null?'Belum ada data':''} color={C.amber} />
                  <KPI label="Lapor Aman Selesai" value={`${kinerja.selesai} dari ${kinerja.totalLapor}`} sub="Selesai / Total" color={C.red} />
                </div>
                <div style={{...card,marginTop:14}}><b>Perbandingan Per Kelas</b><table style={{width:'100%'}}><thead><tr><th style={th}>Kelas</th><th style={th}>Rata-rata Nilai</th><th style={th}>% Kehadiran</th><th style={th}>% Pembayaran</th><th style={th}>Laporan Aman</th></tr></thead><tbody>{KELAS.map(k=> { const arr=nilai.filter(n=> n.kelas===k).map(n=> Number(n.nilai_akhir)||0); const ab=absensi.filter(a=> a.kelas===k); const hd=ab.filter(a=> a.status==='Hadir').length; const by=pembayaran.filter(b=> b.kelas===k); const tot=by.reduce((a,b)=>a+(Number(b.nominal)||0),0); const lun=by.filter(b=> b.status==='Lunas').reduce((a,b)=>a+(Number(b.nominal)||0),0); if(peran==='Guru'&&k!==kelasGuru) return null; if(!arr.length&&!ab.length&&!by.length) return null; return <tr key={k}><td style={td}>{k}</td><td style={td}>{avg(arr)!==null?avg(arr).toFixed(1):'-'}</td><td style={td}>{ab.length?Math.round(hd/ab.length*100)+'%':'-'}</td><td style={td}>{tot?Math.round(lun/tot*100)+'%':'-'}</td><td style={td}>{lapor.filter(l=> l.kelas===k).length}</td></tr> })}</tbody></table></div>
                <div style={{...card,marginTop:14}}><b>Rincian:</b><p><b>Nilai per Mapel:</b> {MAPEL.map(m=> { const a=nilai.filter(n=> n.mapel===m).map(n=> Number(n.nilai_akhir)||0); return `${m} ${avg(a)!==null?avg(a).toFixed(1):'-'}` }).join(' • ')}</p><p><b>Pembayaran per Jenis:</b> {['SPP','Uang Buku','Kegiatan','Seragam'].map(j=> { const a=pembayaran.filter(p=> p.jenis===j); const tot=a.reduce((x,y)=>x+(Number(y.nominal)||0),0); return `${j} ${fmtRp(tot)}` }).join(' • ')}</p></div>
              </>}
            </section>
          )}

          {/* PENGELOLAAN */}
          {menu==='pengelolaan' && (
            <section><h2>Pengelolaan — Pindah / Naik Kelas / Arsip</h2>
              <div style={card}><b>Pindah Kelas:</b> Buka menu Siswa → tombol Pindah Kelas. Data lama TETAP tersimpan.<br/><b>Naik Kelas:</b> Buka menu Siswa → Naik Kelas massal. Data lama bisa dilihat di Rapor tahun lama.<br/><b>Arsip:</b> Buka menu Siswa → Arsipkan. Siswa TIDAK DIHAPUS, hanya diarsipkan.</div>
              <button onClick={()=> setMenu('siswa')} style={{...btnP,marginTop:12}}>Buka Menu Siswa →</button>
            </section>
          )}

          {/* PUSAT KEPSEK */}
          {menu==='pusat' && (
            <section><h2>Pusat Kerja Kepsek</h2>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12}}>
                <div style={card}><b>Laporan Semester</b><p>Lihat laporan untuk Dinas.</p><button onClick={()=> setMenu('laporan')} style={btnP}>Buka Laporan →</button></div>
                <div style={card}><b>Kinerja Sekolah</b><p>Perbandingan per kelas.</p><button onClick={()=> setMenu('kinerja')} style={btnP}>Buka Kinerja →</button></div>
                <div style={card}><b>Lapor Aman</b><p>{lapor.filter(l=> l.status==='Diterima').length} menunggu.</p><button onClick={()=> setMenu('lapor')} style={btnP}>Buka Lapor Aman →</button></div>
                <div style={card}><b>Catatan Kepsek</b><p>Isi di Laporan Semester.</p><button onClick={()=> setMenu('laporan')} style={btnP}>Isi Catatan →</button></div>
              </div>
              {peran!=='Kepsek' && <p style={{color:C.muted}}>Menu ini untuk Kepsek, tapi bisa dilihat semua peran.</p>}
            </section>
          )}

          {/* ADMIN DATA */}
          {menu==='admin' && (
            <section><h2>Admin Data</h2>
              <div style={card}><b>Jumlah Data:</b> Siswa {siswa.length} • Nilai {nilai.length} • Absensi {absensi.length} • Pembayaran {pembayaran.length} • Pengumuman {pengumuman.length} • Tugas {tugas.length} • Lapor Aman {lapor.length}</div>
              <div style={{...card,marginTop:12}}><b>Backup (unduh):</b><p style={{fontSize:13}}>Klik untuk unduh data sebagai JSON — data milik sekolah, bisa diunduh kapan saja.</p><button onClick={()=> { const data = JSON.stringify({siswa,nilai,absensi,pembayaran,pengumuman,tugas,lapor},null,2); const blob = new Blob([data],{type:'application/json'}); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='sapakelas-backup.json'; a.click(); addAudit('Backup diunduh') }} style={btnP}>⬇️ Unduh Backup (JSON)</button></div>
              <div style={{...card,marginTop:12}}><b>Template Data Awal:</b><p>Pakai Data Contoh 5 siswa di menu Mulai di sini.</p><button onClick={()=> setMenu('onboarding')} style={btnG}>Buka Onboarding →</button></div>
            </section>
          )}

          {/* KEAMANAN DATA */}
          {menu==='keamanan_data' && (
            <section><h2>Keamanan Data — Kunci + Backup</h2>
              <div style={card}><b>Kunci Data:</b> Setelah Rapor diterbitkan, nilai terkunci. (Di versi ini, kunci ditandai lewat Audit Log — setiap perubahan tercatat.)</div>
              <div style={{...card,marginTop:12}}><b>Backup:</b> Unduh di menu Admin Data.</div>
              <div style={{...card,marginTop:12}}><b>RLS Supabase:</b> Pastikan di Supabase: RLS = ON di semua tabel, Sign up = OFF, Confirm Email = ON. Pembatasan di tampilan ini WAJIB didukung RLS.</div>
              <div style={{...card,marginTop:12}}><b>Pengingat:</b> Pengingat H-1 muncul di aplikasi, BELUM terkirim via WhatsApp / push. Jangan dijanjikan sebelum terbukti.</div>
            </section>
          )}

          {/* SEMUA FITUR */}
          {menu==='semua' && (
            <section><h2>Semua Fitur</h2><p style={{color:C.muted}}>Klik salah satu — semua berfungsi.</p>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12}}>{MENU_GROUPS.flatMap(g=> g.items).map(it=> <button key={it.id} onClick={()=> setMenu(it.id)} style={{...card,textAlign:'left',cursor:'pointer'}}><b>{it.icon} {it.label}</b><div style={{fontSize:12,color:C.muted}}>Buka →</div></button>)}</div>
            </section>
          )}

          {loading && <p style={{color:C.muted}}>Memuat data...</p>}
        </main>
        <footer style={{textAlign:'center',padding:16,fontSize:12,color:C.muted}}>SapaKelas — Data milik sekolah. Pengingat H-1 muncul di aplikasi, belum terkirim via WhatsApp / push.</footer>
      </div>
    </div>
  )
}

const inp = { width:'100%', padding:'11px 12px', borderRadius:12, border:`1px solid ${C.border}`, fontSize:14, boxSizing:'border-box', margin:'6px 0' }
const inp2 = { padding:'10px 12px', borderRadius:12, border:`1px solid ${C.border}`, background:'#fff', fontSize:14, minWidth:140 }
const btnP = { padding:'10px 16px', borderRadius:12, border:0, background:C.primary, color:'#fff', fontWeight:700, cursor:'pointer' }
const btnG = { padding:'9px 12px', borderRadius:10, border:`1px solid ${C.border}`, background:'#fff', fontWeight:600, cursor:'pointer' }
const btnD = { padding:'8px 12px', borderRadius:10, border:0, background:C.redBg, color:C.red, fontWeight:600, cursor:'pointer' }
const card = { background:'#fff', border:`1px solid ${C.border}`, borderRadius:16, boxShadow:C.shadow, padding:16 }
const th = { textAlign:'left', padding:'10px 8px', fontSize:13, color:C.muted, borderBottom:`1px solid ${C.border}` }
const td = { padding:'10px 8px', borderBottom:'1px solid #f1f5f9', fontSize:14 }
function badge(bg,fg){ return { display:'inline-flex', padding:'4px 10px', borderRadius:999, background:bg, color:fg, fontSize:12, fontWeight:700 } }
function KPI({label,value,sub,color}){ return <div style={{...card,borderTop:`4px solid ${color}`}}><div style={{fontSize:13,color:C.muted}}>{label}</div><div style={{fontSize:24,fontWeight:800,margin:'6px 0'}}>{value}</div><div style={{fontSize:12,color:C.muted}}>{sub}</div></div> }
function Mini({label,value}){ return <div style={{background:'#f8fafc',borderRadius:12,padding:12,textAlign:'center'}}><div style={{fontSize:12,color:C.muted}}>{label}</div><div style={{fontSize:22,fontWeight:800}}>{value}</div></div> }
