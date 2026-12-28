import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowDownToLine, AudioLines, CalendarDays, ChartNoAxesCombined, Clock3, Disc3, Headphones, Home, Import, Library, Music2, Search, Settings2, Sparkles, Upload, X } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar } from 'recharts';
import { db, type Play } from './lib/db';
import { parseSpotifyHistory } from './lib/importer';
import { summarize } from './lib/stats';

const demo: Play[] = [
  ['2026-12-27T22:14:00Z','Kendrick Lamar','DNA.','DAMN.',214000],['2026-12-27T21:50:00Z','Frank Ocean','Nights','Blonde',307000],['2026-12-27T20:40:00Z','Tyler, The Creator','EARFQUAKE','IGOR',190000],['2026-12-26T23:30:00Z','Kendrick Lamar','LOVE.','DAMN.',213000],['2026-12-26T21:12:00Z','Steve Lacy','Dark Red','Gemini Rights',173000],['2026-12-25T19:10:00Z','Frank Ocean','Ivy','Blonde',250000],['2026-12-24T23:20:00Z','Tyler, The Creator','See You Again','Flower Boy',180000],['2026-12-24T20:00:00Z','Kendrick Lamar','Alright','To Pimp a Butterfly',219000],['2026-12-23T22:00:00Z','Steve Lacy','Bad Habit','Gemini Rights',232000],['2026-12-22T18:30:00Z','Frank Ocean','Pink + White','Blonde',184000]
].map(([playedAt,artist,track,album,msPlayed])=>({playedAt:String(playedAt),artist:String(artist),track:String(track),album:String(album),msPlayed:Number(msPlayed)}));

export default function App() {
  const [plays,setPlays] = useState<Play[]>([]);
  const [loaded,setLoaded] = useState(false);
  const [message,setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(()=>{ db.plays.toArray().then(rows=>{ setPlays(rows.length ? rows : demo); setLoaded(true); }); },[]);
  const stats = useMemo(()=>summarize(plays),[plays]);
  const isDemo = plays.length > 0 && plays.every(p=>!p.id);
  async function importFiles(files?: FileList | null) {
    if (!files?.length) return;
    try {
      const parsedGroups = await Promise.all(Array.from(files).map(async file => parseSpotifyHistory(JSON.parse(await file.text()))));
      const parsed = parsedGroups.flat();
      if (!parsed.length) throw new Error('Não encontrei reproduções reconhecíveis nesses arquivos.');
      await db.transaction('rw', db.plays, async()=>{ await db.plays.clear(); await db.plays.bulkAdd(parsed); });
      setPlays(parsed); setMessage(`${parsed.length.toLocaleString('pt-BR')} reproduções importadas de ${files.length} arquivo(s).`);
    } catch(e) { setMessage(e instanceof Error ? e.message : 'Não foi possível importar os arquivos.'); }
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(plays.map(({id,...p})=>p),null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='soundtrack-history.json'; a.click(); URL.revokeObjectURL(url);
  }
  const hours = Math.floor(stats.listeningMs/3600000);
  const minutes = Math.floor((stats.listeningMs%3600000)/60000);
  if (!loaded) return <div className="loading">SOUNDTRACK<span>.</span></div>;
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><AudioLines size={23}/></span><span>SOUNDTRACK<span className="green">.</span></span></div>
      <div className="side-label">MENU PRINCIPAL</div>
      <nav><a className="active"><Home size={18}/>Visão geral</a><a><ChartNoAxesCombined size={18}/>Estatísticas</a><a><Music2 size={18}/>Músicas</a><a><Disc3 size={18}/>Artistas</a><a><Clock3 size={18}/>Linha do tempo</a></nav>
      <div className="sidebar-bottom"><div className="side-label">SUA BIBLIOTECA</div><a><Library size={18}/>Histórico importado</a><a><Settings2 size={18}/>Configurações</a><div className="local-pill"><span/> Seus dados ficam neste dispositivo</div></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">SEU UNIVERSO MUSICAL <span>/</span> VISÃO GERAL</div><div className="top-actions"><button className="icon-btn" aria-label="Pesquisar"><Search size={18}/></button><button className="profile">G</button></div></header>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> SEU PAINEL MUSICAL</div><h1>Seus ouvidos,<br/><em>seus dados.</em></h1><p>Uma visão aprofundada da trilha sonora da sua vida.</p><div className="hero-meta"><span><span className="live-dot"/> {isDemo?'MODO DE DEMONSTRAÇÃO':'HISTÓRICO LOCAL'}</span><span><CalendarDays size={14}/> {plays.length.toLocaleString('pt-BR')} reproduções</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="vinyl"><div className="vinyl-center"><AudioLines size={34}/></div></div><div className="art-tag">YOUR SOUND<br/><b>YOUR STORY.</b></div></div></section>
      {message && <div className="notice">{message}<button onClick={()=>setMessage('')}><X size={15}/></button></div>}
      <section className="section-head"><div><div className="eyebrow">NO SEU RADAR</div><h2>Seu resumo musical</h2></div><button className="outline-btn" onClick={()=>fileRef.current?.click()}><Upload size={16}/> Importar histórico</button><input ref={fileRef} hidden type="file" accept=".json,application/json" multiple onChange={e=>importFiles(e.target.files)}/></section>
      <section className="metric-grid">
        <Metric icon={<Headphones/>} label="TEMPO OUVINDO" value={stats.listeningMs?`${hours}h ${minutes}m`:'—'} detail="Tempo total registrado"/>
        <Metric icon={<Music2/>} label="MÚSICAS DIFERENTES" value={stats.uniqueTracks.toLocaleString('pt-BR')} detail="Faixas no seu histórico"/>
        <Metric icon={<Disc3/>} label="ARTISTAS" value={stats.uniqueArtists.toLocaleString('pt-BR')} detail="Artistas que passaram por aqui"/>
        <Metric icon={<Activity/>} label="REPRODUÇÕES" value={plays.length.toLocaleString('pt-BR')} detail="Entradas no histórico"/>
      </section>
      <section className="charts-grid"><div className="panel listening-panel"><div className="panel-head"><div><div className="eyebrow">CONSISTÊNCIA</div><h3>Seu ritmo de escuta</h3></div><span className="period">ÚLTIMOS 30 DIAS</span></div><div className="chart-area">{stats.daily.length>1?<ResponsiveContainer width="100%" height="100%"><AreaChart data={stats.daily}><defs><linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1ed760" stopOpacity={0.3}/><stop offset="100%" stopColor="#1ed760" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#252925" vertical={false}/><XAxis dataKey="date" stroke="#777" tickLine={false} axisLine={false} tick={{fontSize:11}}/><YAxis stroke="#777" tickLine={false} axisLine={false} tick={{fontSize:11}}/><Tooltip contentStyle={{background:'#171b17',border:'1px solid #343b34',borderRadius:10,color:'#fff'}} formatter={(v:number)=>[`${v} horas`,'Escuta']}/><Area type="monotone" dataKey="hours" stroke="#1ed760" strokeWidth={2.5} fill="url(#greenFill)"/></AreaChart></ResponsiveContainer>:<EmptyChart/>}</div></div>
      <div className="panel hours-panel"><div className="panel-head"><div><div className="eyebrow">SEUS HÁBITOS</div><h3>Quando você escuta?</h3></div></div><div className="chart-area">{plays.length>0?<ResponsiveContainer width="100%" height="100%"><BarChart data={stats.hourly}><XAxis dataKey="hour" stroke="#777" tickLine={false} axisLine={false} interval={3} tick={{fontSize:10}}/><Tooltip contentStyle={{background:'#171b17',border:'1px solid #343b34',borderRadius:10,color:'#fff'}}/><Bar dataKey="plays" fill="#1ed760" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer>:<EmptyChart/>}</div></div></section>
      <section className="bottom-grid"><div className="panel"><div className="panel-head"><div><div className="eyebrow">REPETE NO REPEAT</div><h3>Artistas mais presentes</h3></div><span className="subtle">POR TEMPO OUVIDO</span></div><div className="rank-list">{stats.topArtists.slice(0,5).map(([name,ms],i)=><div className="rank-row" key={name}><span className="rank-number">{String(i+1).padStart(2,'0')}</span><div className="rank-info"><b>{name}</b><div className="rank-track"><span style={{width:`${Math.max(5,ms/(stats.topArtists[0]?.[1]||1)*100)}%`}}/></div></div><span className="rank-value">{(ms/60000).toFixed(0)} min</span></div>)}</div></div><div className="panel"><div className="panel-head"><div><div className="eyebrow">NO SEU FONE</div><h3>Faixas recorrentes</h3></div></div><div className="track-list">{stats.topTracks.slice(0,5).map(([name,count],i)=><div className="track-row" key={name}><div className="track-cover"><Music2 size={17}/></div><div className="track-name"><b>{name.split(' — ')[0]}</b><span>{name.split(' — ').slice(1).join(' — ')}</span></div><span className="track-count">{count}×</span></div>)}</div></div></section>
      <footer><span> SOUNDTRACK<span className="green">.</span> <small>FEITO PARA OUVIR SUA PRÓPRIA HISTÓRIA.</small></span><button onClick={exportData}><ArrowDownToLine size={14}/> Exportar meus dados</button></footer>
    </main>
  </div>;
}
function Metric({icon,label,value,detail}:{icon:React.ReactNode,label:string,value:string,detail:string}) { return <div className="metric-card"><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-label">{label}</span></div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></div>; }
function EmptyChart(){return <div className="empty-chart"><Import size={22}/><span>Importe seu histórico para visualizar este gráfico.</span></div>}
