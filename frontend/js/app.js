let token = localStorage.getItem('token');
let usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
const $ = s => document.querySelector(s);
const mensaje = t => $('#mensaje').textContent = t;
async function api(url, options = {}) {
  const r = await fetch('/api' + url, {
    ...options,
    headers: {'Content-Type':'application/json', ...(token ? {Authorization:'Bearer '+token}:{}), ...(options.headers||{})}
  });
  const data = await r.json().catch(()=>({mensaje:'Respuesta no válida'}));
  if (!r.ok) throw new Error(data.mensaje || 'Ocurrió un error');
  return data;
}
function mostrarSesion() {
  $('#acceso').classList.toggle('oculto', !!token);
  $('#app').classList.toggle('oculto', !token);
  if (usuario) $('#saludo').textContent = `Hola, ${usuario.nombre} (${usuario.rol})`;
}
$('#login').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const f = Object.fromEntries(new FormData(e.target));
    const d = await api('/auth/login',{method:'POST',body:JSON.stringify(f)});
    token=d.token; usuario=d.usuario;
    localStorage.setItem('token',token); localStorage.setItem('usuario',JSON.stringify(usuario));
    mostrarSesion(); mensaje(d.mensaje);
  } catch(err){ alert(err.message); }
});
$('#registro').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const f = Object.fromEntries(new FormData(e.target));
    const d = await api('/auth/registro',{method:'POST',body:JSON.stringify(f)});
    alert(d.mensaje + ' Ahora inicia sesión.');
    e.target.reset();
  } catch(err){ alert(err.message); }
});
$('#salir').onclick=()=>{token=null;usuario=null;localStorage.removeItem('token');localStorage.removeItem('usuario');mostrarSesion();};
$('#app').addEventListener('click', async e=>{
  const b=e.target.closest('[data-seccion]');
  if(b) cargar(b.dataset.seccion);
});
async function cargar(seccion){
  try{
    const rows=await api('/'+seccion);
    const columnas=seccion==='solicitudes'?['id','cliente','tipo','detalle','estado']:['id','nombre', ...(seccion==='productos'?['categoria','precio']:seccion==='clientes'?['telefono','correo']:['precio_referencia'])];
    $('#contenido').innerHTML='';
    if(seccion!=='solicitudes'){
      const form=document.createElement('form'); form.className='form-inline';
      const campos=seccion==='productos'?['nombre','descripcion','categoria','precio']:seccion==='clientes'?['nombre','telefono','correo','observaciones']:['nombre','descripcion','precio_referencia'];
      campos.forEach(c=>{const i=document.createElement('input');i.name=c;i.placeholder=c;i.required=c==='nombre';form.append(i);});
      const btn=document.createElement('button');btn.textContent='Guardar';form.append(btn);
      form.onsubmit=async ev=>{ev.preventDefault();try{await api('/'+seccion,{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});mensaje('Registro guardado.');cargar(seccion);}catch(err){mensaje(err.message);}};
      $('#contenido').append(form);
    }
    const table=document.createElement('table');
    table.innerHTML='<thead><tr>'+columnas.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead>';
    const body=document.createElement('tbody');
    rows.forEach(row=>{const tr=document.createElement('tr');columnas.forEach(c=>{const td=document.createElement('td');td.textContent=row[c]??'';tr.append(td);});body.append(tr);});
    table.append(body);$('#contenido').append(table);
    if(!rows.length) $('#contenido').insertAdjacentHTML('beforeend','<p>No hay registros todavía.</p>');
  }catch(err){mensaje(err.message);}
}
mostrarSesion();
