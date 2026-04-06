import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Home, Save, Plus, Trash2, LogOut, User, Lock, Eye, EyeOff, Search, X } from 'lucide-react';

// ─── SUPABASE ────────────────────────────────────────────────────────────────

const SUPABASE_URL = 'https://mqugafebmhgykspyoyjp.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1xdWdhZmVibWhneWtzcHlveWpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1MTM1OTEsImV4cCI6MjA5MTA4OTU5MX0.ZwnDAzGYHfRGbTCXXM4hDY-Cmd-fqAQUouG1GQLmZ5E';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ─── DATOS ESTÁTICOS ─────────────────────────────────────────────────────────

const areas = {
  curriculares: [
    { nombre: 'Lengua y Literatura',        color1: '#667eea', color2: '#764ba2', icon: '📖' },
    { nombre: 'Matemática',                  color1: '#f093fb', color2: '#f5576c', icon: '🔢' },
    { nombre: 'Ciencias Sociales',           color1: '#4facfe', color2: '#00f2fe', icon: '🌍' },
    { nombre: 'Ciencias Naturales',          color1: '#43e97b', color2: '#38f9d7', icon: '🌿' },
    { nombre: 'Formación Ética y Ciudadana', color1: '#ff6b9d', color2: '#c471ed', icon: '⚖️' },
  ],
  especiales: [
    { nombre: 'Educación Artística: Plástica',  color1: '#fa709a', color2: '#fee140', icon: '🎨' },
    { nombre: 'Educación Física',               color1: '#30cfd0', color2: '#330867', icon: '⚽' },
    { nombre: 'Informática',                    color1: '#a18cd1', color2: '#fbc2eb', icon: '💻' },
    { nombre: 'Lengua Extranjera: Inglés',      color1: '#ff9a56', color2: '#ff6a88', icon: '🗣️' },
    { nombre: 'Educación Artística: Música',    color1: '#c471f5', color2: '#fa71cd', icon: '🎵' },
    { nombre: 'Tecnología',                     color1: '#ff6b6b', color2: '#ee5a6f', icon: '🔧' },
    { nombre: 'Lengua Extranjera: Portugués',   color1: '#4facfe', color2: '#00f2fe', icon: '📚' },
    { nombre: 'Laboratorio',                    color1: '#00c6ff', color2: '#0072ff', icon: '🧪' },
  ]
};

const grados = ['1°A','1°B','2°A','2°B','3°A','3°B','4°A','4°B','5°A','5°B','6°A','6°B','7°A','7°B'];

// ─── UTILIDADES ──────────────────────────────────────────────────────────────

const hash = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i);
  return (h & h).toString();
};

const calcularCuatrimestre = (b1, b2) => {
  const n1 = parseFloat(b1), n2 = parseFloat(b2);
  return isNaN(n1) || isNaN(n2) ? '' : ((n1 + n2) / 2).toFixed(2);
};

const calcularPromedioFinal = (b1, b2, b3, b4) => {
  const vals = [b1, b2, b3, b4].map(parseFloat).filter(n => !isNaN(n));
  if (vals.length < 4) return '';
  const c1 = (vals[0] + vals[1]) / 2;
  const c2 = (vals[2] + vals[3]) / 2;
  return ((vals[0] + vals[1] + vals[2] + vals[3] + c1 + c2) / 6).toFixed(2);
};

// ─── SISTEMA DE MODALES ───────────────────────────────────────────────────────

function useModal() {
  const [modal, setModal] = useState(null);
  const showAlert   = useCallback((mensaje, tipo = 'info', titulo = null) =>
    new Promise(r => setModal({ tipo: 'alert',   mensaje, tipo_icono: tipo, titulo, resolve: r })), []);
  const showConfirm = useCallback((mensaje, titulo = '¿Está seguro?') =>
    new Promise(r => setModal({ tipo: 'confirm', mensaje, titulo, resolve: r })), []);
  const showPrompt  = useCallback((mensaje, placeholder = '', titulo = null) =>
    new Promise(r => setModal({ tipo: 'prompt',  mensaje, placeholder, titulo, resolve: r })), []);
  const closeModal  = useCallback((valor = null) => {
    setModal(prev => { if (prev?.resolve) prev.resolve(valor); return null; });
  }, []);
  return { modal, showAlert, showConfirm, showPrompt, closeModal };
}

function ModalRenderer({ modal, closeModal }) {
  const [inputVal, setInputVal] = useState('');
  useEffect(() => { setInputVal(''); }, [modal]);
  useEffect(() => {
    const h = (e) => {
      if (!modal) return;
      if (e.key === 'Escape') closeModal(null);
      if (e.key === 'Enter' && modal.tipo === 'alert') closeModal(true);
      if (e.key === 'Enter' && modal.tipo === 'prompt') closeModal(inputVal.trim() || null);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [modal, closeModal, inputVal]);

  if (!modal) return null;
  const iconos = {
    info:    { emoji: 'ℹ️',  bg: 'bg-blue-100',   text: 'text-blue-700',   btn: 'bg-blue-600 hover:bg-blue-700' },
    success: { emoji: '✅',  bg: 'bg-green-100',  text: 'text-green-700',  btn: 'bg-green-600 hover:bg-green-700' },
    warning: { emoji: '⚠️', bg: 'bg-yellow-100', text: 'text-yellow-700', btn: 'bg-yellow-500 hover:bg-yellow-600' },
    error:   { emoji: '❌',  bg: 'bg-red-100',    text: 'text-red-700',    btn: 'bg-red-600 hover:bg-red-700' },
  };
  const est = iconos[modal.tipo_icono] || iconos.info;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
           style={{ animation: 'modalEntrada 0.2s ease-out' }}>
        <div className={`px-6 py-4 ${est.bg} flex items-center gap-3`}>
          <span className="text-2xl">{est.emoji}</span>
          <h3 className={`text-lg font-bold ${est.text}`}>
            {modal.titulo || (modal.tipo === 'confirm' ? '¿Está seguro?' : modal.tipo === 'prompt' ? 'Ingresá un valor' : 'Aviso')}
          </h3>
        </div>
        <div className="px-6 py-5">
          <p className="text-gray-700 text-base leading-relaxed">{modal.mensaje}</p>
          {modal.tipo === 'prompt' && (
            <input autoFocus type="text" value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              placeholder={modal.placeholder}
              className="mt-4 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-800"
              onKeyDown={e => { if (e.key === 'Enter') closeModal(inputVal.trim() || null); }} />
          )}
        </div>
        <div className="px-6 pb-5 flex gap-3 justify-end">
          {modal.tipo === 'alert' && (
            <button onClick={() => closeModal(true)}
              className={`px-6 py-2.5 rounded-xl text-white font-semibold transition-all ${est.btn}`}>Aceptar</button>
          )}
          {modal.tipo === 'confirm' && (<>
            <button onClick={() => closeModal(false)}
              className="px-6 py-2.5 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300">Cancelar</button>
            <button onClick={() => closeModal(true)}
              className="px-6 py-2.5 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600">Confirmar</button>
          </>)}
          {modal.tipo === 'prompt' && (<>
            <button onClick={() => closeModal(null)}
              className="px-6 py-2.5 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300">Cancelar</button>
            <button onClick={() => closeModal(inputVal.trim() || null)}
              className={`px-6 py-2.5 rounded-xl text-white font-semibold ${est.btn}`}>Agregar</button>
          </>)}
        </div>
      </div>
    </div>
  );
}

// ─── SPINNER ──────────────────────────────────────────────────────────────────

function Spinner({ texto = 'Cargando...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full"
           style={{ animation: 'spin 0.8s linear infinite' }} />
      <p className="text-gray-500 font-semibold">{texto}</p>
    </div>
  );
}

// ─── ESTILOS GLOBALES ─────────────────────────────────────────────────────────

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
  * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes marquee { 0%{transform:translateX(0%)} 100%{transform:translateX(-33.33%)} }
  .animate-marquee { display:inline-block; animation:marquee 22s linear infinite; }
  @keyframes modalEntrada { from{opacity:0;transform:scale(0.92) translateY(-10px)} to{opacity:1;transform:scale(1) translateY(0)} }
  @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  .fade-in { animation: fadeIn 0.3s ease-out both; }
  .card-materia { transition: transform 0.2s ease, box-shadow 0.2s ease; }
  .card-materia:hover { transform: translateY(-4px) scale(1.03); box-shadow: 0 20px 40px rgba(0,0,0,0.18); }
  .btn-p { transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease; }
  .btn-p:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,0,0,0.15); filter: brightness(1.05); }
  .btn-p:active { transform: translateY(0); }
  input[type=number]::-webkit-inner-spin-button { opacity:0.5; }
  ::-webkit-scrollbar { width:6px; height:6px; }
  ::-webkit-scrollbar-track { background:#f1f1f1; border-radius:3px; }
  ::-webkit-scrollbar-thumb { background:#c4b5fd; border-radius:3px; }
  .nota-input { width:60px; padding:4px 2px; border:2px solid #ddd6fe; border-radius:8px; text-align:center;
    font-size:13px; font-weight:700; color:#374151; background:#faf5ff; transition:border-color 0.15s,background 0.15s; }
  .nota-input:focus { outline:none; border-color:#7c3aed; background:#fff; }
  .tabla-header { background: linear-gradient(135deg,#7c3aed,#9333ea); color:white; }
  .chip-grado { transition: all 0.15s ease; }
  .chip-grado:hover { transform: scale(1.05); }
`;

// ─── SUBCOMPONENTES ───────────────────────────────────────────────────────────

function TopBar({ titulo, onInicio, onCerrarSesion }) {
  return (
    <div className="flex justify-between items-center mb-6 pb-5 border-b-2 border-gray-100">
      <h2 className="text-2xl md:text-3xl font-extrabold text-gray-800">{titulo}</h2>
      <div className="flex gap-2">
        <button onClick={onInicio} className="btn-p flex items-center gap-2 bg-indigo-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow">
          <Home size={16} /> Inicio
        </button>
        <button onClick={onCerrarSesion} className="btn-p flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow">
          <LogOut size={16} /> Salir
        </button>
      </div>
    </div>
  );
}

function ChipsGrado({ lista, seleccionado, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {lista.map(g => (
        <button key={g} onClick={() => onChange(g)}
          className={`chip-grado px-4 py-2 rounded-xl font-bold text-sm ${
            seleccionado === g ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-purple-100 hover:text-purple-700'
          }`}>{g}</button>
      ))}
    </div>
  );
}

function Badge({ children, color = 'purple' }) {
  const c = { purple:'bg-purple-100 text-purple-800', blue:'bg-blue-100 text-blue-800', green:'bg-green-100 text-green-800' };
  return <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${c[color]}`}>{children}</span>;
}

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────

export default function SistemaCalificaciones() {
  const { modal, showAlert, showConfirm, showPrompt, closeModal } = useModal();

  const [pantalla, setPantalla]         = useState('login');
  const [usuario, setUsuario]           = useState(null);
  const [materia, setMateria]           = useState(null);
  const [grado, setGrado]               = useState('1°A');
  const [cargando, setCargando]         = useState(false);

  // Datos remotos
  const [alumnos, setAlumnos]           = useState([]);
  const [criterios, setCriterios]       = useState({ 1:[], 2:[], 3:[], 4:[] });
  const [calificaciones, setCalificaciones] = useState([]);
  const [docenteGuardado, setDocenteGuardado] = useState('');
  const [docenteInput, setDocenteInput] = useState('');

  // Login / Registro
  const [login, setLogin]               = useState({ user:'', pass:'', verPass:false });
  const [registro, setRegistro]         = useState({
    show: false,
    data: { usuario:'', nombre:'', password:'', rol:'docente_grado', gradoAsignado:'1°A', materiasAsignadas:[] }
  });

  // Admin alumnos
  const [alumnoForm, setAlumnoForm]     = useState({ nombre:'', dni:'', editando:null });
  const [busquedaDNI, setBusquedaDNI]   = useState('');
  const [resultadoBusqueda, setResultadoBusqueda] = useState(null);
  const [todosAlumnos, setTodosAlumnos] = useState([]);

  // Gestión usuarios
  const [listaUsuarios, setListaUsuarios] = useState([]);

  const [modalCerrarSesion, setModalCerrarSesion] = useState(false);
  const inactividadTimeout = useRef(null);

  // ── Sesión ──

  const cerrarSesion = useCallback(() => {
    setUsuario(null);
    localStorage.removeItem('sesion-activa');
    setPantalla('login');
    setModalCerrarSesion(false);
    if (inactividadTimeout.current) clearTimeout(inactividadTimeout.current);
  }, []);

  const resetInactividad = useCallback(() => {
    if (inactividadTimeout.current) clearTimeout(inactividadTimeout.current);
    inactividadTimeout.current = setTimeout(cerrarSesion, 10 * 60 * 1000);
  }, [cerrarSesion]);

  useEffect(() => {
    const sesion = localStorage.getItem('sesion-activa');
    if (sesion) { setUsuario(JSON.parse(sesion)); setPantalla('inicio'); resetInactividad(); }
    const eventos = ['mousedown','keypress','scroll','touchstart'];
    eventos.forEach(e => window.addEventListener(e, resetInactividad));
    return () => {
      eventos.forEach(e => window.removeEventListener(e, resetInactividad));
      if (inactividadTimeout.current) clearTimeout(inactividadTimeout.current);
    };
  }, [resetInactividad]);

  // ── Cargar datos al entrar a materia ──

  useEffect(() => {
    if (pantalla !== 'materia' || !materia || !grado) return;
    cargarDatosMateria();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pantalla, materia, grado]);

  useEffect(() => {
    if (pantalla === 'administracion') cargarAlumnosGrado();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pantalla, grado]);

  useEffect(() => {
    if (pantalla === 'gestion_usuarios') cargarUsuarios();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pantalla]);

  const cargarDatosMateria = async () => {
    setCargando(true);
    try {
      // Alumnos del grado
      const { data: als } = await supabase.from('alumnos').select('*').eq('grado', grado).order('nombre');
      setAlumnos(als || []);

      // Criterios
      const { data: crits } = await supabase.from('criterios')
        .select('*').eq('materia', materia.nombre).eq('grado', grado).order('orden');
      const critMap = { 1:[], 2:[], 3:[], 4:[] };
      (crits || []).forEach(c => { if (critMap[c.bimestre]) critMap[c.bimestre].push(c.nombre); });
      setCriterios(critMap);

      // Calificaciones
      const { data: cals } = await supabase.from('calificaciones')
        .select('*, alumnos(id,nombre,dni,grado)')
        .eq('materia', materia.nombre).eq('grado', grado);
      setCalificaciones(cals || []);

      // Docente
      const { data: doc } = await supabase.from('docentes_materia')
        .select('nombre_docente').eq('materia', materia.nombre).eq('grado', grado).maybeSingle();
      setDocenteGuardado(doc?.nombre_docente || '');
      setDocenteInput('');
    } finally {
      setCargando(false);
    }
  };

  const cargarAlumnosGrado = async () => {
    setCargando(true);
    const { data } = await supabase.from('alumnos').select('*').eq('grado', grado).order('nombre');
    setAlumnos(data || []);
    setCargando(false);
  };

  const cargarUsuarios = async () => {
    const { data } = await supabase.from('usuarios').select('*').neq('rol','administrador').order('nombre');
    setListaUsuarios(data || []);
  };

  // ── Helpers para tabla de calificaciones ──

  const getValorCriterio = (alumnoId, bimestre, criterio) => {
    const cal = calificaciones.find(c => c.alumno_id === alumnoId && c.bimestre === bimestre && c.criterio === criterio);
    return cal?.valor || '';
  };

  const getNotaBimestre = (alumnoId, bimestre) => {
    const cals = calificaciones.filter(c => c.alumno_id === alumnoId && c.bimestre === bimestre && criterios[bimestre]?.includes(c.criterio));
    const vals = cals.map(c => parseFloat(c.valor)).filter(n => !isNaN(n));
    return vals.length ? (vals.reduce((a,b) => a+b,0) / vals.length).toFixed(2) : '';
  };

  // ── Login ──

  const handleLogin = async () => {
    if (!login.user.trim() || !login.pass.trim()) { await showAlert('Completá usuario y contraseña.','warning'); return; }
    setCargando(true);
    const { data: u } = await supabase.from('usuarios').select('*').eq('usuario', login.user.trim()).maybeSingle();
    setCargando(false);
    if (!u || u.password !== hash(login.pass)) {
      await showAlert('Usuario o contraseña incorrectos.','error','Acceso denegado'); return;
    }
    setUsuario(u);
    localStorage.setItem('sesion-activa', JSON.stringify(u));
    setPantalla('inicio');
    setLogin({ user:'', pass:'', verPass:false });
    resetInactividad();
  };

  const handleRegistro = async () => {
    const d = registro.data;
    if (!d.usuario.trim() || !d.nombre.trim() || !d.password.trim()) {
      await showAlert('Completá todos los campos.','warning'); return;
    }
    const { data: existe } = await supabase.from('usuarios').select('id').eq('usuario', d.usuario).maybeSingle();
    if (existe) { await showAlert('El usuario ya existe. Elegí otro.','error','Usuario duplicado'); return; }

    const { error } = await supabase.from('usuarios').insert({
      usuario: d.usuario, nombre: d.nombre, password: hash(d.password),
      rol: d.rol,
      grado_asignado: d.rol === 'docente_grado' ? d.gradoAsignado : null,
      materias_asignadas: d.materiasAsignadas,
    });
    if (error) { await showAlert('Error al registrar. Intentá de nuevo.','error'); return; }
    setRegistro({ show:false, data:{ usuario:'',nombre:'',password:'',rol:'docente_grado',gradoAsignado:'1°A',materiasAsignadas:[] }});
    await showAlert(`Usuario "${d.nombre}" registrado correctamente.`,'success','¡Registro exitoso!');
  };

  // ── Alumnos ──

  const agregarAlumno = async () => {
    if (!alumnoForm.nombre.trim() || !alumnoForm.dni.trim()) {
      await showAlert('Completá nombre y DNI.','warning'); return;
    }
    const gradoActual = usuario?.rol === 'docente_grado' ? usuario.grado_asignado : grado;
    if (alumnoForm.editando) {
      await supabase.from('alumnos').update({ nombre: alumnoForm.nombre.trim(), dni: alumnoForm.dni.trim() }).eq('id', alumnoForm.editando.id);
    } else {
      const { error } = await supabase.from('alumnos').insert({ nombre: alumnoForm.nombre.trim(), dni: alumnoForm.dni.trim(), grado: gradoActual });
      if (error) { await showAlert('Error: puede que el DNI ya esté cargado en este grado.','error'); return; }
    }
    setAlumnoForm({ nombre:'', dni:'', editando:null });
    cargarAlumnosGrado();
  };

  const eliminarAlumno = async (alumno) => {
    const ok = await showConfirm(`¿Eliminás a "${alumno.nombre}"? Se borran sus calificaciones en todas las materias.`, 'Eliminar alumno');
    if (!ok) return;
    await supabase.from('alumnos').delete().eq('id', alumno.id);
    cargarAlumnosGrado();
  };

  const buscarAlumnoPorDNI = async () => {
    if (!busquedaDNI.trim()) return;
    const { data } = await supabase.from('alumnos').select('*').eq('dni', busquedaDNI.trim()).maybeSingle();
    if (data) {
      setResultadoBusqueda(data);
    } else {
      setResultadoBusqueda(null);
      await showAlert(`No se encontró ningún alumno con DNI "${busquedaDNI}".`,'warning','Sin resultados');
    }
  };

  // ── Criterios ──

  const agregarCriterio = async (bimestre) => {
    const c = await showPrompt(`Nombre del criterio para el ${bimestre}° Bimestre:`, 'Ej: Evaluación escrita, Concepto...', 'Nuevo criterio');
    if (!c?.trim()) return;
    const orden = (criterios[bimestre]?.length || 0);
    await supabase.from('criterios').insert({ materia: materia.nombre, grado, bimestre, nombre: c.trim(), orden });
    cargarDatosMateria();
  };

  const eliminarCriterio = async (bimestre, nombre) => {
    const ok = await showConfirm(`¿Eliminás el criterio "${nombre}" del ${bimestre}° Bimestre?`, 'Eliminar criterio');
    if (!ok) return;
    await supabase.from('criterios').delete().eq('materia', materia.nombre).eq('grado', grado).eq('bimestre', bimestre).eq('nombre', nombre);
    await supabase.from('calificaciones').delete().eq('materia', materia.nombre).eq('grado', grado).eq('bimestre', bimestre).eq('criterio', nombre);
    cargarDatosMateria();
  };

  // ── Calificaciones ──

  const actualizarCalificacion = async (alumnoId, bimestre, criterio, valor) => {
    // Optimistic update
    setCalificaciones(prev => {
      const idx = prev.findIndex(c => c.alumno_id === alumnoId && c.bimestre === bimestre && c.criterio === criterio);
      if (idx >= 0) {
        const nuevo = [...prev];
        nuevo[idx] = { ...nuevo[idx], valor };
        return nuevo;
      }
      return [...prev, { alumno_id: alumnoId, materia: materia.nombre, grado, bimestre, criterio, valor }];
    });
    // Upsert en Supabase
    await supabase.from('calificaciones').upsert(
      { alumno_id: alumnoId, materia: materia.nombre, grado, bimestre, criterio, valor },
      { onConflict: 'alumno_id,materia,grado,bimestre,criterio' }
    );
  };

  // ── Docente ──

  const guardarDocente = async () => {
    if (!docenteInput.trim()) { await showAlert('Ingresá el nombre del docente.','warning'); return; }
    await supabase.from('docentes_materia').upsert(
      { materia: materia.nombre, grado, nombre_docente: docenteInput.trim() },
      { onConflict: 'materia,grado' }
    );
    setDocenteGuardado(docenteInput.trim());
    setDocenteInput('');
    await showAlert('Docente guardado correctamente.','success','Guardado');
  };

  // ── Getters de roles ──

  const getMateriasDisponibles = () => {
    if (!usuario) return [];
    if (usuario.rol === 'administrador') return [...areas.curriculares, ...areas.especiales];
    if (usuario.rol === 'docente_grado') return areas.curriculares.filter(m => (usuario.materias_asignadas||[]).includes(m.nombre));
    if (usuario.rol === 'area_especial') return areas.especiales.filter(m => (usuario.materias_asignadas||[]).some(ma => ma.nombre === m.nombre));
    return [];
  };

  const getGradosParaMateria = (materiaNombre) => {
    if (!usuario) return [];
    if (usuario.rol === 'administrador') return grados;
    if (usuario.rol === 'docente_grado') return [usuario.grado_asignado];
    if (usuario.rol === 'area_especial') {
      const ma = (usuario.materias_asignadas||[]).find(ma => ma.nombre === materiaNombre);
      return ma ? ma.grados : [];
    }
    return [];
  };

  const rolLabel = (u) => {
    if (u.rol === 'docente_grado') return `Docente de Grado · ${u.grado_asignado}`;
    if (u.rol === 'area_especial') return 'Docente Área Especial';
    return 'Administrador';
  };

  // ── Registro helpers ──

  const materiasRegistro = registro.data.rol === 'docente_grado' ? areas.curriculares : areas.especiales;

  const toggleMateriaRegistro = (mNombre) => {
    const d = registro.data;
    if (d.rol === 'docente_grado') {
      const mats = d.materiasAsignadas.includes(mNombre) ? d.materiasAsignadas.filter(x => x !== mNombre) : [...d.materiasAsignadas, mNombre];
      setRegistro({ ...registro, data: { ...d, materiasAsignadas: mats } });
    } else {
      const mats = d.materiasAsignadas.some(ma => ma.nombre === mNombre)
        ? d.materiasAsignadas.filter(ma => ma.nombre !== mNombre)
        : [...d.materiasAsignadas, { nombre: mNombre, grados: [] }];
      setRegistro({ ...registro, data: { ...d, materiasAsignadas: mats } });
    }
  };

  const toggleGradoRegistro = (mNombre, g) => {
    const d = registro.data;
    const mats = d.materiasAsignadas.map(ma => {
      if (ma.nombre !== mNombre) return ma;
      const grads = ma.grados.includes(g) ? ma.grados.filter(x => x !== g) : [...ma.grados, g];
      return { ...ma, grados: grads };
    });
    setRegistro({ ...registro, data: { ...d, materiasAsignadas: mats } });
  };

  const gradoActualAdmin = usuario?.rol === 'docente_grado' ? usuario.grado_asignado : grado;

  // ── Modal Cerrar Sesión ──
  const ModalCerrarSesion = () => (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4"
         style={{ backgroundColor:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
           style={{ animation:'modalEntrada 0.2s ease-out' }}>
        <div className="bg-red-50 px-6 py-4 flex items-center gap-3">
          <span className="text-2xl">🚪</span>
          <h3 className="text-lg font-bold text-red-700">Cerrar sesión</h3>
        </div>
        <div className="px-6 py-5"><p className="text-gray-700">¿Confirmás que querés cerrar la sesión?</p></div>
        <div className="px-6 pb-5 flex gap-3 justify-end">
          <button onClick={() => setModalCerrarSesion(false)}
            className="px-5 py-2.5 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300">Cancelar</button>
          <button onClick={cerrarSesion}
            className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600">Cerrar Sesión</button>
        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  //  LOGIN
  // ════════════════════════════════════════════════════════
  if (pantalla === 'login') return (
    <>
      <style>{globalStyles}</style>
      <ModalRenderer modal={modal} closeModal={closeModal} />
      <div className="min-h-screen flex items-center justify-center p-4"
           style={{ background:'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#db2777 100%)' }}>
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 w-full max-w-md fade-in">
          <div className="text-center mb-8">
            <div className="text-6xl mb-3">🏫</div>
            <h1 className="text-2xl font-extrabold text-gray-800">Escuela Provincial N° 185</h1>
            <h2 className="text-xl font-bold text-purple-700 mb-1">"Juan Areco"</h2>
            <p className="text-sm text-gray-500 font-semibold tracking-wide uppercase">Sistema de Calificaciones · 2026</p>
          </div>

          {!registro.show ? (
            <>
              <h3 className="text-xl font-extrabold text-gray-700 mb-5 text-center">Iniciar Sesión</h3>
              <div className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input type="text" value={login.user} onChange={e => setLogin({...login,user:e.target.value})}
                    onKeyDown={e => e.key==='Enter' && handleLogin()} placeholder="Usuario"
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-800 font-semibold" />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input type={login.verPass?'text':'password'} value={login.pass} onChange={e => setLogin({...login,pass:e.target.value})}
                    onKeyDown={e => e.key==='Enter' && handleLogin()} placeholder="Contraseña"
                    className="w-full pl-10 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-800 font-semibold" />
                  <button onClick={() => setLogin({...login,verPass:!login.verPass})}
                    className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600">
                    {login.verPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                </div>
                <button onClick={handleLogin} disabled={cargando}
                  className="btn-p w-full py-3 rounded-xl font-extrabold text-white text-lg shadow-lg disabled:opacity-60"
                  style={{ background:'linear-gradient(135deg,#7c3aed,#db2777)' }}>
                  {cargando ? 'Verificando...' : 'Ingresar →'}
                </button>
              </div>
              <div className="mt-5 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                <p className="text-xs text-indigo-700 font-bold uppercase tracking-wide mb-1">Credenciales por defecto</p>
                <p className="text-sm text-indigo-600">
                  Usuario: <code className="bg-white px-2 py-0.5 rounded font-bold text-gray-800">admin</code>
                  {' · '}
                  Contraseña: <code className="bg-white px-2 py-0.5 rounded font-bold text-gray-800">admin123</code>
                </p>
              </div>
              <button onClick={() => setRegistro({...registro,show:true})}
                className="btn-p w-full mt-4 py-2.5 rounded-xl font-bold text-white bg-blue-500 hover:bg-blue-600">
                + Registrar nuevo usuario
              </button>
            </>
          ) : (
            <>
              <h3 className="text-xl font-extrabold text-gray-700 mb-4 text-center">Registrar Usuario</h3>
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {[{val:registro.data.nombre,key:'nombre',ph:'Nombre Completo'},{val:registro.data.usuario,key:'usuario',ph:'Nombre de usuario'},{val:registro.data.password,key:'password',ph:'Contraseña',type:'password'}].map(({val,key,ph,type})=>(
                  <input key={key} type={type||'text'} value={val} placeholder={ph}
                    onChange={e=>setRegistro(r=>({...r,data:{...r.data,[key]:e.target.value}}))}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-800 font-semibold"/>
                ))}
                <select value={registro.data.rol} onChange={e=>setRegistro(r=>({...r,data:{...r.data,rol:e.target.value,materiasAsignadas:[]}}))}
                  className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-gray-800 font-semibold bg-white focus:outline-none focus:border-purple-500">
                  <option value="docente_grado">Docente de Grado</option>
                  <option value="area_especial">Docente Área Especial</option>
                </select>
                {registro.data.rol==='docente_grado' && (
                  <select value={registro.data.gradoAsignado} onChange={e=>setRegistro(r=>({...r,data:{...r.data,gradoAsignado:e.target.value}}))}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-gray-800 font-semibold bg-white focus:outline-none focus:border-purple-500">
                    {grados.map(g=><option key={g} value={g}>{g}</option>)}
                  </select>
                )}
                <div className="border-2 border-gray-200 rounded-xl p-3">
                  <p className="font-bold text-gray-700 mb-2 text-sm uppercase tracking-wide">Materias asignadas</p>
                  {materiasRegistro.map(m=>(
                    <label key={m.nombre} className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <input type="checkbox" className="accent-purple-600 w-4 h-4"
                        checked={registro.data.rol==='docente_grado'?registro.data.materiasAsignadas.includes(m.nombre):registro.data.materiasAsignadas.some(ma=>ma.nombre===m.nombre)}
                        onChange={()=>toggleMateriaRegistro(m.nombre)}/>
                      <span className="text-sm text-gray-800 font-semibold">{m.icon} {m.nombre}</span>
                    </label>
                  ))}
                </div>
                {registro.data.rol==='area_especial' && registro.data.materiasAsignadas.length>0 && (
                  <div className="border-2 border-purple-200 rounded-xl p-3 bg-purple-50">
                    <p className="font-bold text-purple-800 mb-3 text-sm uppercase tracking-wide">Grados por materia</p>
                    {registro.data.materiasAsignadas.map(ma=>(
                      <div key={ma.nombre} className="mb-3">
                        <p className="font-bold text-gray-800 mb-1 text-sm">{ma.nombre}</p>
                        <div className="grid grid-cols-4 gap-1">
                          {grados.map(g=>(
                            <label key={g} className="flex items-center gap-1 text-xs text-gray-700 font-semibold hover:bg-white rounded p-1 cursor-pointer">
                              <input type="checkbox" className="accent-purple-600" checked={ma.grados.includes(g)} onChange={()=>toggleGradoRegistro(ma.nombre,g)}/> {g}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={()=>setRegistro({...registro,show:false})}
                  className="flex-1 py-2.5 rounded-xl bg-gray-200 text-gray-700 font-bold hover:bg-gray-300">Cancelar</button>
                <button onClick={handleRegistro}
                  className="btn-p flex-1 py-2.5 rounded-xl text-white font-bold shadow"
                  style={{background:'linear-gradient(135deg,#7c3aed,#db2777)'}}>Registrar</button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );

  // ════════════════════════════════════════════════════════
  //  ADMINISTRACIÓN DE ALUMNOS
  // ════════════════════════════════════════════════════════
  if (pantalla === 'administracion') return (
    <>
      <style>{globalStyles}</style>
      <ModalRenderer modal={modal} closeModal={closeModal} />
      <div className="min-h-screen p-4 md:p-8" style={{background:'linear-gradient(135deg,#1d4ed8,#2563eb)'}}>
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl p-6 md:p-10 fade-in">
          <TopBar titulo="👥 Gestión de Alumnos" onInicio={()=>setPantalla('inicio')} onCerrarSesion={()=>setModalCerrarSesion(true)}/>

          <div className="mb-6 flex items-start gap-3 bg-amber-50 border-2 border-amber-300 rounded-2xl px-5 py-4">
            <span className="text-xl mt-0.5">⚠️</span>
            <p className="text-amber-800 font-semibold text-sm">Los alumnos cargados acá aparecerán en <strong>todas las materias</strong> del grado automáticamente.</p>
          </div>

          {usuario?.rol !== 'docente_grado' && (
            <div className="mb-6">
              <p className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">Seleccioná el grado:</p>
              <ChipsGrado lista={grados} seleccionado={grado} onChange={g=>{setGrado(g);}} />
            </div>
          )}

          <div className="mb-6 bg-blue-50 border-2 border-blue-200 rounded-2xl p-5">
            <h3 className="text-lg font-extrabold text-gray-800 mb-4">
              {alumnoForm.editando?'✏️ Editar':'➕ Agregar'} alumno <span className="text-blue-600">· {gradoActualAdmin}</span>
            </h3>
            <div className="flex flex-wrap gap-3">
              <input type="text" value={alumnoForm.nombre} onChange={e=>setAlumnoForm({...alumnoForm,nombre:e.target.value})}
                placeholder="Apellido y nombre(s)..."
                className="flex-1 min-w-48 px-4 py-2.5 border-2 border-blue-300 rounded-xl focus:outline-none focus:border-blue-500 text-gray-800 font-semibold"/>
              <input type="text" value={alumnoForm.dni} onChange={e=>setAlumnoForm({...alumnoForm,dni:e.target.value})}
                onKeyDown={e=>e.key==='Enter'&&agregarAlumno()} placeholder="D.N.I N°..."
                className="w-44 px-4 py-2.5 border-2 border-blue-300 rounded-xl focus:outline-none focus:border-blue-500 text-gray-800 font-semibold"/>
              <button onClick={agregarAlumno} className="btn-p flex items-center gap-2 bg-green-500 text-white px-6 py-2.5 rounded-xl font-bold shadow">
                <Plus size={18}/> {alumnoForm.editando?'Actualizar':'Agregar'}
              </button>
              {alumnoForm.editando && (
                <button onClick={()=>setAlumnoForm({nombre:'',dni:'',editando:null})}
                  className="flex items-center gap-1 bg-gray-300 text-gray-700 px-4 py-2.5 rounded-xl font-bold hover:bg-gray-400">
                  <X size={16}/> Cancelar
                </button>
              )}
            </div>
          </div>

          <div className="mb-6 bg-green-50 border-2 border-green-200 rounded-2xl p-5">
            <h3 className="text-lg font-extrabold text-gray-800 mb-3">🔍 Buscar alumno por DNI</h3>
            <div className="flex gap-3">
              <input type="text" value={busquedaDNI} onChange={e=>setBusquedaDNI(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&buscarAlumnoPorDNI()} placeholder="D.N.I N°..."
                className="flex-1 px-4 py-2.5 border-2 border-green-300 rounded-xl focus:outline-none focus:border-green-500 text-gray-800 font-semibold"/>
              <button onClick={buscarAlumnoPorDNI} className="btn-p flex items-center gap-2 bg-blue-500 text-white px-6 py-2.5 rounded-xl font-bold shadow">
                <Search size={18}/> Buscar
              </button>
            </div>
            {resultadoBusqueda && (
              <div className="mt-4 bg-white border-2 border-green-300 rounded-xl p-4 fade-in">
                <p className="font-bold text-gray-800 text-lg">{resultadoBusqueda.nombre}</p>
                <p className="text-sm text-gray-600 mt-1"><Badge color="blue">Grado: {resultadoBusqueda.grado}</Badge></p>
                <p className="text-xs text-gray-500 mt-1">DNI: {resultadoBusqueda.dni}</p>
              </div>
            )}
          </div>

          <div className="bg-white border-2 border-gray-100 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b-2 border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-gray-800">Lista · {gradoActualAdmin}</h3>
              <Badge color="blue">{alumnos.length} alumnos</Badge>
            </div>
            {cargando ? <Spinner/> : alumnos.length === 0 ? (
              <div className="text-center py-14 text-gray-400">
                <div className="text-5xl mb-3">📋</div>
                <p className="font-bold text-lg">No hay alumnos registrados</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="tabla-header">
                    <th className="p-3 text-left font-bold text-sm">#</th>
                    <th className="p-3 text-left font-bold text-sm">Nombre completo</th>
                    <th className="p-3 text-center font-bold text-sm">D.N.I N°</th>
                    <th className="p-3 text-center font-bold text-sm">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {alumnos.map((a,i)=>(
                    <tr key={a.id} className={`border-b border-gray-100 hover:bg-purple-50 transition-colors ${i%2===0?'bg-white':'bg-gray-50'}`}>
                      <td className="p-3 text-gray-400 font-bold text-sm">{i+1}</td>
                      <td className="p-3 font-bold text-gray-800">{a.nombre}</td>
                      <td className="p-3 text-center"><Badge>{a.dni}</Badge></td>
                      <td className="p-3 text-center">
                        <div className="flex gap-2 justify-center">
                          <button onClick={()=>setAlumnoForm({nombre:a.nombre,dni:a.dni,editando:a})}
                            className="btn-p flex items-center gap-1 bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm font-bold">
                            <Save size={14}/> Editar
                          </button>
                          <button onClick={()=>eliminarAlumno(a)}
                            className="btn-p flex items-center gap-1 bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm font-bold">
                            <Trash2 size={14}/> Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      {modalCerrarSesion && <ModalCerrarSesion/>}
    </>
  );

  // ════════════════════════════════════════════════════════
  //  GESTIÓN DE USUARIOS
  // ════════════════════════════════════════════════════════
  if (pantalla === 'gestion_usuarios') return (
    <>
      <style>{globalStyles}</style>
      <ModalRenderer modal={modal} closeModal={closeModal}/>
      <div className="min-h-screen p-4 md:p-8" style={{background:'linear-gradient(135deg,#059669,#10b981)'}}>
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl p-6 md:p-10 fade-in">
          <TopBar titulo="👤 Gestión de Usuarios" onInicio={()=>setPantalla('inicio')} onCerrarSesion={()=>setModalCerrarSesion(true)}/>
          <div className="bg-white border-2 border-gray-100 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b-2 border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-gray-800">Usuarios registrados</h3>
              <Badge color="green">{listaUsuarios.length} usuarios</Badge>
            </div>
            {listaUsuarios.length===0?(
              <div className="text-center py-14 text-gray-400"><div className="text-5xl mb-3">👤</div><p className="font-bold text-lg">No hay usuarios</p></div>
            ):(
              <table className="w-full">
                <thead>
                  <tr style={{background:'linear-gradient(135deg,#059669,#10b981)',color:'white'}}>
                    {['Nombre','Usuario','Rol','Grado / Materias','Creado'].map(h=>(
                      <th key={h} className="p-3 text-left font-bold text-sm">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {listaUsuarios.map((u,i)=>(
                    <tr key={u.id} className={`border-b border-gray-100 hover:bg-green-50 ${i%2===0?'bg-white':'bg-gray-50'}`}>
                      <td className="p-3 font-bold text-gray-800">{u.nombre}</td>
                      <td className="p-3"><Badge color="green">{u.usuario}</Badge></td>
                      <td className="p-3 text-sm text-gray-600 font-semibold">{rolLabel(u)}</td>
                      <td className="p-3 text-xs text-gray-500 font-semibold max-w-xs">
                        {u.rol==='docente_grado'?(u.materias_asignadas||[]).join(', ')||'Sin materias'
                          :u.rol==='area_especial'?(u.materias_asignadas||[]).map(ma=>`${ma.nombre}: ${ma.grados.join(', ')}`).join(' | ')
                          :'-'}
                      </td>
                      <td className="p-3 text-xs text-gray-400">{new Date(u.fecha_creacion).toLocaleDateString('es-AR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      {modalCerrarSesion && <ModalCerrarSesion/>}
    </>
  );

  // ════════════════════════════════════════════════════════
  //  INICIO
  // ════════════════════════════════════════════════════════
  if (pantalla === 'inicio') {
    const materiasDisp = getMateriasDisponibles();
    const currFilt = areas.curriculares.filter(m=>materiasDisp.some(md=>md.nombre===m.nombre));
    const espFilt  = areas.especiales.filter(m=>materiasDisp.some(md=>md.nombre===m.nombre));
    return (
      <>
        <style>{globalStyles}</style>
        <ModalRenderer modal={modal} closeModal={closeModal}/>
        <div className="min-h-screen p-4 md:p-8" style={{background:'linear-gradient(135deg,#4f46e5,#7c3aed)'}}>
          <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-2xl p-6 md:p-10 fade-in">
            <div className="overflow-hidden mb-8 rounded-2xl py-3" style={{background:'linear-gradient(135deg,#4f46e5,#7c3aed)'}}>
              <div className="animate-marquee whitespace-nowrap">
                {[1,2,3].map(i=><span key={i} className="text-white text-xl md:text-2xl font-extrabold mx-10">🏫 Escuela Provincial N° 185 — "Juan Areco" — Ciclo Lectivo 2026</span>)}
              </div>
            </div>
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-black text-gray-800 mb-2">¡Bienvenido/a! 👋</h1>
              <div className="inline-flex items-center gap-3 bg-purple-50 border-2 border-purple-100 px-6 py-3 rounded-2xl">
                <div className="text-left">
                  <p className="font-extrabold text-gray-800 text-lg">{usuario?.nombre}</p>
                  <p className="text-sm text-purple-600 font-semibold">{rolLabel(usuario)}</p>
                </div>
              </div>
              <div className="mt-4">
                <button onClick={()=>setModalCerrarSesion(true)}
                  className="btn-p inline-flex items-center gap-2 bg-red-500 text-white px-5 py-2.5 rounded-xl font-bold shadow">
                  <LogOut size={18}/> Cerrar Sesión
                </button>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mb-10">
              {['docente_grado','administrador'].includes(usuario?.rol) && (
                <button onClick={()=>setPantalla('administracion')}
                  className="btn-p text-white px-8 py-4 rounded-2xl font-extrabold text-lg shadow-xl inline-flex items-center gap-3"
                  style={{background:'linear-gradient(135deg,#2563eb,#1d4ed8)'}}>
                  👥 Gestión de Alumnos
                </button>
              )}
              {usuario?.rol==='administrador' && (
                <button onClick={()=>setPantalla('gestion_usuarios')}
                  className="btn-p text-white px-8 py-4 rounded-2xl font-extrabold text-lg shadow-xl inline-flex items-center gap-3"
                  style={{background:'linear-gradient(135deg,#059669,#047857)'}}>
                  👤 Gestión de Usuarios
                </button>
              )}
            </div>
            {currFilt.length>0 && (
              <div className="mb-8">
                <h3 className="text-xl font-extrabold text-gray-700 mb-4 text-center uppercase tracking-wide">📚 Áreas Curriculares</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  {currFilt.map(m=>(
                    <button key={m.nombre} onClick={()=>{setMateria(m);setPantalla('materia');setGrado(getGradosParaMateria(m.nombre)[0]||'1°A');}}
                      className="card-materia rounded-2xl p-6 text-white flex flex-col items-center gap-3 shadow-lg"
                      style={{background:`linear-gradient(135deg,${m.color1},${m.color2})`}}>
                      <span className="text-5xl">{m.icon}</span>
                      <span className="text-sm font-extrabold text-center leading-tight">{m.nombre}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {currFilt.length>0 && espFilt.length>0 && <div className="border-t-4 border-purple-100 my-8"/>}
            {espFilt.length>0 && (
              <div>
                <h3 className="text-xl font-extrabold text-gray-700 mb-4 text-center uppercase tracking-wide">🎨 Áreas Especiales</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {espFilt.map(m=>(
                    <button key={m.nombre} onClick={()=>{setMateria(m);setPantalla('materia');setGrado(getGradosParaMateria(m.nombre)[0]||'1°A');}}
                      className="card-materia rounded-2xl p-6 text-white flex flex-col items-center gap-3 shadow-lg"
                      style={{background:`linear-gradient(135deg,${m.color1},${m.color2})`}}>
                      <span className="text-5xl">{m.icon}</span>
                      <span className="text-sm font-extrabold text-center leading-tight">{m.nombre}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {currFilt.length===0 && espFilt.length===0 && (
              <div className="text-center py-10 text-gray-400">
                <p className="text-5xl mb-3">📭</p>
                <p className="font-bold text-lg">No tenés materias asignadas</p>
              </div>
            )}
          </div>
        </div>
        {modalCerrarSesion && <ModalCerrarSesion/>}
      </>
    );
  }

  // ════════════════════════════════════════════════════════
  //  MATERIA — TABLA DE CALIFICACIONES
  // ════════════════════════════════════════════════════════
  const gradosDisp = getGradosParaMateria(materia?.nombre||'');

  return (
    <>
      <style>{globalStyles}</style>
      <ModalRenderer modal={modal} closeModal={closeModal}/>
      <div className="min-h-screen p-4 md:p-6"
           style={{background:`linear-gradient(135deg,${materia.color1},${materia.color2})`}}>
        <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-2xl p-5 md:p-8 fade-in">

          {/* Header */}
          <div className="flex flex-col gap-4 mb-6 pb-5 border-b-2 border-gray-100">
            <div className="flex justify-between items-start">
              <h2 className="text-2xl md:text-3xl font-black text-gray-800 flex items-center gap-3">
                <span className="text-4xl">{materia.icon}</span>{materia.nombre}
              </h2>
              <div className="flex flex-col gap-2">
                <button onClick={()=>setPantalla('inicio')} className="btn-p flex items-center gap-2 bg-indigo-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow">
                  <Home size={16}/> Inicio
                </button>
                <button onClick={()=>setModalCerrarSesion(true)} className="btn-p flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow">
                  <LogOut size={16}/> Salir
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 items-end">
              <div className="flex flex-col gap-1 flex-1 min-w-48">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Docente(s) a cargo</label>
                <input type="text" value={docenteInput} onChange={e=>setDocenteInput(e.target.value)}
                  placeholder="Apellido y Nombre(s)..."
                  className="px-4 py-2.5 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-800 font-semibold w-72"/>
              </div>
              <button onClick={guardarDocente} className="btn-p flex items-center gap-2 bg-green-500 text-white px-5 py-2.5 rounded-xl font-bold shadow">
                <Save size={16}/> Guardar
              </button>
            </div>
            {docenteGuardado && (
              <div className="inline-flex items-center gap-2 bg-purple-50 border-2 border-purple-100 px-4 py-2 rounded-xl">
                <span className="text-purple-600">👤</span>
                <span className="text-sm font-bold text-gray-800">Docente: <span className="text-purple-700">{docenteGuardado}</span></span>
              </div>
            )}
          </div>

          {/* Selector grado */}
          <div className="mb-6 bg-indigo-50 border-2 border-indigo-100 rounded-2xl p-5">
            {gradosDisp.length>1 && <p className="text-indigo-700 font-bold text-sm mb-3 text-center">📋 Seleccioná el grado correspondiente</p>}
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Grado y división</p>
            <ChipsGrado lista={gradosDisp} seleccionado={grado} onChange={setGrado}/>
          </div>

          {/* Criterios */}
          <div className="mb-6 bg-amber-50 border-2 border-amber-200 rounded-2xl p-5">
            <h3 className="text-lg font-extrabold text-gray-800 mb-1">📝 Criterios de Evaluación por Bimestre</h3>
            <p className="text-sm text-gray-600 mb-4">Ej: <em>Concepto, Evaluación escrita, Trabajo áulico, Carpeta completa…</em></p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1,2,3,4].map(bim=>(
                <div key={bim} className="bg-white border-2 border-amber-100 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-extrabold text-gray-700">{bim}° Bimestre</h4>
                    <button onClick={()=>agregarCriterio(bim)}
                      className="btn-p flex items-center gap-1 bg-amber-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow">
                      <Plus size={14}/> Agregar
                    </button>
                  </div>
                  {criterios[bim]?.length===0?(
                    <p className="text-xs text-gray-400 italic">Sin criterios aún.</p>
                  ):(
                    <div className="flex flex-wrap gap-2">
                      {criterios[bim].map((c,i)=>(
                        <div key={i} className="flex items-center gap-1 bg-amber-50 border border-amber-300 px-3 py-1 rounded-lg">
                          <span className="text-xs font-bold text-gray-700">{c}</span>
                          <button onClick={()=>eliminarCriterio(bim,c)} className="text-red-400 hover:text-red-600 ml-1"><X size={12}/></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Tabla */}
          {cargando ? <Spinner texto="Cargando calificaciones..."/> : alumnos.length===0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">📋</div>
              <p className="font-bold text-xl text-gray-600">No hay estudiantes en este grado</p>
              <p className="text-sm mt-1">Los docentes de grado deben cargar alumnos en Gestión de Alumnos</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border-2 border-gray-100">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="tabla-header">
                    <th className="p-3 text-left text-sm font-bold min-w-40">Estudiante</th>
                    <th className="p-3 text-center text-sm font-bold">D.N.I</th>
                    {[1,2].map(b=>(
                      <th key={b} className="p-2 text-center text-sm font-bold min-w-20">
                        <div>{b}° Bim.</div>
                        {criterios[b]?.length>0 && <div className="text-xs font-normal opacity-80 mt-0.5">{criterios[b].join(' · ')}</div>}
                      </th>
                    ))}
                    <th className="p-3 text-center text-sm font-bold bg-purple-800 min-w-16">1° Cuat.</th>
                    {[3,4].map(b=>(
                      <th key={b} className="p-2 text-center text-sm font-bold min-w-20">
                        <div>{b}° Bim.</div>
                        {criterios[b]?.length>0 && <div className="text-xs font-normal opacity-80 mt-0.5">{criterios[b].join(' · ')}</div>}
                      </th>
                    ))}
                    <th className="p-3 text-center text-sm font-bold bg-purple-800 min-w-16">2° Cuat.</th>
                    <th className="p-3 text-center text-sm font-bold bg-indigo-900 min-w-20">Prom. Final</th>
                  </tr>
                </thead>
                <tbody>
                  {alumnos.map((alumno,i)=>{
                    const b1=getNotaBimestre(alumno.id,1), b2=getNotaBimestre(alumno.id,2);
                    const b3=getNotaBimestre(alumno.id,3), b4=getNotaBimestre(alumno.id,4);
                    const c1=calcularCuatrimestre(b1,b2), c2=calcularCuatrimestre(b3,b4);
                    const pf=calcularPromedioFinal(b1,b2,b3,b4);
                    const pfNum=parseFloat(pf);
                    const pfColor=isNaN(pfNum)?'bg-purple-600':pfNum>=6?'bg-green-600':'bg-red-500';

                    const CeldaBim=({bim})=>(
                      <td className="p-2">
                        <div className="flex flex-col gap-1 items-center">
                          {criterios[bim]?.map((crit,idx)=>(
                            <input key={idx} type="number" min="1" max="10" step="0.1"
                              value={getValorCriterio(alumno.id,bim,crit)}
                              onChange={ev=>actualizarCalificacion(alumno.id,bim,crit,ev.target.value)}
                              className="nota-input" title={crit}/>
                          ))}
                          {getNotaBimestre(alumno.id,bim) && (
                            <span className="text-xs font-black text-purple-700 mt-0.5">{getNotaBimestre(alumno.id,bim)}</span>
                          )}
                          {criterios[bim]?.length===0 && <span className="text-gray-300 text-xs">-</span>}
                        </div>
                      </td>
                    );

                    return (
                      <tr key={alumno.id} className={`border-b border-gray-100 hover:bg-purple-50 transition-colors ${i%2===0?'bg-white':'bg-slate-50'}`}>
                        <td className="p-3 font-bold text-gray-800 text-sm">{alumno.nombre}</td>
                        <td className="p-3 text-center"><Badge>{alumno.dni||'-'}</Badge></td>
                        <CeldaBim bim={1}/>
                        <CeldaBim bim={2}/>
                        <td className="p-3 text-center bg-purple-50">
                          <span className="inline-block bg-purple-200 text-purple-900 px-3 py-1.5 rounded-lg font-black text-sm">{c1||'-'}</span>
                        </td>
                        <CeldaBim bim={3}/>
                        <CeldaBim bim={4}/>
                        <td className="p-3 text-center bg-purple-50">
                          <span className="inline-block bg-purple-200 text-purple-900 px-3 py-1.5 rounded-lg font-black text-sm">{c2||'-'}</span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`inline-block text-white px-4 py-2 rounded-xl font-black text-base shadow ${pfColor}`}>{pf||'-'}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-5 text-center text-xs text-gray-400 font-semibold">
            ☁️ Los datos se guardan automáticamente en la nube · {alumnos.length} estudiante(s) en {grado}
          </div>
        </div>
      </div>
      {modalCerrarSesion && <ModalCerrarSesion/>}
    </>
  );
}